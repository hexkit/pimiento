import { beforeAll, describe, expect, it } from 'vitest';

import { StoreService } from './StoreService.js';

const MAXIMUM_NAME_CODE_POINTS: number = 128;

describe(StoreService, () => {
  let storeService: StoreService;

  beforeAll(() => {
    storeService = new StoreService();
  });

  describe('.isValidName', () => {
    describe.each<[string, string]>([
      ['a single letter', 'A'],
      ['words separated by spaces', 'Acme Outlet North'],
      ['non-Latin letters', 'Pimientos Ñandú 東京'],
      ['128 emoji', '🌶'.repeat(MAXIMUM_NAME_CODE_POINTS)],
      ['128 ASCII letters', 'a'.repeat(MAXIMUM_NAME_CODE_POINTS)],
      ['U+FEFF at an edge', '﻿Acme'],
    ])('having %s', (_: string, nameFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeService.isValidName(nameFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe.each<[string, string]>([
      ['an empty name', ''],
      ['three spaces', '   '],
      ['a leading space', ' Acme'],
      ['a trailing space', 'Acme '],
      ['a trailing no-break space', 'Acme '],
      ['a NUL character', 'Ac\u0000me'],
      ['a line feed', 'Acme\nNorth'],
      ['a lone surrogate', 'Acme\uD800'],
      ['129 ASCII letters', 'a'.repeat(MAXIMUM_NAME_CODE_POINTS + 1)],
      ['129 emoji', '🌶'.repeat(MAXIMUM_NAME_CODE_POINTS + 1)],
    ])('having %s', (_: string, nameFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeService.isValidName(nameFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.normalizeId', () => {
    describe('having a lowercase UUID', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeService.normalizeId(
            '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
          );
        });

        it('should return the UUID', () => {
          expect(result).toBe('2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b');
        });
      });
    });

    describe('having an uppercase UUID', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeService.normalizeId(
            '2F1E4C3A-6B7D-4E8F-9A0B-1C2D3E4F5A6B',
          );
        });

        it('should return the UUID lowercased', () => {
          expect(result).toBe('2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b');
        });
      });
    });

    describe.each<[string, string]>([
      ['a value that is not a UUID', 'not-a-uuid'],
      ['a UUID without hyphens', '2f1e4c3a6b7d4e8f9a0b1c2d3e4f5a6b'],
      ['a UUID in braces', '{2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b}'],
    ])('having %s', (_: string, idFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeService.normalizeId(idFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.normalizeIds', () => {
    describe('having ids in another case, repeated, and malformed', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeService.normalizeIds([
            '2F1E4C3A-6B7D-4E8F-9A0B-1C2D3E4F5A6B',
            'not-a-uuid',
            'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d',
            '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
          ]);
        });

        it('should return each well-formed id once, in lowercase, in order', () => {
          expect(result).toStrictEqual([
            '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
            'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d',
          ]);
        });
      });
    });
  });
});
