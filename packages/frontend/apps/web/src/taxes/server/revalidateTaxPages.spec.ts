import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('next/cache'), () => ({ revalidatePath: vitest.fn() }));

import { revalidatePath } from 'next/cache';

import { revalidateTaxPages } from './revalidateTaxPages.ts';

describe(revalidateTaxPages, () => {
  describe('when called', () => {
    beforeAll(() => {
      revalidateTaxPages();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call revalidatePath() for every tax page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/taxes',
        'layout',
      );
    });
  });
});
