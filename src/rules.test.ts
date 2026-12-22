import { expect, test } from 'vitest';
import { START_X } from './level';
import { Rules } from './rules';

test('Panda gana al llegar a la camita', () => {
  const rules = new Rules();
  expect(rules.won).toBe(false);
  rules.reachBed();
  expect(rules.won).toBe(true);
});

test('un golpe quita un corazón', () => {
  const rules = new Rules();
  expect(rules.hearts).toBe(3);
  expect(rules.hit()).toBe('hurt');
  expect(rules.hearts).toBe(2);
});

test('tras un golpe Panda es invulnerable un instante', () => {
  const rules = new Rules();
  rules.hit();
  rules.tick(1400);
  expect(rules.invulnerable).toBe(true);
  expect(rules.hit()).toBe('ignored');
  expect(rules.hearts).toBe(2);
  rules.tick(100);
  expect(rules.invulnerable).toBe(false);
  expect(rules.hit()).toBe('hurt');
  expect(rules.hearts).toBe(1);
});

test('caer en un pozo quita un corazón aunque Panda sea invulnerable', () => {
  const rules = new Rules();
  rules.hit();
  expect(rules.fall()).toBe('respawn');
  expect(rules.hearts).toBe(1);
  expect(rules.invulnerable).toBe(true);
});

test('Panda reaparece en el último punto de control, que nunca retrocede', () => {
  const rules = new Rules();
  expect(rules.checkpointX).toBe(START_X);
  rules.passCheckpoint(950);
  rules.passCheckpoint(500);
  expect(rules.checkpointX).toBe(950);
});

test.each(['hit', 'fall'] as const)('sin corazones el nivel se reinicia (%s)', (damage) => {
  const rules = new Rules();
  for (let i = 0; i < 2; i++) {
    rules[damage]();
    rules.tick(2000);
  }
  expect(rules[damage]()).toBe('restart');
  expect(rules.hearts).toBe(0);
  rules.tick(2000);
  expect(rules[damage]()).toBe('ignored');
});

test('después de ganar ya no hay daño', () => {
  const rules = new Rules();
  rules.reachBed();
  expect(rules.hit()).toBe('ignored');
  expect(rules.fall()).toBe('ignored');
  expect(rules.hearts).toBe(3);
});

test('el golpe de gatito es corto y tiene una pausa antes del siguiente', () => {
  const rules = new Rules();
  expect(rules.swiping).toBe(false);
  expect(rules.swipe()).toBe(true);
  expect(rules.swiping).toBe(true);
  rules.tick(150);
  expect(rules.swiping).toBe(false);
  expect(rules.swipe()).toBe(false);
  rules.tick(250);
  expect(rules.swipe()).toBe(true);
});
