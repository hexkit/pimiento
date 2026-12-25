type ProductBadgeTone = 'neutral' | 'positive' | 'warning';

interface ProductBadgeProps {
  children: React.ReactNode;
  tone: ProductBadgeTone;
}

const TONE_CLASS_NAMES: Readonly<Record<ProductBadgeTone, string>> = {
  neutral: 'bg-stone-100 text-stone-700',
  positive: 'bg-lime-100 text-lime-900',
  warning: 'bg-amber-100 text-amber-900',
};

export function ProductBadge({
  children,
  tone,
}: ProductBadgeProps): React.JSX.Element {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold wrap-anywhere ${TONE_CLASS_NAMES[tone]}`}
    >
      {children}
    </span>
  );
}
