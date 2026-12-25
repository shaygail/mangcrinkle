export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category:
    | "crinkle-standard"
    | "crinkle-premium"
    | "crinkle-signature"
    | "crinkle-pack"
    | "party-pack"
    | "lava"
    | "limited"
    | "hot-drink"
    | "iced-drink";
  tier?: string;
  badge?: string;
  note?: string;
  /** Show in mobile shop “All” curated feed */
  featuredOnShop?: boolean;
  shopSortOrder?: number;
  /** Available as a flavour in the Box Builder */
  showInBoxBuilder?: boolean;
  /** Flavours this pack offers when the admin has limited the box. */
  boxFlavourIds?: string[];
  /** False opens the usual list. True uses boxFlavourIds. Missing on a 3-pack means OG favourites only. */
  boxFlavoursLimited?: boolean;
  boxBuilderSortOrder?: number;
  /** Pack builder page title override */
  builderTitle?: string;
  builderSubtitle?: string;
  /** False when the owner has marked this item sold out. */
  available?: boolean;
  /** Supabase product row. Present in the admin. */
  dbId?: string;
  revision?: number;
  status?: "draft" | "published" | "archived";
  hasUnpublishedChanges?: boolean;
  packSize?: number;
  /** Mixed-flavour box builder. Off unless explicitly enabled. */
  mixedFlavours?: boolean;
  ingredients?: string;
  allergens?: string;
  fullDescription?: string;
  variants?: ProductVariantOption[];
  lineSlug?: string;
  lineName?: string;
  categorySlug?: string;
  /** Shared line photo. Variant photos live in `image`. */
  sharedImage?: string;
}

export interface ProductVariantOption {
  sku: string;
  label: string;
  displayName: string;
  price: number;
  packSize: number;
  available: boolean;
  category: Product["category"];
}

export type MilkType = "whole" | "oat" | "soy" | "coconut" | "almond";

export interface CartItem {
  lineId: string;
  product: Product;
  quantity: number;
  milk?: MilkType;
  packSelections?: string[];
  /** YYYY-MM when this line was added from a monthly pre-order. */
  preorderMonth?: string;
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
  notes?: string;
}

export interface OrderItemPayload {
  productId: string;
  quantity: number;
  milk?: MilkType;
  packSelections?: string[];
  /** YYYY-MM when the customer pre-ordered this item for a later month. */
  preorderMonth?: string;
}

export type PaymentMethod = "bank" | "cash" | "card";

export type FulfillmentMethod = "pickup" | "delivery";

export interface DeliveryAddress {
  line1: string;
  line2?: string;
  suburb: string;
  city: string;
  postcode: string;
}

export interface OrderRequest {
  customer: OrderCustomer;
  items: OrderItemPayload[];
  payment?: PaymentMethod;
  fulfillment?: FulfillmentMethod;
  deliveryAddress?: DeliveryAddress;
  /** Honeypot — must be empty */
  website?: string;
}

export interface OrderLine {
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  milk?: string;
  packSummary?: string;
}

export interface OrderSummary {
  orderId: string;
  customer: OrderCustomer;
  lines: OrderLine[];
  subtotal: number;
  /** NZD shipping for delivery orders; 0 for pickup. */
  shipping: number;
  /** subtotal + shipping */
  total: number;
  fulfillment: FulfillmentMethod;
  deliveryAddress?: DeliveryAddress;
  createdAt: string;
}
