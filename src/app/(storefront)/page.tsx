import Hero, { BrandHighlights } from "@/components/Hero";
import BestSellers from "@/components/BestSellers";
import Recipes from "@/components/Recipes";
import Testimonials from "@/components/Testimonials";
import CTA from "@/components/CTA";
import { getHomepage, getOrderSteps } from "@/lib/content/public";

export default async function HomePage() {
  const [homepage, orderSteps] = await Promise.all([
    getHomepage(),
    getOrderSteps(),
  ]);

  return (
    <>
      <Hero content={homepage} />
      <BrandHighlights highlights={homepage.heroHighlights} />
      <BestSellers title={homepage.bestSellersTitle} />
      <Recipes content={homepage} steps={orderSteps} />
      <Testimonials content={homepage} />
      <CTA content={homepage} />
    </>
  );
}
