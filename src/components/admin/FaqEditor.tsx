"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveFaqAction, type EditorState } from "@/app/admin/content-actions";
import type { FaqItem, FaqPageContent } from "@/data/faq";

const initial: EditorState = {};

export default function FaqEditor({
  faq,
  revision = 0,
  notice,
}: {
  faq: FaqPageContent;
  revision?: number;
  notice?: string;
}) {
  const [state, action, pending] = useActionState(saveFaqAction, initial);
  const [items, setItems] = useState<FaqItem[]>(faq.items);

  function updateItem(index: number, patch: Partial<FaqItem>) {
    setItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
    );
  }

  return (
    <>
      <form action={action} className="mx-auto max-w-3xl space-y-6">
        <input type="hidden" name="revision" value={revision} />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-mang-brown-mid/70">
            Website pages · FAQ
          </p>
          <h1 className="mt-2 font-display text-[44px] leading-none tracking-wide">
            Edit the FAQ
          </h1>
          <p className="mt-3 text-[15px] text-mang-brown-mid">
            These questions appear on the public FAQ page after you publish.
          </p>
        </div>

        <Section title="Page">
          <Text label="Page title" name="faqTitle" defaultValue={faq.title} />
          <Area label="Introduction" name="faqIntro" defaultValue={faq.intro} />
        </Section>

        <Section title="Questions">
          {items.map((item, index) => (
            <div key={index} className="space-y-3 border border-mang-tan p-3">
              <Text
                label="Question"
                name={`question:${index}`}
                value={item.question}
                onChange={(value) => updateItem(index, { question: value })}
              />
              <Area
                label="Answer"
                name={`answer:${index}`}
                value={item.answer}
                onChange={(value) => updateItem(index, { answer: value })}
              />
              <button
                type="button"
                onClick={() => {
                  if (!window.confirm("Delete this question?")) return;
                  setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
                }}
                className="text-[12px] font-bold uppercase tracking-[0.14em] text-mang-brown"
              >
                Delete question
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setItems((current) => [...current, { question: "", answer: "" }])}
            className="border border-mang-brown px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em]"
          >
            Add question
          </button>
        </Section>

        {state.error ? (
          <p className="border border-mang-brown/20 bg-mang-tan/50 px-3 py-2 text-[14px]" role="alert">
            {state.error}
          </p>
        ) : null}
        {notice ? (
          <p className="border border-mang-brown/20 bg-white px-3 py-2 text-[14px]" role="status">
            {notice}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            name="intent"
            value="draft"
            disabled={pending}
            className="border border-mang-brown bg-mang-orange-bright px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em] disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save draft"}
          </button>
          <button
            type="submit"
            name="intent"
            value="publish"
            disabled={pending}
            className="border border-mang-brown px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em] disabled:opacity-60"
          >
            Publish FAQ
          </button>
        </div>
      </form>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border border-mang-brown/20 bg-white p-5">
      <h2 className="font-display text-[28px] tracking-wide">{title}</h2>
      {children}
    </section>
  );
}

function Text({
  label,
  name,
  defaultValue,
  value,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{label}</span>
      <input
        name={name}
        defaultValue={value == null ? defaultValue : undefined}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
      />
    </label>
  );
}

function Area({
  label,
  name,
  defaultValue,
  value,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{label}</span>
      <textarea
        name={name}
        defaultValue={value == null ? defaultValue : undefined}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        rows={4}
        className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
      />
    </label>
  );
}
