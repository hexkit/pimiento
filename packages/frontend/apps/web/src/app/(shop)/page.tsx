import { CategoryGrid } from '../../catalog/components/CategoryGrid.tsx';
import { FeaturedProducts } from '../../catalog/components/FeaturedProducts.tsx';
import { Hero } from '../../catalog/components/Hero.tsx';
import { ValuePropositions } from '../../catalog/components/ValuePropositions.tsx';

export default function HomePage(): React.JSX.Element {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <FeaturedProducts />
      <ValuePropositions />
    </>
  );
}
