"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { studioGroups } from "@/lib/cms/studio-sections";

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-5" aria-label="CMS sections">
      {studioGroups.map((group) => (
        <div key={group.id} className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-mang-cream/40">
            {group.title}
          </p>
          {group.links.map((link) => {
            const active = link.exact
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                title={link.blurb}
                className={[
                  "block px-3 py-2.5 text-[13px] font-bold tracking-wide border transition-colors",
                  active
                    ? "bg-mang-orange-bright text-mang-brown border-mang-brown"
                    : "bg-transparent text-mang-cream/85 border-transparent hover:bg-white/5 hover:text-mang-cream",
                ].join(" ")}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
