import { beforeAll, describe, expect, it } from 'vitest';

import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { useIsHydrated } from './useIsHydrated.ts';

function HydrationText(): string {
  return String(useIsHydrated());
}

describe(useIsHydrated, () => {
  describe('when called on the server', () => {
    let result: string;

    beforeAll(() => {
      result = renderToString(<HydrationText />);
    });

    it('should return false', () => {
      expect(result).toBe('false');
    });
  });

  describe('when called in the browser', () => {
    let result: boolean;

    beforeAll(() => {
      result = renderHook(useIsHydrated).result.current;
    });

    it('should return true', () => {
      expect(result).toBe(true);
    });
  });
});
