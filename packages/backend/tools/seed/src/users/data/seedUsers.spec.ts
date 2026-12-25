import { describe, expect, it } from 'vitest';

import { isSeededEmail } from '../calculations/isSeededEmail.js';
import { type SeedUser } from '../models/SeedUser.js';
import { SEED_USERS } from './seedUsers.js';

describe('the seed users', () => {
  it('should all be in the seed scope, so the next run removes them', () => {
    expect(
      SEED_USERS.filter(
        ({ email }: SeedUser): boolean => !isSeededEmail(email),
      ),
    ).toStrictEqual([]);
  });

  it('should have distinct emails', () => {
    expect(
      new Set(SEED_USERS.map(({ email }: SeedUser): string => email)).size,
    ).toBe(SEED_USERS.length);
  });
});
