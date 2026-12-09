"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/#story", label: "Story" },
  { href: "/pickup", label: "Pickup" },
  { href: "/faq", label: "FAQ" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header({
  brand = "Mang Crinkle",
}: {
  brand?: string;
}) {
  const { itemCount } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isProductDetail = /^\/shop\/[^/]+$/.test(pathname) && !pathname.startsWith("/shop/build");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const box = (
    <Link
      href="/cart"
      className="inline-flex min-h-11 items-center gap-2 px-1 text-xs font-medium uppercase tracking-[0.18em] text-mang-brown-mid hover:text-mang-brown transition-colors"
      aria-label={`Open box${itemCount > 0 ? `, ${itemCount} items` : ""}`}
    >
      Box
      <span className="inline-flex size-6 items-center justify-center rounded-full border border-mang-brown/25 text-xs tracking-normal text-mang-brown">
        {itemCount}
      </span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-50">
      {open && (
        <div
          id="site-menu"
          className="lg:hidden fixed inset-0 z-0 bg-mang-cream-light px-8 pt-36"
        >
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="border-b border-mang-brown/10 py-4 text-4xl font-extrabold uppercase tracking-tight text-mang-brown"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
      <div className="relative z-10 border-b border-mang-brown/10 bg-mang-cream-light/95">
      <div className="flex min-h-[4.5rem] items-center justify-between gap-4 px-5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-12">
        <Link href="/" className="shrink-0 py-2">
          <Image
            src="/images/logo.png"
            alt={`${brand}, made to crave`}
            width={787}
            height={175}
            priority
            className="h-9 w-auto sm:h-11 lg:h-12"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.18em] border-b pb-0.5 transition-colors ${
                  active
                    ? "border-mang-brown text-mang-brown"
                    : "border-transparent text-mang-brown-mid hover:text-mang-brown hover:border-mang-brown"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="justify-self-end flex items-center gap-5">
          {isProductDetail && (
            <Link
              href="/shop"
              className="lg:hidden text-[11px] font-medium uppercase tracking-[0.22em] text-mang-brown-mid hover:text-mang-brown"
            >
              Back
            </Link>
          )}
          {box}
          <button
            type="button"
            className="lg:hidden inline-flex min-h-11 items-center px-1 text-xs font-medium uppercase tracking-[0.18em] text-mang-brown"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      </div>
    </header>
  );
}
