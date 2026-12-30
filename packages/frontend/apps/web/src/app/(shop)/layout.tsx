import { SiteFooter } from '../../common/components/SiteFooter.tsx';
import { SiteHeader } from '../../common/components/SiteHeader.tsx';
import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';

export default async function ShopLayout({
  children,
}: LayoutProps<'/'>): Promise<React.JSX.Element> {
  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();

  return (
    <>
      <SiteHeader httpApiUrl={publicHttpApiUrl} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
