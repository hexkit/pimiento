import { describe, expect, it } from 'vitest';

import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
} from './paginationLimits.js';

describe('the default page', () => {
  describe('when read', () => {
    it('should be the first page', () => {
      expect(DEFAULT_PAGE).toBe(1);
    });
  });
});

describe('the default page size', () => {
  describe('when read', () => {
    it('should be 10', () => {
      expect(DEFAULT_PAGE_SIZE).toBe(10);
    });
  });
});

describe('the max page size', () => {
  describe('when read', () => {
    it('should be 50', () => {
      expect(MAX_PAGE_SIZE).toBe(50);
    });
  });
});
