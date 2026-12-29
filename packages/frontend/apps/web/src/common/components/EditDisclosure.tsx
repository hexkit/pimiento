interface EditDisclosureProps {
  children: React.ReactNode;
  itemName: string;
}

export function EditDisclosure({
  children,
  itemName,
}: EditDisclosureProps): React.JSX.Element {
  return (
    <details>
      <summary className="cursor-pointer text-sm font-semibold wrap-anywhere text-purple-700 hover:text-purple-900">
        Edit {itemName}
      </summary>
      <div className="mt-3 rounded-2xl bg-stone-50 p-4">{children}</div>
    </details>
  );
}
