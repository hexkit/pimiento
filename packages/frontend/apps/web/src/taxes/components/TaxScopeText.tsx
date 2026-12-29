interface TaxScopeTextProps {
  label: string;
  scopeLabel: string;
}

export function TaxScopeText({
  label,
  scopeLabel,
}: TaxScopeTextProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold text-stone-800">{label}</p>
      <p className="text-sm">{scopeLabel}</p>
      <p className="text-xs text-stone-500">
        Chosen when it was created. It never changes.
      </p>
    </div>
  );
}
