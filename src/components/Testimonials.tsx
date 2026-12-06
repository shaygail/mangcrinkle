"use client";

import { useState } from "react";
import { HomepageContent, HomepageTestimonial } from "@/data/homepage";

interface TestimonialsProps {
  content: HomepageContent;
  testimonials: HomepageTestimonial[];
}

export default function Testimonials({
  content,
  testimonials,
}: TestimonialsProps) {
  const [current, setCurrent] = useState(0);

  if (testimonials.length === 0) return null;

  const item = testimonials[current];

  return (
    <section className="bg-mang-tan px-6 sm:px-12 lg:px-20 py-20 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <h2 className="menu-title-3d text-4xl sm:text-5xl lg:text-6xl">
          {content.testimonialsTitle}
        </h2>
        <blockquote className="mt-10 text-2xl sm:text-3xl lg:text-4xl font-medium leading-snug tracking-tight text-mang-brown text-balance">
          “{item.quote}”
        </blockquote>
        <cite className="mt-8 block tracked-label text-mang-brown-mid not-italic">
          {item.author}
        </cite>

        {testimonials.length > 1 && (
          <div className="mt-8 flex items-center gap-2">
            {testimonials.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCurrent(i)}
                className="flex size-11 items-center justify-center"
                aria-label={`Show testimonial ${i + 1}`}
                aria-current={i === current ? "true" : undefined}
              >
                <span
                  className={`block h-px transition-all ${
                    i === current
                      ? "w-8 bg-mang-brown"
                      : "w-4 bg-mang-brown/35"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
