/** Content Studio navigation and overview cards — one place for labels and “what goes here”. */

export type StudioLink = {
  href: string;
  label: string;
  blurb: string;
  exact?: boolean;
};

export type StudioGroup = {
  id: string;
  title: string;
  hint: string;
  links: StudioLink[];
};

export const studioGroups: StudioGroup[] = [
  {
    id: "menu",
    title: "Menu & shop",
    hint: "What customers buy and how the shop page is organised.",
    links: [
      {
        href: "/admin/products",
        label: "Products",
        blurb: "Prices, photos, sold-out, flavours, packs, and box builder options.",
      },
      {
        href: "/admin/shop",
        label: "Shop layout",
        blurb: "Shop title, section order, hidden sections, and pre-order months.",
      },
    ],
  },
  {
    id: "orders",
    title: "Orders & delivery",
    hint: "How customers pick up or get delivery, and cart promo codes.",
    links: [
      {
        href: "/admin/delivery",
        label: "Delivery & promos",
        blurb:
          "Pickup windows, pause orders, NZ shipping fees, free delivery from $100, Auckland time windows, and codes like FREEDELIVERY.",
      },
    ],
  },
  {
    id: "pages",
    title: "Website pages",
    hint: "Homepage story, FAQ answers, and shared photos.",
    links: [
      {
        href: "/admin/website",
        label: "Homepage",
        blurb: "Announcement bar, hero, story, banner, socials, cart text, bank details, and emails.",
      },
      {
        href: "/admin/faq",
        label: "FAQ",
        blurb: "Questions and answers on the public FAQ page.",
      },
      {
        href: "/admin/media",
        label: "Media library",
        blurb: "Upload and manage photos used across the site.",
      },
    ],
  },
  {
    id: "studio",
    title: "Studio",
    hint: "Status, drafts, and account connection.",
    links: [
      {
        href: "/admin",
        label: "Overview",
        blurb: "Dashboard of drafts and a map of where to edit each part of the site.",
        exact: true,
      },
      {
        href: "/admin/drafts",
        label: "Drafts & history",
        blurb: "Products with unpublished changes waiting to go live.",
      },
      {
        href: "/admin/settings",
        label: "Settings",
        blurb: "Database connection, signed-in admin, and shop open status.",
      },
    ],
  },
];

/** Flat nav order: Overview first, then content groups, studio tools last. */
export function studioNavLinks(): StudioLink[] {
  const overview = studioGroups
    .flatMap((group) => group.links)
    .find((link) => link.href === "/admin");
  const content = studioGroups
    .filter((group) => group.id !== "studio")
    .flatMap((group) => group.links);
  const studioTools = studioGroups
    .find((group) => group.id === "studio")
    ?.links.filter((link) => link.href !== "/admin") ?? [];

  return [overview, ...content, ...studioTools].filter(
    (link): link is StudioLink => link != null
  );
}
