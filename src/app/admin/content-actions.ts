"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FaqItem } from "@/data/faq";
import type { StoreOutlet } from "@/data/store-outlet";
import { dollarsToCents } from "@/lib/supabase/menu";
import { blankHomepage, getDraftWebsite } from "@/lib/supabase/catalog";
import { clampPreorderMonths } from "@/lib/preorder";
import { DEFAULT_HIDDEN_SECTION_IDS } from "@/lib/shop-visibility";
import { createSessionClient } from "@/lib/supabase/clients";
import { getCmsSession } from "@/lib/supabase/session";

export type EditorState = {
  error?: string;
  saved?: boolean;
  published?: boolean;
};

const CATEGORIES = [
  "crinkle-standard",
  "crinkle-premium",
  "crinkle-signature",
  "crinkle-pack",
  "party-pack",
  "lava",
  "limited",
  "hot-drink",
  "iced-drink",
] as const;

function refreshSite(sku?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/shop", "layout");
  revalidatePath("/faq");
  revalidatePath("/admin", "layout");
  if (sku) {
    revalidatePath(`/shop/${sku}`);
    revalidatePath(`/admin/products/${sku}`);
    revalidatePath(`/admin/preview/${sku}`);
  }
}

async function requireAdmin(): Promise<EditorState | null> {
  const session = await getCmsSession();
  if (!session) return { error: "Please sign in again." };
  return null;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function categorySlugFor(category: string): string {
  if (category === "iced-drink" || category === "hot-drink") return "drinks";
  if (category === "limited" || category === "lava") return "lava-crinkles";
  if (category === "crinkle-premium" || category === "crinkle-signature") return "crunch-creation";
  return "crinkle-classic";
}

type SessionClient = Awaited<ReturnType<typeof createSessionClient>>;

type PublishableVariant = {
  sku: string;
  displayName: string;
  priceCents: number;
  available: boolean;
  storefrontCategory: string;
};

/** Copy the saved draft onto the columns the public shop view reads. */
async function publishProductLine(
  supabase: SessionClient,
  sku: string,
  variants: PublishableVariant[]
): Promise<string | null> {
  for (const variant of variants) {
    const { error } = await supabase
      .from("product_variants")
      .update({
        status: "published",
        published_price_cents: variant.priceCents,
        published_available: variant.available,
        published_display_name: variant.displayName,
        storefront_category: variant.storefrontCategory,
      })
      .eq("sku", variant.sku)
      .neq("status", "archived");
    if (error) return error.message;
  }

  const owner = await supabase
    .from("product_variants")
    .select("product_id")
    .eq("sku", sku)
    .neq("status", "archived")
    .maybeSingle();
  if (owner.error) return owner.error.message;
  if (!owner.data?.product_id) return "missing product";

  const product = await supabase
    .from("products")
    .select(
      "id, name, short_description, full_description, ingredients, allergens, badge, image_url, featured, show_in_box_builder, allows_mixed_flavours"
    )
    .eq("id", owner.data.product_id)
    .maybeSingle();
  if (product.error) return product.error.message;
  if (!product.data) return "missing product";

  const row = product.data;
  const { error } = await supabase
    .from("products")
    .update({
      status: "published",
      has_unpublished_changes: false,
      published_at: new Date().toISOString(),
      published_payload: {
        name: row.name,
        shortDescription: row.short_description,
        fullDescription: row.full_description,
        ingredients: row.ingredients,
        allergens: row.allergens,
        badge: row.badge,
        image: row.image_url,
        featured: row.featured,
        showInBoxBuilder: row.show_in_box_builder,
        allowsMixedFlavours: row.allows_mixed_flavours,
      },
    })
    .eq("id", row.id);
  return error?.message ?? null;
}

async function publishProductImageDocs(
  supabase: SessionClient,
  skus: string[]
): Promise<string | null> {
  if (skus.length === 0) return null;
  const { data, error } = await supabase
    .from("website_content")
    .select("key, draft_payload")
    .in(
      "key",
      skus.map((item) => `product_image:${item}`)
    );
  if (error) return error.message;
  for (const row of data ?? []) {
    if (!row.draft_payload || typeof row.draft_payload !== "object") continue;
    const { error: updateError } = await supabase
      .from("website_content")
      .update({
        published_payload: row.draft_payload,
        status: "published",
        has_unpublished_changes: false,
        published_at: new Date().toISOString(),
      })
      .eq("key", row.key);
    if (updateError) return updateError.message;
  }
  return null;
}

export async function saveProductAction(
  _prev: EditorState,
  formData: FormData
): Promise<EditorState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const intent = String(formData.get("intent") ?? "draft");
  const existingId = String(formData.get("existingId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const fullDescription = String(formData.get("fullDescription") ?? "").trim();
  const price = Number(formData.get("price"));
  const category = String(formData.get("category") ?? "");
  // The link field is always submitted. A blank value must fall through to the
  // current item, then the name. `??` does not do that for "".
  const linkId = slugify(String(formData.get("productId") ?? ""));
  const requestedId = linkId || slugify(existingId) || slugify(name);

  if (name.length < 2) return { error: "Add a product name." };
  if (!description) return { error: "Add a short description." };
  if (!Number.isFinite(price) || price < 0 || price > 999) {
    return { error: "Enter a price between 0 and 999." };
  }
  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return { error: "Choose a product type." };
  }
  if (!requestedId) return { error: "Add a name so we can create a link." };

  const available = formData.get("available") === "on";
  const priceCents = dollarsToCents(price);
  const isBox = category === "crinkle-pack" || category === "party-pack";
  const quantity = Math.round(Number(formData.get("quantity")));
  if (isBox && (!Number.isFinite(quantity) || quantity < 1 || quantity > 48)) {
    return { error: "Enter a quantity between 1 and 48." };
  }
  const limitBoxFlavours = isBox && formData.get("limitBoxFlavours") === "on";
  const boxFlavourIds = isBox
    ? formData
        .getAll("boxFlavour")
        .map(String)
        .map((id) => id.trim())
        .filter(Boolean)
    : [];
  if (limitBoxFlavours && boxFlavourIds.length === 0) {
    return { error: "Tick at least one flavour, or turn the limit off." };
  }
  const packQuantity = isBox ? quantity : 1;
  const variants: {
    sku: string;
    label: string;
    displayName: string;
    packSize: number;
    priceCents: number;
    available: boolean;
    storefrontCategory: string;
    flavourSlug: null;
    flavourName: null;
  }[] = [];
  const siblingPrices = formData.getAll("variantSku");
  if (siblingPrices.length === 0) {
    variants.push({
      sku: requestedId,
      label: "Individual",
      displayName: name,
      packSize: packQuantity,
      priceCents,
      available,
      storefrontCategory: category,
      flavourSlug: null,
      flavourName: null,
    });
  } else {
    for (const skuValue of siblingPrices) {
      const sku = String(skuValue);
      const label = String(formData.get(`variantLabel:${sku}`) ?? "Individual");
      const savedPackSize = Number(formData.get(`variantPack:${sku}`) ?? 1);
      const packSize = sku === requestedId && isBox ? packQuantity : savedPackSize;
      const siblingPrice = Number(formData.get(`variantPrice:${sku}`));
      const siblingName = sku === requestedId ? name : String(formData.get(`variantName:${sku}`) ?? name);
      if (!Number.isFinite(siblingPrice) || siblingPrice < 0) {
        return { error: "Check the pack prices." };
      }
      variants.push({
        sku,
        label,
        displayName: siblingName,
        packSize,
        priceCents: sku === requestedId ? priceCents : dollarsToCents(siblingPrice),
        available: sku === requestedId ? available : formData.get(`variantAvailable:${sku}`) === "on",
        storefrontCategory:
          sku === requestedId
            ? category
            : String(formData.get(`variantCategory:${sku}`) ?? category),
        flavourSlug: null,
        flavourName: null,
      });
    }
  }

  let image = String(formData.get("currentImage") ?? "").trim();
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const stored = await storeProductPhoto(photo);
    if ("error" in stored) return { error: stored.error };
    image = stored.url;
  }

  const payload = {
    id: String(formData.get("dbId") ?? "") || null,
    expectedRevision: Number(formData.get("revision") ?? 0),
    categorySlug: String(formData.get("categorySlug") ?? categorySlugFor(category)),
    slug: String(formData.get("lineSlug") ?? requestedId),
    sku: requestedId,
    name: String(formData.get("lineName") ?? name),
    shortDescription: description,
    fullDescription,
    ingredients: String(formData.get("ingredients") ?? ""),
    allergens: String(formData.get("allergens") ?? ""),
    badge: String(formData.get("badge") ?? ""),
    imageUrl: String(formData.get("sharedImage") ?? "").trim(),
    featured: formData.get("featuredOnShop") === "on",
    available,
    allowsMixedFlavours: false,
    showInBoxBuilder:
      category === "lava" ? false : formData.get("showInBoxBuilder") === "on",
    variants,
  };

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("save_variant_draft", {
    payload,
    do_publish: intent === "publish",
  });
  if (error) {
    console.error("save_variant_draft failed", error.message);
    if (error.message.includes("revision conflict")) {
      return { error: "Someone else saved this. Reload the page, then try again." };
    }
    if (error.message.includes("not authorised")) {
      return { error: "You do not have permission to edit the shop." };
    }
    if (
      error.message.includes("duplicate key") ||
      error.message.includes("missing variant")
    ) {
      return { error: "That name or link is already used. Change it and try again." };
    }
    if (error.message.includes("not-null") && error.message.includes("product_id")) {
      return { error: "The shop categories are missing, so this item couldn’t be saved." };
    }
    return { error: "Couldn’t save that change. Please try again." };
  }

  if (intent === "publish") {
    const publishError = await publishProductLine(supabase, requestedId, variants);
    if (publishError) {
      console.error("publish product failed", publishError);
      return { error: "The draft saved, but it didn’t reach the shop. Try Save to the website again." };
    }
  }

  const imageKey = `product_image:${requestedId}`;
  const existingImage = await getDraftWebsite(imageKey);
  if (image || existingImage) {
    const imageError = await supabase.rpc("save_website_content", {
      doc_key: imageKey,
      payload: { url: image },
      expected_revision: existingImage?.revision ?? 0,
      do_publish: intent === "publish",
    });
    if (imageError.error) {
      if (intent === "publish") refreshSite(requestedId);
      return {
        error:
          intent === "publish"
            ? "The item is on the website, but the photo didn’t publish. Try uploading it again."
            : "The item saved, but the photo didn’t. Try uploading it again.",
      };
    }
  }

  if (isBox) {
      const flavourKey = `pack_flavours:${requestedId}`;
      const existingFlavours = await getDraftWebsite(flavourKey);
      const flavourError = await supabase.rpc("save_website_content", {
        doc_key: flavourKey,
        payload: { limited: limitBoxFlavours, ids: limitBoxFlavours ? boxFlavourIds : [] },
        expected_revision: existingFlavours?.revision ?? 0,
        do_publish: intent === "publish",
      });
      if (flavourError.error) {
        if (intent === "publish") refreshSite(requestedId);
        return {
          error:
            intent === "publish"
              ? "The item is on the website, but the box flavours didn’t publish. Save it again."
              : "The item saved, but the box flavours didn’t. Save it again.",
        };
      }
  }

  if (intent === "publish") {
    const imagePublishError = await publishProductImageDocs(
      supabase,
      variants.map((variant) => variant.sku)
    );
    if (imagePublishError) {
      console.error("publish product images failed", imagePublishError);
      refreshSite(requestedId);
      return {
        error: "The item is on the website, but a photo didn’t publish. Save it to the website again.",
      };
    }
  }

  refreshSite(requestedId);
  redirect(`/admin/products/${requestedId}?${intent === "publish" ? "published=1" : "saved=1"}`);
}

export async function setProductVisibilityAction(formData: FormData): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");

  const sku = String(formData.get("sku") ?? "").trim();
  if (!sku) redirect("/admin/products?error=visibility");

  const current = await getDraftWebsite("shop_page");
  const existing = (current?.draft_payload ?? {}) as Record<string, unknown>;
  const hidden = Array.isArray(existing.hiddenProductIds)
    ? existing.hiddenProductIds.filter((id): id is string => typeof id === "string")
    : [];
  const hide = formData.get("hidden") === "1";
  const hiddenProductIds = hide
    ? [...new Set([...hidden, sku])]
    : hidden.filter((id) => id !== sku);
  const hiddenSectionIds = Array.isArray(existing.hiddenSectionIds)
    ? existing.hiddenSectionIds
    : DEFAULT_HIDDEN_SECTION_IDS;

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("save_website_content", {
    doc_key: "shop_page",
    payload: {
      ...existing,
      hiddenSectionIds,
      hiddenProductIds,
    },
    expected_revision: current?.revision ?? 0,
    do_publish: true,
  });
  if (error) {
    console.error("product visibility failed", error.message);
    redirect("/admin/products?error=visibility");
  }

  refreshSite(sku);
  redirect("/admin/products?visibility=1");
}

export async function publishAllProductsAction(): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");

  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, product_variants(sku, display_name, price_cents, available, storefront_category, status)"
    )
    .neq("status", "archived");
  if (error || !data) {
    console.error("publish all failed", error?.message);
    redirect("/admin/products?error=publish");
  }

  const publishedSkus: string[] = [];
  for (const product of data) {
    const related = product.product_variants;
    const stored = Array.isArray(related) ? related : related ? [related] : [];
    const variants = stored.filter(
      (variant) =>
        variant.status !== "archived" &&
        Boolean(variant.sku) &&
        Boolean(variant.display_name?.trim()) &&
        variant.price_cents != null &&
        Boolean(variant.storefront_category)
    );
    if (variants.length === 0) continue;
    const publishError = await publishProductLine(
      supabase,
      variants[0].sku,
      variants.map((variant) => ({
        sku: variant.sku,
        displayName: variant.display_name,
        priceCents: variant.price_cents,
        available: variant.available,
        storefrontCategory: variant.storefront_category,
      }))
    );
    if (publishError) {
      console.error("publish all failed", publishError);
      redirect("/admin/products?error=publish");
    }
    publishedSkus.push(...variants.map((variant) => variant.sku));
  }

  const imageError = await publishProductImageDocs(supabase, publishedSkus);
  if (imageError) {
    console.error("publish all images failed", imageError);
    refreshSite();
    redirect("/admin/products?error=publish");
  }

  refreshSite();
  redirect("/admin/products?published=1");
}

export async function saveWebsiteAction(
  _prev: EditorState,
  formData: FormData
): Promise<EditorState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const heroTitle = String(formData.get("heroTitle") ?? "").trim();
  const announcementText = String(formData.get("announcementText") ?? "").trim();
  if (!heroTitle) return { error: "The homepage needs a headline." };

  const current = await getDraftWebsite("homepage");
  const currentHomepage = (current?.draft_payload ?? {}) as {
    heroImage?: string;
    ctaBackgroundImage?: string;
  };
  const heroImage = await keptOrUploadedImage(
    formData.get("heroPhoto"),
    String(formData.get("heroImage") ?? "").trim() || String(currentHomepage.heroImage ?? "")
  );
  if ("error" in heroImage) return { error: heroImage.error };
  const ctaBackgroundImage = await keptOrUploadedImage(
    formData.get("ctaPhoto"),
    String(formData.get("ctaBackgroundImage") ?? "").trim() ||
      String(currentHomepage.ctaBackgroundImage ?? "")
  );
  if ("error" in ctaBackgroundImage) return { error: ctaBackgroundImage.error };

  const homepage = {
    ...blankHomepage(),
    ...(current?.draft_payload ?? {}),
    announcementText,
    heroTitle,
    heroSubtitle: String(formData.get("heroSubtitle") ?? "").trim(),
    heroDescription: String(formData.get("heroDescription") ?? "").trim(),
    heroButtonText: String(formData.get("heroButtonText") ?? "").trim(),
    storyTitle: String(formData.get("storyTitle") ?? "").trim(),
    storyBody: String(formData.get("storyBody") ?? "").trim(),
    bestSellersTitle: String(formData.get("bestSellersTitle") ?? "").trim(),
    ctaTitle: String(formData.get("ctaTitle") ?? "").trim(),
    ctaBody: String(formData.get("ctaBody") ?? "").trim(),
    footerTagline: String(formData.get("footerTagline") ?? "").trim(),
    siteDescription: String(formData.get("siteDescription") ?? "").trim(),
    footerSocialLinks: [
      { label: "Instagram", href: String(formData.get("instagramUrl") ?? "").trim() },
      { label: "Facebook", href: String(formData.get("facebookUrl") ?? "").trim() },
      { label: "TikTok", href: String(formData.get("tiktokUrl") ?? "").trim() },
    ],
    googleReviewUrl: String(formData.get("googleReviewUrl") ?? "").trim(),
    heroButtonLink: "/shop",
    heroImage: heroImage.url,
    ctaBackgroundImage: ctaBackgroundImage.url,
  };

  const supabase = await createSessionClient();
  const intent = String(formData.get("intent") ?? "draft");
  const publish = intent === "publish";

  async function saveDoc(key: string, payload: unknown, expected?: number) {
    const row = expected == null ? await getDraftWebsite(key) : null;
    const { error } = await supabase.rpc("save_website_content", {
      doc_key: key,
      payload,
      expected_revision: expected ?? row?.revision ?? 0,
      do_publish: publish,
    });
    return error;
  }

  const homepageError = await saveDoc(
    "homepage",
    homepage,
    Number(formData.get("revision") ?? 0)
  );
  if (homepageError) {
    if (homepageError.message.includes("revision conflict")) {
      return { error: "Someone else saved the homepage. Reload, then try again." };
    }
    return { error: "Couldn’t save the website changes. Please try again." };
  }

  const orderSteps = [];
  for (let index = 0; index < 12; index += 1) {
    if (!formData.has(`stepTitle:${index}`)) break;
    orderSteps.push({
      id: String(index + 1),
      stepNumber: String(index + 1),
      title: String(formData.get(`stepTitle:${index}`) ?? "").trim(),
      emoji: "",
      description: String(formData.get(`stepDescription:${index}`) ?? "").trim(),
    });
  }
  await saveDoc("order_steps", orderSteps);
  const copy = await getDraftWebsite("storefront_copy");
  await saveDoc("storefront_copy", {
    ...(copy?.draft_payload ?? {}),
    cartTitle: String(formData.get("cartTitle") ?? "").trim(),
    cartEmptyBody: String(formData.get("cartEmptyBody") ?? "").trim(),
    confirmationTitle: String(formData.get("confirmationTitle") ?? "").trim(),
    confirmationBody: String(formData.get("confirmationBody") ?? "").trim(),
    confirmationNext: String(formData.get("confirmationNext") ?? "").trim(),
    confirmationCta: String(formData.get("confirmationCta") ?? "").trim(),
    bankAccountName: String(formData.get("bankAccountName") ?? "").trim(),
    bankName: String(formData.get("bankName") ?? "").trim(),
    bankAccountNumber: String(formData.get("bankAccountNumber") ?? "").trim(),
    bankPaymentNote: String(formData.get("bankPaymentNote") ?? "").trim(),
    customerEmailSubject: String(formData.get("customerEmailSubject") ?? "").trim(),
    customerEmailBody: String(formData.get("customerEmailBody") ?? "").trim(),
  });

  refreshSite();
  redirect(`/admin/website?${intent === "publish" ? "published=1" : "saved=1"}`);
}

export async function saveDeliveryAction(
  _prev: EditorState,
  formData: FormData
): Promise<EditorState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const intent = String(formData.get("intent") ?? "draft");
  const publish = intent === "publish";
  const supabase = await createSessionClient();

  async function saveDoc(key: string, payload: unknown, expected?: number) {
    const row = expected == null ? await getDraftWebsite(key) : null;
    const { error } = await supabase.rpc("save_website_content", {
      doc_key: key,
      payload,
      expected_revision: expected ?? row?.revision ?? 0,
      do_publish: publish,
    });
    return error;
  }

  const outletDraft = await getDraftWebsite("store_outlet");
  const previous =
    (outletDraft?.draft_payload as unknown as Partial<StoreOutlet> | null | undefined) ??
    {};
  const previousWindows =
    Array.isArray(previous.pickupWindows) && previous.pickupWindows.length > 0
      ? previous.pickupWindows
      : [];
  const blockedWindows = formData
    .getAll("blockedWindow")
    .map(String)
    .map((window) => window.trim())
    .filter(Boolean);
  const deliveryFeeRaw = String(formData.get("deliveryFee") ?? "").trim();
  const deliveryFreeMinRaw = String(formData.get("deliveryFreeMin") ?? "").trim();
  const deliveryFee = deliveryFeeRaw === "" ? 12 : Number(deliveryFeeRaw);
  const deliveryFreeMin =
    deliveryFreeMinRaw === "" ? 100 : Number(deliveryFreeMinRaw);
  if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
    return { error: "Delivery fee must be a number 0 or more." };
  }
  if (!Number.isFinite(deliveryFreeMin) || deliveryFreeMin < 0) {
    return { error: "Free delivery minimum must be a number 0 or more." };
  }

  const outletError = await saveDoc(
    "store_outlet",
    {
      ...previous,
      name: String(formData.get("outletName") ?? "").trim(),
      cartLabel: String(formData.get("outletName") ?? "").trim(),
      hours: String(formData.get("outletHours") ?? "").trim(),
      address: String(formData.get("outletAddress") ?? "").trim(),
      pickupNote: String(formData.get("pickupNote") ?? "").trim(),
      pickupWindows: previousWindows,
      blockedWindows,
      ordersPaused: formData.get("ordersPaused") === "on",
      ordersPausedNote: String(formData.get("ordersPausedNote") ?? "").trim(),
      deliveryEnabled: formData.get("deliveryEnabled") === "on",
      deliveryFee,
      deliveryFreeMin,
      deliveryNote: String(formData.get("deliveryNote") ?? "").trim(),
      deliveryLabel: String(formData.get("deliveryLabel") ?? "").trim() || "NZ delivery",
      deliveryLocalWindows: formData.get("deliveryLocalWindows") === "on",
      deliveryLocalAreas: String(formData.get("deliveryLocalAreas") ?? "").trim(),
      deliveryLocalNote: String(formData.get("deliveryLocalNote") ?? "").trim(),
    },
    Number(formData.get("revision") ?? 0)
  );
  if (outletError) {
    if (outletError.message.includes("revision conflict")) {
      return { error: "Someone else saved delivery settings. Reload, then try again." };
    }
    return { error: "Couldn’t save delivery settings. Please try again." };
  }

  const promos = [];
  for (let index = 0; index < 24; index += 1) {
    if (!formData.has(`promoCode:${index}`)) break;
    const code = String(formData.get(`promoCode:${index}`) ?? "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    if (!code) continue;
    const effectRaw = String(formData.get(`promoEffect:${index}`) ?? "note").trim();
    promos.push({
      code,
      effect: effectRaw === "free_delivery" ? "free_delivery" : "note",
      message: String(formData.get(`promoMessage:${index}`) ?? "").trim(),
      enabled: formData.get(`promoEnabled:${index}`) === "on",
    });
  }
  await saveDoc("promo_codes", promos);

  refreshSite();
  redirect(`/admin/delivery?${intent === "publish" ? "published=1" : "saved=1"}`);
}

export async function saveShopAction(
  _prev: EditorState,
  formData: FormData
): Promise<EditorState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const title = String(formData.get("shopTitle") ?? "").trim();
  if (!title) return { error: "The shop needs a title." };

  const current = await getDraftWebsite("shop_page");
  const existing = (current?.draft_payload ?? {}) as Record<string, unknown>;
  const sectionKeys = formData
    .getAll("sectionKey")
    .map(String)
    .filter((sectionKey) => sectionKey !== "hot-drinks");
  const supabase = await createSessionClient();
  const intent = String(formData.get("intent") ?? "draft");
  const { error } = await supabase.rpc("save_website_content", {
    doc_key: "shop_page",
    payload: {
      ...existing,
      title,
      subtitle: String(formData.get("shopSubtitle") ?? "").trim(),
      description: String(formData.get("shopDescription") ?? "").trim(),
      sections: sectionKeys.map((sectionKey) => ({
        sectionKey,
        title: String(formData.get(`sectionTitle:${sectionKey}`) ?? "").trim(),
        subtitle: String(formData.get(`sectionSubtitle:${sectionKey}`) ?? "").trim(),
      })),
      hiddenSectionIds: sectionKeys.filter(
        (sectionKey) => formData.get(`sectionVisible:${sectionKey}`) !== "on"
      ),
      preorder: {
        title: String(formData.get("preorderTitle") ?? "").trim(),
        intro: String(formData.get("preorderIntro") ?? "").trim(),
        monthsAhead: clampPreorderMonths(Number(formData.get("preorderMonthsAhead") ?? 2)),
        months: formData.getAll("preorderMonth").map((month) => {
          const key = String(month);
          return {
            month: key,
            note: String(formData.get(`preorderNote:${key}`) ?? "").trim(),
            productIds: formData
              .getAll(`preorderProduct:${key}`)
              .map(String)
              .map((id) => id.trim())
              .filter(Boolean),
          };
        }),
      },
    },
    expected_revision: Number(formData.get("revision") ?? current?.revision ?? 0),
    do_publish: intent === "publish",
  });
  if (error) {
    if (error.message.includes("revision conflict")) {
      return { error: "Someone else saved the shop. Reload, then try again." };
    }
    return { error: "Couldn’t save the shop. Please try again." };
  }

  refreshSite();
  redirect(`/admin/shop?${intent === "publish" ? "published=1" : "saved=1"}`);
}

function readFaqItems(formData: FormData): { items: FaqItem[] } | { error: string } {
  const items: FaqItem[] = [];
  for (let index = 0; index < 40; index += 1) {
    const hasQuestion = formData.has(`question:${index}`);
    const hasAnswer = formData.has(`answer:${index}`);
    if (!hasQuestion && !hasAnswer) break;
    const question = String(formData.get(`question:${index}`) ?? "").trim();
    const answer = String(formData.get(`answer:${index}`) ?? "").trim();
    if (!question && !answer) continue;
    if (!question || !answer) return { error: "Each question needs an answer." };
    items.push({ question, answer });
  }
  if (items.length === 0) return { error: "Add at least one question." };
  return { items };
}

export async function saveFaqAction(
  _prev: EditorState,
  formData: FormData
): Promise<EditorState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const title = String(formData.get("faqTitle") ?? "").trim();
  if (!title) return { error: "The FAQ page needs a title." };
  const parsed = readFaqItems(formData);
  if ("error" in parsed) return { error: parsed.error };

  const current = await getDraftWebsite("faq");
  const supabase = await createSessionClient();
  const intent = String(formData.get("intent") ?? "draft");
  const { error } = await supabase.rpc("save_website_content", {
    doc_key: "faq",
    payload: {
      title,
      intro: String(formData.get("faqIntro") ?? "").trim(),
      items: parsed.items,
    },
    expected_revision: Number(formData.get("revision") ?? current?.revision ?? 0),
    do_publish: intent === "publish",
  });
  if (error) {
    if (error.message.includes("revision conflict")) {
      return { error: "Someone else saved the FAQ. Reload, then try again." };
    }
    return { error: "Couldn’t save the FAQ. Please try again." };
  }

  refreshSite();
  redirect(`/admin/faq?${intent === "publish" ? "published=1" : "saved=1"}`);
}

async function keptOrUploadedImage(
  file: FormDataEntryValue | null,
  currentUrl: string
): Promise<{ url: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { url: currentUrl };
  return storeUploadedPhoto(file, "homepage");
}

async function storeProductPhoto(file: File): Promise<{ url: string } | { error: string }> {
  return storeUploadedPhoto(file, "products");
}

async function storeUploadedPhoto(
  file: File,
  folder: "products" | "homepage"
): Promise<{ url: string } | { error: string }> {
  if (file.size > 5_000_000) return { error: "Photos need to be 5 MB or smaller." };
  if (!file.type.startsWith("image/")) return { error: "Choose a JPG, PNG, or WebP photo." };

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const supabase = await createSessionClient();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const uploaded = await supabase.storage.from("media").upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (uploaded.error) return { error: "Couldn’t upload that photo. Please try again." };
  const url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
  const inserted = await supabase.from("media_assets").insert({
    storage_path: path,
    public_url: url,
    alt_text: "",
    mime_type: file.type,
    byte_size: file.size,
  });
  if (inserted.error) return { error: "Couldn’t save that photo. Please try again." };
  return { url };
}

export async function uploadMediaAction(formData: FormData): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");
  const file = formData.get("file");
  const alt = String(formData.get("alt") ?? "").trim();
  if (!(file instanceof File) || file.size === 0) redirect("/admin/media?error=file");
  if (file.size > 5_000_000) redirect("/admin/media?error=size");
  if (!file.type.startsWith("image/")) redirect("/admin/media?error=type");

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `products/${crypto.randomUUID()}-${safeName}`;
  const supabase = await createSessionClient();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const uploaded = await supabase.storage.from("media").upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (uploaded.error) redirect("/admin/media?error=upload");
  const url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
  const inserted = await supabase.from("media_assets").insert({
    storage_path: path,
    public_url: url,
    alt_text: alt,
    mime_type: file.type,
    byte_size: file.size,
  });
  if (inserted.error) redirect("/admin/media?error=upload");
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function updateAltTextAction(formData: FormData): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");
  const supabase = await createSessionClient();
  await supabase
    .from("media_assets")
    .update({ alt_text: String(formData.get("alt") ?? "") })
    .eq("id", String(formData.get("id") ?? ""));
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");

  const sku = String(formData.get("sku") ?? "").trim();
  const dbId = String(formData.get("dbId") ?? "").trim();
  if (!sku) redirect("/admin/products?error=delete");

  const supabase = await createSessionClient();
  const archived = await supabase
    .from("product_variants")
    .update({
      status: "archived",
      available: false,
      published_available: false,
      published_price_cents: null,
      published_display_name: null,
    })
    .eq("sku", sku)
    .neq("status", "archived")
    .select("id");
  if (archived.error || !archived.data?.length) {
    redirect("/admin/products?error=delete");
  }

  if (dbId) {
    const remaining = await supabase
      .from("product_variants")
      .select("id")
      .eq("product_id", dbId)
      .neq("status", "archived");
    if (!remaining.error && (remaining.data?.length ?? 0) === 0) {
      await supabase
        .from("products")
        .update({
          status: "archived",
          published_payload: null,
          has_unpublished_changes: false,
        })
        .eq("id", dbId);
    }
  }

  const imageRow = await getDraftWebsite(`product_image:${sku}`);
  if (imageRow) {
    await supabase.rpc("save_website_content", {
      doc_key: `product_image:${sku}`,
      payload: { url: "" },
      expected_revision: imageRow.revision,
      do_publish: true,
    });
  }

  refreshSite(sku);
  redirect("/admin/products?deleted=1");
}

export async function deleteWebsiteItemAction(formData: FormData): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");

  const kind = String(formData.get("kind") ?? "");
  const index = Number(formData.get("index"));
  if (kind === "faq") {
    if (!Number.isInteger(index) || index < 0) redirect("/admin/faq?error=delete");
    const row = await getDraftWebsite("faq");
    const payload = (row?.draft_payload ?? {}) as {
      title?: string;
      intro?: string;
      items?: FaqItem[];
    };
    const items = Array.isArray(payload.items) ? [...payload.items] : [];
    if (!row || index >= items.length) redirect("/admin/faq?error=delete");
    items.splice(index, 1);
    const supabase = await createSessionClient();
    const { error } = await supabase.rpc("save_website_content", {
      doc_key: "faq",
      payload: { ...payload, items },
      expected_revision: row.revision ?? 0,
      do_publish: row.status === "published",
    });
    if (error) redirect("/admin/faq?error=delete");
    refreshSite();
    redirect("/admin/faq?deleted=1");
  }
  const key =
    kind === "testimonial"
      ? "testimonials"
      : kind === "step"
        ? "order_steps"
        : kind === "promo"
          ? "promo_codes"
          : "";
  const deletePath = kind === "promo" ? "/admin/delivery" : "/admin/website";
  if (!key || !Number.isInteger(index) || index < 0) {
    redirect(`${deletePath}?error=delete`);
  }

  const row = await getDraftWebsite(key);
  const list = Array.isArray(row?.draft_payload) ? [...row.draft_payload] : [];
  if (!row || index >= list.length) redirect(`${deletePath}?error=delete`);
  list.splice(index, 1);

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("save_website_content", {
    doc_key: key,
    payload: list,
    expected_revision: row.revision ?? 0,
    do_publish: row.status === "published",
  });
  if (error) redirect(`${deletePath}?error=delete`);

  refreshSite();
  redirect(`${deletePath}?deleted=1`);
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const session = await getCmsSession();
  if (!session) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  const path = String(formData.get("path") ?? "");
  const supabase = await createSessionClient();
  const used = await supabase
    .from("product_images")
    .select("id")
    .eq("media_id", id)
    .limit(1);
  if (used.data && used.data.length > 0) redirect("/admin/media?error=used");
  const asset = await supabase.from("media_assets").select("public_url").eq("id", id).maybeSingle();
  const photoUrl = asset.data?.public_url;
  if (photoUrl) {
    const photos = await supabase
      .from("website_content")
      .select("draft_payload, published_payload")
      .like("key", "product_image:%");
    const inUse = (photos.data ?? []).some((row) => {
      const draft = row.draft_payload as { url?: string } | null;
      const published = row.published_payload as { url?: string } | null;
      return draft?.url === photoUrl || published?.url === photoUrl;
    });
    if (inUse) redirect("/admin/media?error=used");
  }
  await supabase.storage.from("media").remove([path]);
  await supabase.from("media_assets").delete().eq("id", id);
  revalidatePath("/admin/media");
  redirect("/admin/media");
}
