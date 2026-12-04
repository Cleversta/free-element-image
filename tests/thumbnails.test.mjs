import test from "node:test";
import assert from "node:assert/strict";
import { access, stat } from "node:fs/promises";
import { backgrounds } from "../lib/backgrounds.ts";
import thumbnails from "../data/picker-thumbnails.json" with { type: "json" };

test("every picker background and large object has a small picker thumbnail", async () => {
  const missing = backgrounds
    .filter((bg) => bg.src?.endsWith(".svg") && !thumbnails[bg.src])
    .map((bg) => bg.src);
  assert.deepEqual(
    missing,
    [],
    "Run scripts/create-thumbnails.mjs to add thumbnails for new artwork.",
  );
  for (const thumb of Object.values(thumbnails)) {
    await access(`public${thumb}`);
    assert.ok((await stat(`public${thumb}`)).size < 40 * 1024, thumb);
  }
});
