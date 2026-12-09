import type { Metadata } from "next";
import { getFaq } from "@/lib/content/public";

export async function generateMetadata(): Promise<Metadata> {
  const faq = await getFaq();
  return {
    title: `${faq.title} | Mang Crinkle`,
    description: faq.intro || "Questions about Mang Crinkle orders and pickup.",
  };
}

export default async function FaqPage() {
  const faq = await getFaq();

  return (
    <div className="bg-mang-cream-light">
      <div className="mx-auto max-w-3xl px-6 sm:px-12 lg:px-20 py-14 sm:py-20">
        <h1 className="menu-title-3d text-5xl sm:text-6xl">{faq.title}</h1>
        {faq.intro ? (
          <p className="mt-4 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
            {faq.intro}
          </p>
        ) : null}

        {faq.items.length > 0 ? (
          <div className="mt-10 border-t border-mang-brown/15">
            {faq.items.map((item) => (
              <details
                key={item.question}
                className="group border-b border-mang-brown/15 py-5"
              >
                <summary className="cursor-pointer list-none text-[18px] font-extrabold text-mang-brown [&::-webkit-details-marker]:hidden">
                  <span className="flex items-start justify-between gap-4">
                    {item.question}
                    <span
                      aria-hidden
                      className="mt-1 shrink-0 text-mang-brown-mid group-open:rotate-45"
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-[15px] leading-7 text-mang-brown-mid">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-[15px] text-mang-brown-mid">
            Questions will show here once they are published.
          </p>
        )}
      </div>
    </div>
  );
}
