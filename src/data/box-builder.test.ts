import assert from "node:assert/strict";
import test from "node:test";
import {
  boxBuilderLines,
  fallbackProducts,
  getBoxBuilderGroups,
} from "./products";
import type { Product } from "@/types";

function names(line: "classic" | "crunch", packName = "Mang's 6-Pack Assorted") {
  const groups = getBoxBuilderGroups(fallbackProducts, {
    id: "pack-6",
    name: packName,
  });
  return groups.find((group) => group.id === line)?.flavours.map((flavour) => flavour.id) ?? [];
}

test("assorted boxes offer classic and crunch, and leave lava out", () => {
  assert.deepEqual(names("classic"), [
    "ube",
    "coconut-pandan",
    "chocolate-butternut",
    "classic-chocolate",
  ]);
  assert.deepEqual(names("crunch"), [
    "ube-matcha",
    "chocolate-pistachio",
    "red-velvet",
    "chocolate-mint",
  ]);
  const offered = getBoxBuilderGroups(fallbackProducts, {
    id: "pack-6",
    name: "Mang's 6-Pack Assorted",
  }).flatMap((group) => group.flavours);
  assert.equal(offered.some((flavour) => flavour.category === "lava"), false);
});

test("a crunch box only lists crunch flavours", () => {
  assert.deepEqual(boxBuilderLines({ id: "crunch-6", name: "Crunch Addict — 6 Pack" }), [
    "crunch",
  ]);
  assert.equal(names("classic", "Crunch Addict — 6 Pack").length, 0);
  assert.equal(names("crunch", "Crunch Addict — 6 Pack").length, 4);
});

test("live menu names land in the right box", () => {
  const live: Product[] = [
    item("ube-mine", "UBE Mine — Classic UBE Crinkle"),
    item("pandan", "Buko Bliss — Pandan Crinkle"),
    item("butternut", "Butter Believe It — Choco Butternut"),
    item("chocolate", "The OG — Classic Chocolate"),
    item("ube-matcha", "Matcha Made in Heaven — Ube Matcha Crunch"),
    item("pistachio", "Going Nuts — Pistachio Crunch"),
    item("velvet", "Red-y or Not — Red Velvet Crunch"),
    item("mint", "Mint To Be — Mint Choco Crunch"),
    item("lava-ube", "Ube In Love — Ube Lava", "lava"),
    item("lava-choco", "Chocolate Comfort — Champorado Lava", "lava"),
  ];
  live.forEach((product) => {
    product.showInBoxBuilder = true;
  });

  const groups = getBoxBuilderGroups(live, {
    id: "pack-6",
    name: "Craving Satisfied — 6 Pack",
  });
  assert.deepEqual(
    groups.find((group) => group.id === "classic")?.flavours.map((flavour) => flavour.id),
    ["ube-mine", "pandan", "butternut", "chocolate"]
  );
  assert.deepEqual(
    groups.find((group) => group.id === "crunch")?.flavours.map((flavour) => flavour.id),
    ["ube-matcha", "pistachio", "velvet", "mint"]
  );
});

function item(
  id: string,
  name: string,
  category: Product["category"] = "crinkle-standard"
): Product {
  return {
    id,
    name,
    description: "",
    price: 4,
    image: "",
    category,
  };
}
