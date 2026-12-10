import Image from "next/image";
import ProductImage from "@/components/ProductImage";
import Button from "@/components/Button";
import { HomepageContent } from "@/data/homepage";
import { sanitizeHref } from "@/lib/urls";

interface HeroProps {
  content: HomepageContent;
}

export default function Hero({ content }: HeroProps) {
  const ctaHref = sanitizeHref(content.heroButtonLink, "/shop");
  const storyHref = sanitizeHref(content.heroButtonLink, "/shop");

  return (
    <>
      <section className="relative min-h-[calc(100svh-6.5rem)] bg-mang-brown overflow-hidden">
        <ProductImage
          src={content.heroImage}
          alt=""
          fill
          priority
          className="hero-still object-cover object-[72%_center]"
          sizes="100vw"
          fallback="/images/figma/homepage-hero.png"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(61,36,24,0.38)_0%,rgba(61,36,24,0.12)_46%,rgba(61,36,24,0.45)_100%)]"
          aria-hidden
        />

        <div className="relative z-10 flex min-h-[calc(100svh-6.5rem)] flex-col items-center justify-center px-6 text-center text-white">
          <h1 className="w-full max-w-4xl">
            <Image
              src="/images/logo.png"
              alt={`${content.heroTitle}. ${content.heroSubtitle}`}
              width={787}
              height={175}
              priority
              className="mx-auto h-auto w-full"
            />
          </h1>
          {content.heroButtonText.trim() ? (
            <div className="mt-8">
              <Button href={ctaHref} variant="brown" pop size="lg">
                {content.heroButtonText}
              </Button>
            </div>
          ) : null}
        </div>

        <p className="absolute bottom-7 left-6 right-6 z-10 max-w-xs text-left text-[13px] leading-5 text-white/90 sm:left-10 sm:bottom-10">
          {content.heroDescription}
        </p>
      </section>

      <section
        id="story"
        className="bg-mang-brown text-mang-cream px-6 sm:px-12 lg:px-20 py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-16">
          <h2 className="tracked-label text-mang-tan lg:col-span-4 lg:max-w-[10rem]">
            {content.storyTitle}
          </h2>
          <div className="lg:col-span-8 flex flex-col gap-6">
            <p className="max-w-xl text-2xl sm:text-[2rem] font-medium leading-snug tracking-tight text-mang-cream text-balance">
              {content.heroPanelTitle}
            </p>
            <p className="max-w-xl text-[15px] leading-7 text-mang-tan">
              {content.storyBody}
            </p>
            <p className="max-w-xl text-[15px] leading-7 text-mang-cream/80">
              {content.heroPanelBody}
            </p>
            {content.storyButtonText.trim() ? (
              <div className="pt-2">
                <Button href={storyHref} variant="yellow" pop>
                  {content.storyButtonText}
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}

export function BrandHighlights({
  highlights,
}: {
  highlights?: string[];
}) {
  const items = highlights?.length
    ? highlights
    : ["Soft-Centred", "Ube & Classic Chocolate", "Gooey Lava Core"];

  return (
    <section className="border-y border-mang-brown/10 bg-mang-cream-light">
      <ul className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-3">
        {items.map((label) => (
          <li
            key={label}
            className="border-b border-mang-brown/10 px-6 py-8 text-[13px] font-medium uppercase tracking-[0.18em] text-mang-brown last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 sm:px-8"
          >
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
