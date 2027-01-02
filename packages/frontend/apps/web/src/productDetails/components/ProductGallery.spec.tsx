import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { ProductGallery } from './ProductGallery.tsx';

const URLS_FIXTURE: string[] = [
  'https://cdn.example.com/front.png',
  'https://cdn.example.com/back.png',
];

function readShownUrl(): string | null {
  return screen.getByRole('img', { name: 'Linen shirt' }).getAttribute('src');
}

describe(ProductGallery, () => {
  describe('having several images', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductGallery productTitle="Linen shirt" urls={URLS_FIXTURE} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should show the first one', () => {
        expect(readShownUrl()).toBe(URLS_FIXTURE[0]);
      });
    });

    describe('when another image is clicked', () => {
      beforeAll(async () => {
        render(
          <ProductGallery productTitle="Linen shirt" urls={URLS_FIXTURE} />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Show image 2 of 2' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should show that one', () => {
        expect(readShownUrl()).toBe(URLS_FIXTURE[1]);
        expect(
          screen.getByRole('button', {
            name: 'Show image 2 of 2',
            pressed: true,
          }),
        ).toBeDefined();
      });
    });
  });

  describe.each<[string, string[], number]>([
    ['one image', URLS_FIXTURE.slice(0, 1), 1],
    ['no images', [], 0],
  ])(
    'having %s',
    (_: string, urlsFixture: string[], expectedImages: number) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductGallery productTitle="Linen shirt" urls={urlsFixture} />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should render no list of images', () => {
          expect(screen.queryAllByRole('img')).toHaveLength(expectedImages);
          expect(screen.queryByRole('list')).toBeNull();
        });
      });
    },
  );
});
