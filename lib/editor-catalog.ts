import assets from "../data/assets.json" with { type: "json" };
import type { Asset } from "./scene.ts";

// Element categories, labels and icons used by the editor's pickers.
const aliases: Record<string, string> = {
  background: "backgrounds",
  tree: "trees",
  mountain: "mountains",
  building: "buildings",
  animal: "animals",
  character: "people",
  decoration: "decorations",
  effect: "effects",
  plant: "plants",
  structure: "structures",
  flower: "flowers",
  "small-tree": "small-trees",
  "garden-equipment": "garden-equipment",
  "village-prop": "village-props",
  gras: "grass",
};
export const CAT_ORDER = [
  "mountains",
  "trees",
  "small-trees",
  "flowers",
  "grass",
  "plants",
  "bushes",
  "rocks",
  "buildings",
  "structures",
  "village-props",
  "garden-equipment",
  "decorations",
  "animals",
  "people",
  "vehicles",
  "water",
  "terrain",
  "effects",
  "sky",
];
export const catOf = (asset: Asset) => aliases[asset.type] || asset.type;
export const cats = CAT_ORDER.filter((category) =>
  assets.some((asset) => catOf(asset) === category),
);
export const pretty = (value: string) =>
  value
    .replace(/\.svg$/i, "")
    .replace(/[_]+/g, "-")
    .replace(/[-_]+\d+$/g, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
export const icon = (category: string) =>
  (
    ({
      mountains: "△",
      trees: "🌳",
      "small-trees": "🌱",
      flowers: "🌸",
      grass: "🌿",
      plants: "🍃",
      rocks: "◆",
      buildings: "⌂",
      structures: "▥",
      "village-props": "🪵",
      "garden-equipment": "🛠",
      decorations: "✦",
      animals: "🐄",
      people: "●",
      vehicles: "🚲",
      water: "≈",
      terrain: "◒",
      effects: "✧",
      sky: "☀",
    }) as Record<string, string>
  )[category] || "◇";
export const pick = <T>(values: T[]) =>
  values[Math.floor(Math.random() * values.length)];
