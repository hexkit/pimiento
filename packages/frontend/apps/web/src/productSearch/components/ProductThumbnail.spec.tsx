import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';

import { ProductThumbnail } from './ProductThumbnail.tsx';

const URL_FIXTURE: string = 'https://cdn.example.com/thumbnail.png';

describe(ProductThumbnail, () => {
  describe.each<[string, string | null, string | undefined, number]>([
    ['a URL', URL_FIXTURE, URL_FIXTURE, 0],
    ['no URL', null, undefined, 1],
  ])(
    'having %s',
    (
      _: string,
      urlFixture: string | null,
      expectedSource: string | undefined,
      expectedIcons: number,
    ) => {
      describe('when called', () => {
        let result: RenderResult;

        beforeAll(() => {
          result = render(
            <ProductThumbnail
              iconClassName="size-6"
              sizes="2rem"
              url={urlFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should render the image, or else an icon', () => {
          expect(
            result.container.querySelector('img')?.getAttribute('src'),
          ).toBe(expectedSource);
          expect(result.container.querySelectorAll('svg')).toHaveLength(
            expectedIcons,
          );
        });
      });
    },
  );

  describe('having an alternative text', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductThumbnail
            alt="Linen shirt"
            iconClassName="size-6"
            sizes="2rem"
            url={URL_FIXTURE}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should name the image', () => {
        expect(screen.getByRole('img', { name: 'Linen shirt' })).toBeDefined();
      });
    });
  });
});
