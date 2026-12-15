import { SiteFooter } from '../../common/components/SiteFooter.tsx';
import { SiteHeader } from '../../common/components/SiteHeader.tsx';

export default function ShopLayout({
  children,
}: LayoutProps<'/'>): React.JSX.Element {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
