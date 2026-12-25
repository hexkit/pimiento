import { ProductSectionNav } from '../../../../../../products/components/ProductSectionNav.tsx';

export default async function AdminStoreProductsLayout({
  children,
  params,
}: LayoutProps<'/admin/stores/[storeId]/products'>): Promise<React.JSX.Element> {
  const { storeId } = await params;

  return (
    <div className="space-y-6">
      <ProductSectionNav storeId={storeId} />
      {children}
    </div>
  );
}
