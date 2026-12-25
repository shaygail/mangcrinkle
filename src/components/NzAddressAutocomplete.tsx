"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  clearGoogleMapsListeners,
  deliveryAddressFromComponents,
  getGooglePlaces,
  isGoogleMapsConfigured,
  loadGoogleMapsPlaces,
} from "@/lib/google-maps";
import type { DeliveryAddress } from "@/types";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onAddressSelected: (address: DeliveryAddress) => void;
  className?: string;
  required?: boolean;
};

export default function NzAddressAutocomplete({
  value,
  onChange,
  onAddressSelected,
  className = "",
  required = false,
}: Props) {
  const reactId = useId();
  const inputId = `checkout-line1-${reactId.replace(/:/g, "")}`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onSelectedRef = useRef(onAddressSelected);
  const [hint, setHint] = useState(
    isGoogleMapsConfigured()
      ? "Start typing — NZ address suggestions will appear."
      : "New Zealand only."
  );

  useEffect(() => {
    onSelectedRef.current = onAddressSelected;
  }, [onAddressSelected]);

  useEffect(() => {
    if (!isGoogleMapsConfigured()) return;
    const input = inputRef.current;
    if (!input) return;

    let cancelled = false;
    let autocomplete: ReturnType<
      NonNullable<ReturnType<typeof getGooglePlaces>>["Autocomplete"]
    > | null = null;

    void loadGoogleMapsPlaces()
      .then(() => {
        if (cancelled || !inputRef.current) return;
        const places = getGooglePlaces();
        if (!places?.Autocomplete) {
          setHint("Address search could not start. You can still type the address.");
          return;
        }

        autocomplete = new places.Autocomplete(inputRef.current, {
          componentRestrictions: { country: "nz" },
          fields: ["address_components", "formatted_address", "name"],
          types: ["address"],
        });

        autocomplete.addListener("place_changed", () => {
          const place = autocomplete?.getPlace();
          const parsed = deliveryAddressFromComponents(
            place?.address_components,
            place?.name || inputRef.current?.value || ""
          );
          if (!parsed.line1) return;
          onSelectedRef.current(parsed);
        });

        setHint("Start typing — NZ address suggestions will appear.");
      })
      .catch(() => {
        if (!cancelled) {
          setHint("Address search unavailable. You can still type the address.");
        }
      });

    return () => {
      cancelled = true;
      if (autocomplete) clearGoogleMapsListeners(autocomplete);
    };
  }, []);

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-[12px] font-extrabold uppercase tracking-wide text-mang-brown-mid"
      >
        Street address *
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        required={required}
        autoComplete="street-address"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start typing your address"
        className={className}
      />
      <p className="mt-1.5 text-xs text-mang-brown-mid">{hint}</p>
    </div>
  );
}
