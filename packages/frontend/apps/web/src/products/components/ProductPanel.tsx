import { useId } from 'react';

interface ProductPanelProps {
  children: React.ReactNode;
  description?: string;
  heading: string;
  isWide?: boolean;
}

export function ProductPanel({
  children,
  description,
  heading,
  isWide = false,
}: ProductPanelProps): React.JSX.Element {
  const headingId: string = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={`min-w-0 space-y-4 self-start rounded-3xl bg-white p-6 ring-1 ring-stone-200 ${isWide ? 'lg:col-span-2' : ''}`}
    >
      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold" id={headingId}>
          {heading}
        </h2>
        {description === undefined ? null : (
          <p className="text-sm text-stone-600">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
