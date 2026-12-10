import { Product } from "@/types";

export const PLACEHOLDERS = {
  cookie: "/images/placeholders/cookie.svg",
  drinkHot: "/images/placeholders/drink-hot.svg",
  drinkIced: "/images/placeholders/drink-iced.svg",
  lava: "/images/placeholders/lava.svg",
  pack: "/images/placeholders/pack.svg",
  hero: "/images/figma/homepage-hero.png",
} as const;

const GENERIC_ART = new Set<string>([
  PLACEHOLDERS.cookie,
  PLACEHOLDERS.drinkHot,
  PLACEHOLDERS.drinkIced,
  PLACEHOLDERS.lava,
  PLACEHOLDERS.pack,
]);

function haystack(product: Product) {
  return `${product.id} ${product.name}`.toLowerCase();
}

function statedPackCount(text: string): number | null {
  const lowered = text.toLowerCase();
  const before = lowered.match(/(\d+)\s*-?\s*(?:pack|pcs)\b/);
  const after = lowered.match(/\bpack\s*-?\s*(\d+)/);
  const raw = before?.[1] ?? after?.[1];
  if (!raw) return null;
  const count = Number(raw);
  return count > 0 ? count : null;
}

/** How many crinkles the name or id asks for. A stored size of 1 does not win. */
export function namedPackCount(
  product: Pick<Product, "name" | "id" | "packSize">
): number | null {
  const named = statedPackCount(product.name) ?? statedPackCount(product.id);
  if (named) return named;
  if (product.packSize && product.packSize > 1) return product.packSize;
  return null;
}

function packCount(product: Product) {
  return namedPackCount(product) ?? 3;
}

/** "For the Whole Barangay — 12 Pack" → title + a size that can sit on its own line. */
export function splitPackName(name: string): { title: string; size: string | null } {
  const match = name.match(/^(.*?)\s+[—–-]\s+(\d+)\s*-?\s*(pack|pcs)\s*$/i);
  if (!match) return { title: name, size: null };
  const title = match[1].trim();
  const unit = match[3].toLowerCase() === "pcs" ? "pcs" : "Pack";
  return { title: title || name, size: `${match[2]} ${unit}` };
}

/**
 * Real photos only where we have them. Every other flavour gets its own
 * drawing so the shop is not one cookie with a coloured dot.
 */
export function flavourImage(product: Product): string {
  const text = haystack(product);
  const drink =
    product.category === "hot-drink" ||
    product.category === "iced-drink" ||
    /\biced\b/.test(text);
  const lava = product.category === "lava" || /\blava\b/.test(text);
  const pack =
    !drink &&
    (product.category === "crinkle-pack" ||
      product.category === "party-pack" ||
      ((product.packSize ?? 0) > 1 && !lava) ||
      (/\bpack\b/.test(text) && !lava));

  if (pack) {
    const count = packCount(product);
    if (count >= 12) return "/images/flavours/pack-12.svg";
    if (count >= 6) return "/images/flavours/pack-6.svg";
    return "/images/flavours/pack-3.svg";
  }

  if (lava && text.includes("ube")) return "/images/lava/ube.jpeg";
  if (lava && (text.includes("choco") || text.includes("champorado"))) {
    return "/images/lava/choco.jpeg";
  }
  if (lava && text.includes("mango")) return "/images/flavours/mango.svg";

  if (drink) {
    if (text.includes("calamansi") || text.includes("citrus")) {
      return "/images/placeholders/iced-citrus.jpg";
    }
    if (text.includes("ube") && text.includes("matcha")) {
      return "/images/flavours/iced-ube-matcha.svg";
    }
    if (text.includes("ube")) return "/images/flavours/iced-ube.svg";
    if (text.includes("matcha")) return "/images/flavours/iced-matcha.svg";
    if (
      text.includes("mocha") ||
      text.includes("mochaccino") ||
      text.includes("hot chocolate")
    ) {
      return "/images/flavours/hot-mocha.svg";
    }
    if (
      (product.category === "iced-drink" || text.includes("iced")) &&
      text.includes("chocolate")
    ) {
      return "/images/placeholders/iced-chocolate.jpg";
    }
    if (text.includes("caramel")) return "/images/flavours/iced-caramel.svg";
    if (text.includes("hazelnut")) return "/images/flavours/iced-hazelnut.svg";
    if (text.includes("vanilla")) return "/images/flavours/iced-vanilla.svg";
    if (
      text.includes("latte") ||
      text.includes("cappuccino") ||
      text.includes("flat white") ||
      text.includes("flat-white")
    ) {
      return product.category === "iced-drink" || text.includes("iced")
        ? "/images/flavours/iced-latte.svg"
        : "/images/flavours/hot-milk.svg";
    }
    return "/images/flavours/hot-black.svg";
  }

  if (text.includes("ube") && !text.includes("matcha")) {
    return "/images/figma/signature-ube.jpg";
  }
  if (text.includes("ube") && text.includes("matcha")) {
    return "/images/flavours/ube-matcha.svg";
  }
  if (text.includes("matcha")) return "/images/flavours/matcha.svg";
  if (text.includes("mint")) return "/images/flavours/mint.svg";
  if (text.includes("velvet")) return "/images/flavours/red-velvet.svg";
  if (
    text.includes("pandan") ||
    text.includes("buko") ||
    text.includes("coconut")
  ) {
    return "/images/flavours/pandan.svg";
  }
  if (text.includes("pistachio") || /\bnuts\b/.test(text)) {
    return "/images/flavours/pistachio.svg";
  }
  if (text.includes("butternut")) return "/images/flavours/butternut.svg";
  if (text.includes("mango")) return "/images/flavours/mango.svg";
  return "/images/flavours/chocolate.svg";
}

export function getProductPlaceholder(product: Product): string {
  return flavourImage(product);
}

export function resolveProductImage(product: Product): string {
  const image = product.image?.trim();
  if (image && !GENERIC_ART.has(image)) return image;
  return flavourImage(product);
}

/** Small flavour mark for cards that still use a shared illustration. */
export function flavourSwatch(product: Product): string | null {
  const id = `${product.id} ${product.name}`.toLowerCase();
  if (id.includes("ube") && id.includes("matcha")) return "#5f6b3a";
  if (id.includes("matcha")) return "#5f6b3a";
  if (id.includes("ube")) return "#6e4b86";
  if (id.includes("mint")) return "#3f6e58";
  if (id.includes("pandan")) return "#2f6a48";
  if (id.includes("velvet")) return "#8b3d45";
  if (id.includes("pistachio")) return "#7d8a45";
  if (id.includes("butternut")) return "#c47a2c";
  if (id.includes("latte")) return "#c4a574";
  if (id.includes("chocolate") || id.includes("champorado")) return "#3d2418";
  return null;
}
