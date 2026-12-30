import { ShoppingBasket } from 'lucide-react';
import Image from 'next/image';

interface ProductThumbnailProps {
  iconClassName: string;
  sizes: string;
  url: string | null;
}

export function ProductThumbnail({
  iconClassName,
  sizes,
  url,
}: ProductThumbnailProps): React.JSX.Element {
  if (url === null) {
    return (
      <ShoppingBasket
        aria-hidden
        className={`text-purple-500 ${iconClassName}`}
        strokeWidth={1.5}
      />
    );
  }

  return (
    <Image
      alt=""
      className="object-cover"
      fill
      referrerPolicy="no-referrer"
      sizes={sizes}
      src={url}
      unoptimized
    />
  );
}
