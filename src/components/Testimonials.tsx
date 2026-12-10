import Button from "@/components/Button";
import type { HomepageContent } from "@/data/homepage";
import { externalHref } from "@/lib/urls";

export default function Testimonials({ content }: { content: HomepageContent }) {
  const href = externalHref(content.googleReviewUrl ?? "");
  if (!href) return null;

  return (
    <section className="bg-mang-tan px-6 sm:px-12 lg:px-20 py-20 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <h2 className="menu-title-3d text-4xl sm:text-5xl lg:text-6xl">
          {content.testimonialsTitle || "What Crinkle Fans Say"}
        </h2>
        <p className="mt-6 max-w-xl text-[15px] leading-7 text-mang-brown">
          See what people say about Mang Crinkle on Google, or leave your own review.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            variant="brown"
            pop
          >
            Read Google reviews
          </Button>
          <Button
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            variant="yellow"
            pop
          >
            Leave a review
          </Button>
        </div>
      </div>
    </section>
  );
}
