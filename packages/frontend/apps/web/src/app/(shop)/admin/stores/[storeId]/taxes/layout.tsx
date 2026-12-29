import { TaxSectionNav } from '../../../../../../taxes/components/TaxSectionNav.tsx';

export default async function AdminStoreTaxesLayout({
  children,
  params,
}: LayoutProps<'/admin/stores/[storeId]/taxes'>): Promise<React.JSX.Element> {
  const { storeId } = await params;

  return (
    <div className="space-y-6">
      <TaxSectionNav storeId={storeId} />
      {children}
    </div>
  );
}
