interface AuthPanelProps {
  children: React.ReactNode;
  description: string;
  footer?: React.ReactNode;
  title: string;
}

export function AuthPanel({
  children,
  description,
  footer,
  title,
}: AuthPanelProps): React.JSX.Element {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          {title}
        </h1>
        <p className="text-stone-600">{description}</p>
      </div>
      {children}
      {footer === undefined ? null : (
        <div className="border-t border-stone-200 pt-6 text-sm text-stone-600">
          {footer}
        </div>
      )}
    </div>
  );
}
