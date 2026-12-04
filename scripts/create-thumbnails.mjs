// Renders small WebP previews for the editor's pickers so they do not download
// full-size SVGs (some are several megabytes). The canvas and exports still use
// the original SVGs. Run after adding or changing artwork:
//   node --conditions=react-server --experimental-strip-types scripts/create-thumbnails.mjs
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import sharp from "sharp";
import assets from "../data/assets.json" with { type: "json" };
import { backgrounds } from "../lib/backgrounds.ts";

const OUT = "public/assets/thumbs";
// Object SVGs below this size are already cheap enough to show directly.
const OBJECT_MIN_BYTES = 100 * 1024;

const thumbPath = (src) =>
  `/assets/thumbs/${src
    .replace(/^\/assets\//, "")
    .replace(/\.svg$/, "")
    .replaceAll("/", "__")}.webp`;

const jobs = new Map();
for (const bg of backgrounds)
  if (bg.src?.endsWith(".svg"))
    jobs.set(bg.src, { width: 240, height: 160, fit: "cover" });
for (const asset of assets) {
  if (asset.type === "background" || !asset.src.endsWith(".svg")) continue;
  if ((await stat(`public${asset.src}`)).size >= OBJECT_MIN_BYTES)
    jobs.set(asset.src, { width: 160, height: 160, fit: "contain" });
}

await mkdir(OUT, { recursive: true });
const map = {};
for (const [src, { width, height, fit }] of [...jobs].sort()) {
  const out = thumbPath(src);
  await sharp(await readFile(`public${src}`), { limitInputPixels: false })
    .resize(width, height, {
      fit,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .webp({ quality: 72, alphaQuality: 80 })
    .toFile(`public${out}`);
  map[src] = out;
}
await writeFile(
  "data/picker-thumbnails.json",
  JSON.stringify(map, null, 2) + "\n",
);
console.log(`Wrote ${Object.keys(map).length} thumbnails to ${OUT}`);
