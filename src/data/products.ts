import { Product } from "@/types";
import { namedPackCount, PLACEHOLDERS } from "@/lib/images";

const cookieImg = PLACEHOLDERS.cookie;
const drinkImg = PLACEHOLDERS.drinkHot;
const icedImg = PLACEHOLDERS.drinkIced;
const packImg = PLACEHOLDERS.pack;
const lavaUbeImg = "/images/lava/ube.jpeg";
const lavaChocoImg = "/images/lava/choco.jpeg";

const drinkNote = "Whole milk. Alternative milk is $1 at the event.";

/**
 * Sample catalogue used by seeds and local helpers. The public shop reads
 * published Supabase products only.
 */
export const fallbackProducts: Product[] = [
  // Standard crinkles – $4.50 each
  {
    id: "classic-chocolate",
    name: "Classic Chocolate",
    description:
      "Our signature dark cocoa fudgy cookie dusted in sweet snowy powdered sugar.",
    price: 4.5,
    image: cookieImg,
    category: "crinkle-standard",
    tier: "Standard",
    featuredOnShop: true,
    shopSortOrder: 1,
    showInBoxBuilder: true,
    boxBuilderSortOrder: 1,
  },
  {
    id: "red-velvet",
    name: "Red Velvet",
    description: "Standard crinkle — soft-centred and fudgy.",
    price: 4.5,
    image: cookieImg,
    category: "crinkle-standard",
    tier: "Standard",
    showInBoxBuilder: true,
    boxBuilderSortOrder: 7,
  },
  {
    id: "chocolate-mint",
    name: "Chocolate Mint",
    description: "Standard crinkle — soft-centred and fudgy.",
    price: 4.5,
    image: cookieImg,
    category: "crinkle-standard",
    tier: "Standard",
    showInBoxBuilder: true,
    boxBuilderSortOrder: 8,
  },
  // Premium – $5.00 each
  {
    id: "ube",
    name: "Signature Ube",
    description:
      "Vibrant sweet purple yam cookie with a rich, pillow-soft, melt-in-your-mouth center.",
    price: 5.0,
    image: cookieImg,
    category: "crinkle-premium",
    tier: "Premium",
    badge: "Premium",
    featuredOnShop: true,
    shopSortOrder: 2,
    showInBoxBuilder: true,
    boxBuilderSortOrder: 2,
  },
  {
    id: "coconut-pandan",
    name: "Coconut Pandan",
    description:
      "Infused with aromatic pandan leaf and rolled in sweet shredded coconut flakes.",
    price: 5.0,
    image: cookieImg,
    category: "crinkle-premium",
    tier: "Premium",
    badge: "Premium",
    featuredOnShop: true,
    shopSortOrder: 3,
    showInBoxBuilder: true,
    boxBuilderSortOrder: 3,
  },
  {
    id: "chocolate-butternut",
    name: "Chocolate Butternut",
    description: "Premium crinkle — chocolate butternut flavour.",
    price: 5.0,
    image: cookieImg,
    category: "crinkle-premium",
    tier: "Premium",
    badge: "Premium",
    showInBoxBuilder: true,
    boxBuilderSortOrder: 3,
  },
  // Signature premium – $5.50 each
  {
    id: "chocolate-pistachio",
    name: "Chocolate Pistachio",
    description: "Signature premium crinkle.",
    price: 5.5,
    image: cookieImg,
    category: "crinkle-signature",
    tier: "Signature Premium",
    badge: "Signature",
    showInBoxBuilder: true,
    boxBuilderSortOrder: 6,
  },
  {
    id: "ube-matcha",
    name: "Ube Matcha",
    description: "Signature premium crinkle.",
    price: 5.5,
    image: cookieImg,
    category: "crinkle-signature",
    tier: "Signature Premium",
    badge: "Signature",
    showInBoxBuilder: true,
    boxBuilderSortOrder: 5,
  },
  // Crinkle packs
  {
    id: "pack-3",
    name: "3 Pack Crinkles",
    description: "Mix & match any flavours. Crunch and non-OG flavours +$1.00 each.",
    price: 13.0,
    image: packImg,
    category: "crinkle-pack",
  },
  {
    id: "pack-6",
    name: "Mang's 6-Pack Assorted",
    description:
      "Choose your own mix. OG flavours at the pack price; crunch and non-OG +$1.00 each.",
    price: 27.0,
    image: packImg,
    category: "crinkle-pack",
    badge: "Best Value",
    featuredOnShop: true,
    shopSortOrder: 5,
    builderTitle: "Assorted 6-Pack Box",
    builderSubtitle: "Choose 6 of your favorite freshly baked flavors.",
  },
  {
    id: "pack-12",
    name: "Craver's 12-Pack Party Box",
    description: "Ultimate crinkle feast for the squad.",
    price: 50.0,
    image: packImg,
    category: "party-pack",
    builderTitle: "Craver's 12-Pack Box",
    builderSubtitle:
      "Load up 12 delicious crinkles. Mix and match anyway you want!",
  },
  {
    id: "party-classic-24",
    name: "The little Salu-Salo Classic — 24 pcs",
    description: "24 classic crinkles for a little salu-salo.",
    price: 72,
    image: packImg,
    category: "party-pack",
    packSize: 24,
    builderTitle: "The little Salu-Salo Classic",
    builderSubtitle: "Choose 24 classic crinkles.",
  },
  {
    id: "party-crunch-24",
    name: "The little Salu-Salo Crunch — 24 pcs",
    description: "24 crunch crinkles for a little salu-salo.",
    price: 84,
    image: packImg,
    category: "party-pack",
    packSize: 24,
    builderTitle: "The little Salu-Salo Crunch",
    builderSubtitle: "Choose 24 crunch crinkles.",
  },
  {
    id: "party-mini-24",
    name: "The little Salu-Salo Mini — 24 pcs",
    description: "24 mini pieces for a little salu-salo.",
    price: 36,
    image: packImg,
    category: "party-pack",
    packSize: 24,
    badge: "Mini",
    builderTitle: "The little Salu-Salo Mini",
    builderSubtitle: "Choose 24 crinkles.",
  },
  // Lava crinkles
  {
    id: "lava-ube",
    name: "Lava Ube Crinkle — Each",
    description: "Rich, gooey ube crinkle with a melty centre.",
    price: 6.5,
    image: lavaUbeImg,
    category: "lava",
  },
  {
    id: "lava-mango",
    name: "Mango Summer Fling — Mango Lava",
    description: "Golden crinkle with a luscious mango lava centre. A limited drop.",
    price: 9.5,
    image: lavaChocoImg,
    category: "lava",
    badge: "Limited",
  },
  {
    id: "lava-choco",
    name: "Lava Chocolate",
    description:
      "Decadent dark chocolate crinkle with a warm, flowing chocolate fudge center.",
    price: 6.5,
    image: lavaChocoImg,
    category: "lava",
    badge: "Gooey Lava Core",
    featuredOnShop: true,
    shopSortOrder: 4,
  },
  {
    id: "lava-3",
    name: "Lava Crinkle — 3 Pack",
    description: "Rich, gooey and made to melt.",
    price: 19.0,
    image: lavaChocoImg,
    category: "lava",
  },
  {
    id: "lava-6",
    name: "Lava Crinkle — 6 Pack",
    description: "Rich, gooey and made to melt.",
    price: 38.0,
    image: lavaUbeImg,
    category: "lava",
  },
  {
    id: "lava-12",
    name: "Lava Crinkle — 12 Pack",
    description: "Pre-order required. Please allow 2–3 days.",
    price: 76.0,
    image: lavaChocoImg,
    category: "lava",
    badge: "Pre-order",
    note: "Pre-order required. Allow 2–3 days.",
  },
  // Hot drinks – 410 ml
  {
    id: "long-black",
    name: "Long Black",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 5.5,
    image: drinkImg,
    category: "hot-drink",
  },
  {
    id: "americano",
    name: "Americano",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 5.5,
    image: drinkImg,
    category: "hot-drink",
  },
  {
    id: "latte",
    name: "Latte",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 6.5,
    image: drinkImg,
    category: "hot-drink",
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 6.5,
    image: drinkImg,
    category: "hot-drink",
  },
  {
    id: "flat-white",
    name: "Flat White",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 6.5,
    image: drinkImg,
    category: "hot-drink",
  },
  {
    id: "mochaccino",
    name: "Mochaccino",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 7.0,
    image: drinkImg,
    category: "hot-drink",
  },
  {
    id: "hot-chocolate",
    name: "Hot Chocolate",
    description: `Hot drink — 410 ml. ${drinkNote}`,
    price: 7.0,
    image: drinkImg,
    category: "hot-drink",
  },
  // Iced drinks – 530 ml (premium)
  {
    id: "iced-ube-marble-matcha",
    name: "Iced Ube Marble Matcha",
    description: `Premium iced drink — 530 ml. ${drinkNote}`,
    price: 14.0,
    image: icedImg,
    category: "iced-drink",
    tier: "Premium",
    badge: "Premium",
  },
  {
    id: "iced-ube-latte",
    name: "Iced Ube Latte",
    description: `Premium iced drink — 530 ml. ${drinkNote}`,
    price: 12.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Premium",
    badge: "Premium",
  },
  {
    id: "iced-matcha",
    name: "Iced Matcha",
    description: `Premium iced drink — 530 ml. ${drinkNote}`,
    price: 11.0,
    image: icedImg,
    category: "iced-drink",
    tier: "Premium",
    badge: "Premium",
  },
  {
    id: "iced-calamansi",
    name: "Iced Calamansi Drink",
    description:
      "Refreshing and tart Filipino citrus juice iced to perfection, perfect with cookies.",
    price: 4.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
    featuredOnShop: true,
    shopSortOrder: 6,
  },
  // Iced drinks – 530 ml (standard)
  {
    id: "iced-chocolate",
    name: "Iced Chocolate",
    description: `Standard iced drink — 530 ml. ${drinkNote}`,
    price: 10.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
  },
  {
    id: "iced-mocha",
    name: "Iced Mocha",
    description: `Standard iced drink — 530 ml. ${drinkNote}`,
    price: 9.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
  },
  {
    id: "iced-latte",
    name: "Iced Latte",
    description: `Standard iced drink — 530 ml. ${drinkNote}`,
    price: 8.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
  },
  {
    id: "iced-latte-vanilla",
    name: "Iced Flavoured Latte — Vanilla",
    description: `Standard iced drink — 530 ml. ${drinkNote}`,
    price: 9.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
  },
  {
    id: "iced-latte-caramel",
    name: "Iced Flavoured Latte — Caramel",
    description: `Standard iced drink — 530 ml. ${drinkNote}`,
    price: 9.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
  },
  {
    id: "iced-latte-hazelnut",
    name: "Iced Flavoured Latte — Hazelnut",
    description: `Standard iced drink — 530 ml. ${drinkNote}`,
    price: 9.5,
    image: icedImg,
    category: "iced-drink",
    tier: "Standard",
  },
];

export function getCrinkleFlavours(products: Product[]): Product[] {
  return products.filter(
    (p) =>
      p.category === "crinkle-standard" ||
      p.category === "crinkle-premium" ||
      p.category === "crinkle-signature"
  );
}

export type BoxBuilderLine = "classic" | "crunch";

export type BoxBuilderGroup = {
  id: string;
  label: string;
  flavours: Product[];
};

const BOX_BUILDER_LABELS: Record<BoxBuilderLine, string> = {
  classic: "The OG Favourites",
  crunch: "Crunch",
};

type FlavourMatcher = (product: Product) => boolean;

function boxFlavourText(product: Product): string {
  return `${product.name} ${product.id}`.toLowerCase();
}

/** Lava is sold on its own and is never a box flavour. */
export function isLavaProduct(product: Product): boolean {
  const text = `${product.name} ${product.id} ${product.category}`.toLowerCase();
  return product.category === "lava" || /\blava\b/.test(text);
}

function isBoxFlavourCandidate(product: Product): boolean {
  if (product.available === false || isLavaProduct(product)) return false;
  if (
    product.category !== "crinkle-standard" &&
    product.category !== "crinkle-premium" &&
    product.category !== "crinkle-signature"
  ) {
    return false;
  }
  if ((product.packSize ?? 1) > 1) return false;
  return true;
}

const CLASSIC_BOX_MATCHERS: FlavourMatcher[] = [
  (product) => {
    const text = boxFlavourText(product);
    return /\bube\b/.test(text) && !text.includes("matcha") && !/\bcrunch\b/.test(text);
  },
  (product) => boxFlavourText(product).includes("pandan"),
  (product) => boxFlavourText(product).includes("butternut"),
  (product) => {
    const text = boxFlavourText(product);
    return (
      text.includes("choco") &&
      !/butternut|mint|pistachio|matcha|velvet/.test(text)
    );
  },
];

const CRUNCH_BOX_MATCHERS: FlavourMatcher[] = [
  (product) => {
    const text = boxFlavourText(product);
    return text.includes("ube") && text.includes("matcha");
  },
  (product) => boxFlavourText(product).includes("pistachio"),
  (product) => boxFlavourText(product).includes("velvet"),
  (product) => {
    const text = boxFlavourText(product);
    return text.includes("mint") && text.includes("choco");
  },
];

const BOX_BUILDER_MATCHERS: Record<BoxBuilderLine, FlavourMatcher[]> = {
  classic: CLASSIC_BOX_MATCHERS,
  crunch: CRUNCH_BOX_MATCHERS,
};

/** True for The OG Favourites box flavours (no pack upgrade). Crunch / other = upgrade. */
export function isOgBoxFlavour(product: Product): boolean {
  if (!isBoxFlavourCandidate(product)) return false;
  if (CRUNCH_BOX_MATCHERS.some((match) => match(product))) return false;
  return CLASSIC_BOX_MATCHERS.some((match) => match(product));
}

/** Crunch packs only offer crunch. Classic packs only offer classic. Assorted packs offer both. */
export function boxBuilderLines(
  pack: Pick<Product, "name" | "id" | "lineSlug" | "categorySlug">
): BoxBuilderLine[] {
  // Category slug is not part of this. Packs are stored under crinkle-classic,
  // and that must not pull The OG Favourites into a Crunch box.
  const blob = `${pack.name} ${pack.id} ${pack.lineSlug ?? ""}`.toLowerCase();
  const crunch = /\bcrunch\b/.test(blob);
  const classic = /\bclassic\b/.test(blob) || /\bog\b/.test(blob);
  if (crunch && !classic) return ["crunch"];
  if (classic && !crunch) return ["classic"];
  return ["classic", "crunch"];
}

function pickBoxLine(
  products: Product[],
  matchers: FlavourMatcher[],
  used: Set<string>
): Product[] {
  const found: Product[] = [];
  for (const matcher of matchers) {
    const matches = products.filter(
      (product) =>
        !used.has(product.id) &&
        isBoxFlavourCandidate(product) &&
        matcher(product)
    );
    const preferred =
      matches.find((product) => /\bcrunch\b/.test(product.name.toLowerCase())) ??
      matches[0];
    if (!preferred) continue;
    found.push(preferred);
    used.add(preferred.id);
  }

  return found;
}

type BoxPack = Pick<
  Product,
  "name" | "id" | "lineSlug" | "categorySlug" | "boxFlavourIds" | "boxFlavoursLimited" | "packSize"
>;

/** An assorted 3-pack. Crunch 3-packs stay on the crunch list. */
export function assortedThreePack(pack: BoxPack): boolean {
  if (namedPackCount(pack) !== 3) return false;
  const lines = boxBuilderLines(pack);
  return lines.includes("classic") && lines.includes("crunch");
}

function automaticBoxGroups(products: Product[], pack?: BoxPack): BoxBuilderGroup[] {
  const lines = pack ? boxBuilderLines(pack) : (["classic", "crunch"] as const);
  const used = new Set<string>();
  return lines
    .map((id) => ({
      id,
      label: BOX_BUILDER_LABELS[id],
      flavours: pickBoxLine(products, BOX_BUILDER_MATCHERS[id], used),
    }))
    .filter((group) => group.flavours.length > 0);
}

export function getBoxBuilderGroups(products: Product[], pack?: BoxPack): BoxBuilderGroup[] {
  if (pack?.boxFlavoursLimited === false) {
    return automaticBoxGroups(products, pack);
  }
  if (pack && Array.isArray(pack.boxFlavourIds)) {
    return groupsForChosenFlavours(products, pack.boxFlavourIds);
  }
  if (pack && assortedThreePack(pack)) {
    return automaticBoxGroups(products, pack).filter((group) => group.id === "classic");
  }
  return automaticBoxGroups(products, pack);
}

function groupsForChosenFlavours(products: Product[], ids: string[]): BoxBuilderGroup[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  const chosen = ids
    .map((id) => byId.get(id))
    .filter((product): product is Product => {
      if (!product) return false;
      return canChooseForPack(product);
    });
  const classic = chosen.filter((product) => shopSectionIdFor(product) === "og-favourites");
  const crunch = chosen.filter((product) => shopSectionIdFor(product) === "crunch-with-benefits");
  const rest = chosen.filter(
    (product) =>
      shopSectionIdFor(product) !== "og-favourites" &&
      shopSectionIdFor(product) !== "crunch-with-benefits"
  );
  return [
    { id: "classic", label: BOX_BUILDER_LABELS.classic, flavours: classic },
    { id: "crunch", label: BOX_BUILDER_LABELS.crunch, flavours: crunch },
    { id: "more", label: "Also in this box", flavours: rest },
  ].filter((group) => group.flavours.length > 0);
}

export function packFlavourChoices(products: Product[], exceptId?: string) {
  const order = ["The OG Favourites", "Crunch", "Other"];
  return products
    .filter((item) => item.id !== exceptId && canChooseForPack(item))
    .map((item) => {
      const section = shopSectionIdFor(item);
      const group =
        section === "og-favourites"
          ? "The OG Favourites"
          : section === "crunch-with-benefits"
            ? "Crunch"
            : "Other";
      return { id: item.id, name: item.name, group };
    })
    .sort(
      (a, b) => order.indexOf(a.group) - order.indexOf(b.group) || a.name.localeCompare(b.name)
    );
}

/** A single crinkle the admin can put in a box. Lava, drinks, and packs stay out. */
export function canChooseForPack(product: Product): boolean {
  if (product.available === false || isLavaProduct(product)) return false;
  if (
    product.category === "hot-drink" ||
    product.category === "iced-drink" ||
    product.category === "crinkle-pack" ||
    product.category === "party-pack"
  ) {
    return false;
  }
  return (product.packSize ?? 1) <= 1;
}

export function getBoxBuilderFlavours(
  products: Product[],
  pack?: BoxPack
): Product[] {
  return getBoxBuilderGroups(products, pack).flatMap((group) => group.flavours);
}

/** Mobile shop “All” feed. Featured flags narrow it; otherwise every catalogue item shows. */
export function getFeaturedShopProducts(products: Product[]): Product[] {
  const flagged = products
    .filter((p) => p.featuredOnShop)
    .sort((a, b) => (a.shopSortOrder ?? 0) - (b.shopSortOrder ?? 0));

  if (flagged.length > 0) return flagged;

  return products;
}

/** Party boxes that are not in the database yet still show up so the admin can edit them. */
export function withPartyPacks(products: Product[]): Product[] {
  const ids = new Set(products.map((product) => product.id));
  const extras = fallbackProducts
    .filter((product) => product.category === "party-pack" && !ids.has(product.id))
    .map((product) => ({ ...product, status: "draft" as const }));
  return [...products, ...extras];
}

export function getProductById(
  products: Product[],
  id: string
): Product | undefined {
  return products.find((p) => p.id === id);
}

export type ShopFilter =
  | "all"
  | "og-favourites"
  | "crunch-with-benefits"
  | "love-at-first-ooze"
  | "better-by-the-box"
  | "party-pack"
  | "here-for-a-good-time"
  | "sip-happens";

export type ShopSectionId = Exclude<ShopFilter, "all">;

/** Shown on every drink, including ones that stay on the shop between events. */
export const EVENT_DRINK_NOTE =
  "Sold only when we’re at an event, not with regular pickup.";

const legacyShopFilters: Record<string, ShopFilter> = {
  packs: "better-by-the-box",
  lava: "love-at-first-ooze",
  "iced-drinks": "sip-happens",
  "hot-drinks": "sip-happens",
};

export function resolveShopFilter(value: string | undefined): ShopFilter {
  if (!value || value === "all") return "all";
  if (shopFilters.some((filter) => filter.id === value)) return value as ShopFilter;
  return legacyShopFilters[value] ?? "all";
}

export const shopFilters: { id: ShopFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "og-favourites", label: "The OG Favourites" },
  { id: "crunch-with-benefits", label: "Crunch With Benefits" },
  { id: "love-at-first-ooze", label: "Love at First Ooze" },
  { id: "better-by-the-box", label: "Better by the Box" },
  { id: "party-pack", label: "Party Pack" },
  { id: "here-for-a-good-time", label: "Here for a Good Time" },
  { id: "sip-happens", label: "Sip Happens" },
];

export const shopSections: {
  id: ShopSectionId;
  title: string;
  subtitle: string;
  filter: ShopFilter;
}[] = [
  {
    id: "og-favourites",
    title: "The OG Favourites",
    subtitle: "Classic crinkles. Soft-centred, fudgy, and dusted in powdered sugar.",
    filter: "og-favourites",
  },
  {
    id: "crunch-with-benefits",
    title: "Crunch With Benefits",
    subtitle: "Crinkle crunch. Bold flavours with a little extra on top.",
    filter: "crunch-with-benefits",
  },
  {
    id: "love-at-first-ooze",
    title: "Love at First Ooze",
    subtitle: "Lava crinkles. Rich, gooey, and made to melt.",
    filter: "love-at-first-ooze",
  },
  {
    id: "better-by-the-box",
    title: "Better by the Box",
    subtitle: "Crinkle packs. Mix, match, and share.",
    filter: "better-by-the-box",
  },
  {
    id: "party-pack",
    title: "Party Pack",
    subtitle: "The 12-pack party box. Mix the flavours and bring the whole box.",
    filter: "party-pack",
  },
  {
    id: "here-for-a-good-time",
    title: "Here for a Good Time",
    subtitle: "Limited drops, like Mango Lava. Here now, gone when they're gone.",
    filter: "here-for-a-good-time",
  },
  {
    id: "sip-happens",
    title: "Sip Happens",
    subtitle: EVENT_DRINK_NOTE,
    filter: "sip-happens",
  },
];

export function shopSectionIdFor(product: Product): ShopSectionId {
  const name = product.name.toLowerCase();
  const badge = (product.badge ?? "").toLowerCase();
  const line = (product.lineSlug ?? product.categorySlug ?? "").toLowerCase();
  const namedCrunch = /\bcrunch\b/.test(name);

  if (
    product.category === "hot-drink" ||
    product.category === "iced-drink" ||
    line === "drinks"
  ) {
    return "sip-happens";
  }

  if (isPartyPack(product)) return "party-pack";

  if (
    product.category === "limited" ||
    /\bmango\b/.test(name) ||
    /\blimited\b/.test(name) ||
    /\blimited\b/.test(badge)
  ) {
    return "here-for-a-good-time";
  }

  if (
    product.category === "crinkle-pack" ||
    ((product.packSize ?? 0) > 1 && product.category !== "lava") ||
    (/\bpacks?\b/.test(name) && product.category !== "lava")
  ) {
    return "better-by-the-box";
  }

  if (
    product.category === "lava" ||
    line === "lava-crinkles" ||
    /\blava\b/.test(name)
  ) {
    return "love-at-first-ooze";
  }

  const onClassicLine = line === "crinkle-classic";
  const onCrunchLine =
    line === "crunch-creation" ||
    product.category === "crinkle-premium" ||
    product.category === "crinkle-signature";

  if (namedCrunch || (onCrunchLine && !onClassicLine)) {
    return "crunch-with-benefits";
  }

  return "og-favourites";
}

function isPartyPack(product: Product): boolean {
  if (product.category === "party-pack") return true;
  const name = product.name.toLowerCase();
  if (!/\bparty\b/.test(name)) return false;
  return (
    product.category === "crinkle-pack" ||
    (product.packSize ?? 0) > 1 ||
    /\bpacks?\b/.test(name)
  );
}

export function shopProductNote(product: Product): string | undefined {
  return product.note;
}

export function getProductsForFilter(
  products: Product[],
  filter: ShopFilter
): Product[] {
  if (filter === "all") return products;
  return products.filter((product) => shopSectionIdFor(product) === filter);
}

export function getProductsForSection(
  products: Product[],
  sectionId: string
): Product[] {
  return products.filter((product) => shopSectionIdFor(product) === sectionId);
}

const BEST_SELLER_IDS = [
  "classic-chocolate",
  "classic-ube",
  "classic-coconut-pandan",
  "lava-champorado",
  "drink-ube-matcha",
  "classic-chocolate-pack-6",
] as const;

export function getBestSellers(products: Product[]): Product[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  const picked: Product[] = [];
  const seen = new Set<string>();

  const add = (product: Product | undefined) => {
    if (!product || seen.has(product.id) || product.available === false) return;
    seen.add(product.id);
    picked.push(product);
  };

  for (const id of BEST_SELLER_IDS) add(byId.get(id));

  const rest = products.filter(
    (product) =>
      product.category !== "crinkle-pack" && product.category !== "party-pack"
  );
  for (const product of [...rest, ...products]) {
    if (picked.length >= 6) break;
    add(product);
  }

  return picked.slice(0, 6);
}
