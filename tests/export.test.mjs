import test from "node:test";
import assert from "node:assert/strict";
import { MAX_EXPORT_PIXELS, maxExportScale } from "../lib/export.ts";
import { CANVAS_SIZES } from "../lib/scene.ts";

test("high-resolution exports stay within the browser canvas limit", () => {
  assert.equal(maxExportScale(1200, 800), 3);
  assert.equal(maxExportScale(1080, 1080), 3);
  // A 3x phone wallpaper would be 3240 x 5760, beyond Safari's limit.
  assert.equal(maxExportScale(1080, 1920), 2);
  for (const { width, height } of Object.values(CANVAS_SIZES)) {
    const scale = maxExportScale(width, height);
    assert.ok(width * scale * height * scale <= MAX_EXPORT_PIXELS);
  }
});
