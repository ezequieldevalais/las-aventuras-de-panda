// @ts-nocheck: the app has no @types/node, and this one test runs in Node.
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';

// `npm run deploy` in a throwaway repo, with a fake `vercel` that records what it was given.
let dir: string, repo: string, env: Record<string, string>;

const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, env, encoding: 'utf8' });
const write = (file: string, text: string) => writeFileSync(join(repo, file), text);
const commit = (message: string) => { git('add', '-A'); git('commit', '-qm', message); };
const deploy = (extra = {}) => spawnSync('npm', ['run', 'deploy'], { cwd: repo, env: { ...env, ...extra }, encoding: 'utf8' });
const uploaded = (file: string) => join(dir, 'uploaded', file);
const copy = () => readFileSync(join(dir, 'cwd'), 'utf8').trim();

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'deploy-test-'));
  repo = join(dir, 'repo');
  for (const sub of ['repo/scripts', 'repo/.vercel', 'bin']) mkdirSync(join(dir, sub), { recursive: true });
  // Without GIT_*: under the pre-commit hook they would point these commands at the real repo.
  env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  // A HOME of its own: no Vercel login and no global git config.
  Object.assign(env, { HOME: dir, PATH: `${join(dir, 'bin')}:${env.PATH}`, FAKE: dir });
  writeFileSync(join(dir, 'bin/vercel'), '#!/bin/sh\necho "$@" > "$FAKE/args"\npwd > "$FAKE/cwd"\ncp -R . "$FAKE/uploaded"\nexit ${FAKE_EXIT:-0}\n');
  chmodSync(join(dir, 'bin/vercel'), 0o755);
  git('init', '-qb', 'main');
  git('config', 'user.name', 'test');
  git('config', 'user.email', 'test@example.com');
  copyFileSync(resolve('package.json'), join(repo, 'package.json'));
  if (existsSync(resolve('scripts/deploy.sh'))) copyFileSync(resolve('scripts/deploy.sh'), join(repo, 'scripts/deploy.sh'));
  write('.gitignore', '.vercel\n');
  write('.vercel/project.json', '{}');
  write('game.txt', 'committed');
  commit('Primer commit');
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

test('publishes only what is committed, from a linked copy', () => {
  write('game.txt', 'half done');
  write('new.txt', 'untracked');

  expect(deploy().status).toBe(0);

  expect(readFileSync(uploaded('game.txt'), 'utf8')).toBe('committed');
  expect(existsSync(uploaded('new.txt'))).toBe(false);
  expect(existsSync(uploaded('.vercel/project.json'))).toBe(true);
  expect(readFileSync(join(dir, 'args'), 'utf8').trim()).toBe('deploy --prod --scope bosquedeabetos');
});

test('lists what has arrived since the last deploy, and then marks it', () => {
  expect(deploy().stdout).toContain("no hay tag 'deploy'");
  write('game.txt', 'more');
  commit('Segundo commit');

  const { stdout } = deploy();

  expect(stdout).toContain('Segundo commit');
  expect(stdout).not.toContain('Primer commit');
  expect(git('rev-parse', 'deploy')).toBe(git('rev-parse', 'main'));
});

test('a failed deploy leaves the tag where it was, and no copy behind', () => {
  deploy();
  expect(existsSync(copy())).toBe(false);
  const published = git('rev-parse', 'deploy');
  git('commit', '--allow-empty', '-qm', 'Segundo commit');

  expect(deploy({ FAKE_EXIT: '1' }).status).not.toBe(0);

  expect(git('rev-parse', 'deploy')).toBe(published);
  expect(existsSync(copy())).toBe(false);
});

test.each([
  ['outside main', () => git('switch', '-qc', 'other')],
  ['without the Vercel link', () => rmSync(join(repo, '.vercel'), { recursive: true })],
])('refuses %s', (_, arrange) => {
  arrange();

  expect(deploy().status).not.toBe(0);

  expect(existsSync(join(dir, 'args'))).toBe(false);
});
