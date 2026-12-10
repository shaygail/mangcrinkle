import Button from "@/components/Button";
import ProductImage from "@/components/ProductImage";
import { HomepageContent } from "@/data/homepage";

interface CTAProps {
  content: HomepageContent;
}

export default function CTA({ content }: CTAProps) {
  return (
    <section className="relative min-h-[78vh] overflow-hidden bg-mang-brown">
      <ProductImage
        src={content.ctaBackgroundImage}
        alt=""
        fill
        className="object-cover object-[72%_center]"
        sizes="100vw"
        fallback="/images/figma/homepage-hero.png"
      />
      <div
        className="absolute inset-0 bg-mang-brown/55"
        aria-hidden
      />
      <div className="relative z-10 flex min-h-[78vh] flex-col items-center justify-center px-6 text-center text-white">
        <h2 className="display-hero max-w-[14ch] text-[clamp(2.75rem,7vw,5.5rem)] text-white text-balance">
          {content.ctaTitle}
        </h2>
        <p className="mt-5 max-w-md text-[15px] leading-7 text-white/90">
          {content.ctaBody}
        </p>
        <div className="mt-8">
          <Button href="/shop" variant="yellow" pop size="lg">
            {content.ctaButtonText}
          </Button>
        </div>
      </div>
    </section>
  );
}
