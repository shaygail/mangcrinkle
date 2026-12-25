import type { DeliveryAddress } from "@/types";

export type GoogleAddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

type GoogleMapsWindow = Window & {
  google?: {
    maps?: {
      places?: {
        Autocomplete: new (
          input: HTMLInputElement,
          opts?: {
            componentRestrictions?: { country: string | string[] };
            fields?: string[];
            types?: string[];
          }
        ) => {
          addListener: (event: string, handler: () => void) => void;
          getPlace: () => {
            address_components?: GoogleAddressComponent[];
            name?: string;
            formatted_address?: string;
          };
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        event?: { clearInstanceListeners?: (instance: any) => void };
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      event?: { clearInstanceListeners?: (instance: any) => void };
    };
  };
  __mangGoogleMapsPromise?: Promise<void>;
};

export function googleMapsApiKey(): string {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";
}

export function isGoogleMapsConfigured(): boolean {
  return Boolean(googleMapsApiKey());
}

export function loadGoogleMapsPlaces(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps is browser-only."));
  }
  const key = googleMapsApiKey();
  if (!key) {
    return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set."));
  }

  const win = window as GoogleMapsWindow;
  if (win.google?.maps?.places?.Autocomplete) {
    return Promise.resolve();
  }
  if (win.__mangGoogleMapsPromise) return win.__mangGoogleMapsPromise;

  win.__mangGoogleMapsPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      "script[data-mang-google-maps]"
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Could not load Google Maps.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.dataset.mangGoogleMaps = "1";
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&loading=async`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Google Maps."));
    document.head.appendChild(script);
  });

  return win.__mangGoogleMapsPromise;
}

function component(
  parts: GoogleAddressComponent[] | undefined,
  type: string,
  short = false
): string {
  const match = parts?.find((part) => part.types.includes(type));
  if (!match) return "";
  return (short ? match.short_name : match.long_name).trim();
}

/** Map Google Places components into our NZ delivery fields. */
export function deliveryAddressFromComponents(
  parts: GoogleAddressComponent[] | undefined,
  fallbackLine1 = ""
): DeliveryAddress {
  const streetNumber = component(parts, "street_number");
  const route = component(parts, "route");
  const line1 =
    [streetNumber, route].filter(Boolean).join(" ").trim() || fallbackLine1.trim();

  const suburb =
    component(parts, "sublocality_level_1") ||
    component(parts, "sublocality") ||
    component(parts, "neighborhood") ||
    component(parts, "locality");

  const city =
    component(parts, "locality") ||
    component(parts, "postal_town") ||
    component(parts, "administrative_area_level_1");

  // If locality was used for suburb and city, prefer region for city.
  const region = component(parts, "administrative_area_level_1");
  const resolvedCity =
    suburb && city && suburb.toLowerCase() === city.toLowerCase() && region
      ? region
      : city || region;

  const postcode = component(parts, "postal_code").replace(/\D/g, "").slice(0, 4);

  return {
    line1,
    suburb,
    city: resolvedCity,
    postcode,
  };
}

export function getGooglePlaces(): NonNullable<
  NonNullable<GoogleMapsWindow["google"]>["maps"]
>["places"] {
  return (window as GoogleMapsWindow).google?.maps?.places;
}

export function clearGoogleMapsListeners(instance: unknown) {
  const maps = (window as GoogleMapsWindow).google?.maps;
  maps?.event?.clearInstanceListeners?.(instance);
  maps?.places?.event?.clearInstanceListeners?.(instance);
}
