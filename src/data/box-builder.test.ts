import assert from "node:assert/strict";
import test from "node:test";
import { getPackSize, isConfigurablePack } from "@/lib/cart";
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

test("an admin quantity replaces the number in the name", () => {
  const pack = item("party-classic-24", "The little Salu-Salo Classic — 24 pcs", "party-pack");
  pack.packSize = 18;
  assert.equal(getPackSize(pack), 18);
});

test("named boxes hold 3, 6, or 12 even when the saved size is 1", () => {
  const expected = [
    ["Just a Tikim — 3 Pack", 3],
    ["Crunch Curious — 3 Pack", 3],
    ["Craving Satisfied — 6 Pack", 6],
    ["Crunch Addict — 6 Pack", 6],
    ["For the Whole Barangay — 12 Pack", 12],
    ["Crunch for the Barangay — 12 Pack", 12],
    ["The little Salu-Salo Classic — 24 pcs", 24],
    ["The little Salu-Salo Mini — 24 pcs", 24],
  ] as const;
  for (const [name, size] of expected) {
    const pack = item(name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, "crinkle-pack");
    pack.packSize = 1;
    pack.mixedFlavours = false;
    assert.equal(getPackSize(pack), size, name);
    assert.equal(isConfigurablePack(pack), true, name);
  }
});

test("crunch boxes of every size leave out the OG favourites", () => {
  const menu = liveMenu();
  for (const name of [
    "Crunch Curious — 3 Pack",
    "Crunch Addict — 6 Pack",
    "Crunch for the Barangay — 12 Pack",
  ]) {
    const groups = getBoxBuilderGroups(menu, {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      categorySlug: "crinkle-classic",
    });
    assert.deepEqual(
      groups.map((group) => group.id),
      ["crunch"],
      name
    );
    const offered = groups.flatMap((group) => group.flavours.map((flavour) => flavour.id));
    assert.equal(offered.includes("chocolate"), false, name);
    assert.equal(offered.includes("ube-mine"), false, name);
    assert.equal(offered.includes("pandan"), false, name);
    assert.equal(offered.includes("butternut"), false, name);
  }
});

function liveMenu(): Product[] {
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
  return live;
}

test("OG favourites stay in the box when only one is flagged for the builder", () => {
  const live = liveMenu();
  live.forEach((product) => {
    product.showInBoxBuilder = product.id === "chocolate";
  });
  const classic = getBoxBuilderGroups(live, {
    id: "just-a-tikim-3-pack",
    name: "Just a Tikim — 3 Pack",
  }).find((group) => group.id === "classic");
  assert.deepEqual(
    classic?.flavours.map((flavour) => flavour.id),
    ["ube-mine", "pandan", "butternut", "chocolate"]
  );
});

test("an assorted 3-pack starts with only the OG favourites", () => {
  const groups = getBoxBuilderGroups(liveMenu(), {
    id: "just-a-tikim-3-pack",
    name: "Just a Tikim — 3 Pack",
  });
  assert.deepEqual(
    groups.map((group) => group.id),
    ["classic"]
  );
});

test("turning the 3-pack limit off opens every usual flavour", () => {
  const groups = getBoxBuilderGroups(liveMenu(), {
    id: "just-a-tikim-3-pack",
    name: "Just a Tikim — 3 Pack",
    boxFlavoursLimited: false,
  });
  assert.deepEqual(
    groups.map((group) => group.id),
    ["classic", "crunch"]
  );
});

test("a chosen list replaces the usual box flavours", () => {
  const live = liveMenu();
  const groups = getBoxBuilderGroups(live, {
    id: "pack-12",
    name: "Craver's 12-Pack Party Box",
    boxFlavourIds: ["chocolate", "ube-matcha", "lava-ube", "missing"],
  });
  assert.deepEqual(
    groups.flatMap((group) => group.flavours.map((flavour) => flavour.id)),
    ["chocolate", "ube-matcha"]
  );
});

test("live menu names land in the right box", () => {
  const live = liveMenu();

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
