'use client';

import { useState } from 'react';

import { ProductThumbnail } from '../../productSearch/components/ProductThumbnail.tsx';

interface ProductGalleryProps {
  productTitle: string;
  urls: readonly string[];
}

const FIRST_INDEX: number = 0;

export function ProductGallery({
  productTitle,
  urls,
}: ProductGalleryProps): React.JSX.Element {
  const [shownIndex, setShownIndex] = useState<number>(FIRST_INDEX);

  return (
    <div className="space-y-3">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-purple-100">
        <ProductThumbnail
          alt={productTitle}
          iconClassName="size-24"
          sizes="(min-width: 1024px) 36rem, 100vw"
          url={urls[shownIndex] ?? null}
        />
      </div>
      {urls.length > 1 ? (
        <ul aria-label="Images" className="flex flex-wrap gap-2">
          {urls.map((url: string, index: number): React.JSX.Element => (
            <li key={url}>
              <button
                aria-label={`Show image ${(index + 1).toString()} of ${urls.length.toString()}`}
                aria-pressed={index === shownIndex}
                className="relative block size-16 overflow-hidden rounded-xl bg-purple-100 ring-1 ring-stone-200 aria-pressed:ring-2 aria-pressed:ring-purple-600"
                onClick={() => {
                  setShownIndex(index);
                }}
                type="button"
              >
                <ProductThumbnail
                  iconClassName="size-6"
                  sizes="4rem"
                  url={url}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
