import Link from "next/link";
import { getHomepage } from "@/lib/content/public";
import { externalHref, sanitizeHref } from "@/lib/urls";

function footerHref(label: string, href: string) {
  const safe = sanitizeHref(href);
  if (label.trim().toLowerCase() === "faq") return "/faq";
  if (
    label.toLowerCase().includes("pickup") ||
    safe === "/#order" ||
    safe === "#order"
  ) {
    return "/pickup";
  }
  return safe;
}

const footerLinkClass =
  "block min-h-11 py-1 flex items-center text-sm text-mang-brown-mid hover:text-mang-brown transition-colors";

export default async function Footer() {
  const homepage = await getHomepage();

  return (
    <footer className="border-t border-mang-brown/10 bg-mang-cream-light text-mang-brown">
      <div className="mx-auto max-w-6xl px-6 sm:px-12 lg:px-20 pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.34em]">
              {homepage.heroTitle}
            </p>
            <p className="tracked-label mt-3 text-mang-brown-mid">
              {homepage.footerTagline}
            </p>
            <p className="mt-5 max-w-xs text-sm leading-6 text-mang-brown-mid">
              {homepage.siteDescription}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 sm:gap-10">
            <div>
              <h2 className="tracked-label mb-3 text-mang-brown">Menu</h2>
              <ul>
                {homepage.footerMenuLinks.map((link) => {
                  const href = footerHref(link.label, link.href);
                  return (
                    <li key={`${link.label}-${href}`}>
                      <Link href={href} className={footerLinkClass}>
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h2 className="tracked-label mb-3 text-mang-brown">Explore</h2>
              <ul>
                {homepage.footerExploreLinks.map((link) => {
                  const href = footerHref(link.label, link.href);
                  return (
                    <li key={`${link.label}-${href}`}>
                      <Link href={href} className={footerLinkClass}>
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h2 className="tracked-label mb-3 text-mang-brown">Socials</h2>
              <ul>
                {homepage.footerSocialLinks.map((link) => {
                  const href = externalHref(link.href);
                  if (!href) return null;
                  return (
                    <li key={`${link.label}-${href}`}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={footerLinkClass}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-mang-brown/10 pt-6 text-[12px] text-mang-brown-mid sm:flex-row sm:items-center sm:justify-between">
          <p>{homepage.footerCopyright}</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-mang-brown transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-mang-brown transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
        <p className="mt-6 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-mang-brown-mid">
          Website by{" "}
          <a
            href="https://shaygaliste.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-mang-brown"
          >
            SG Design
          </a>
        </p>
      </div>
    </footer>
  );
}
