import { expect, test } from 'vitest';
import { Rules } from './rules';

test('Panda gana al llegar a la camita', () => {
  const rules = new Rules();
  expect(rules.won).toBe(false);
  rules.reachBed();
  expect(rules.won).toBe(true);
});
