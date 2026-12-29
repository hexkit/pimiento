interface FieldPairProps {
  children: React.ReactNode;
}

export function FieldPair({ children }: FieldPairProps): React.JSX.Element {
  return (
    <div className="@container">
      <div className="grid gap-4 @md:grid-cols-2">{children}</div>
    </div>
  );
}
