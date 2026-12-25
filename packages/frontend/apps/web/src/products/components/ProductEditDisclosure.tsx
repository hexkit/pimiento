interface ProductEditDisclosureProps {
  children: React.ReactNode;
  itemName: string;
}

export function ProductEditDisclosure({
  children,
  itemName,
}: ProductEditDisclosureProps): React.JSX.Element {
  return (
    <details>
      <summary className="cursor-pointer text-sm font-semibold wrap-anywhere text-purple-700 hover:text-purple-900">
        Edit {itemName}
      </summary>
      <div className="mt-3 rounded-2xl bg-stone-50 p-4">{children}</div>
    </details>
  );
}
