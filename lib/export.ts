import { moodImage } from "./scene-mood.ts";
import {
  sceneDimensions,
  photoPlacement,
  itemDimensions,
  photoFilter,
} from "./scene.ts";
import type { Scene } from "./scene.ts";

async function loadImage(src: string): Promise<HTMLImageElement> {
  // Try to load with an <img> element with CORS enabled first.
  // If the resource doesn't permit cross-origin use, fallback to fetch and
  // convert to a blob URL (same-origin) so the canvas won't become tainted.
  const tryImg = () =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      const timeout = window.setTimeout(
        () => reject(new Error("An image took too long to load. Try again.")),
        15000,
      );
      image.onload = () => {
        clearTimeout(timeout);
        resolve(image);
      };
      image.onerror = () => {
        clearTimeout(timeout);
        reject(new Error("Image load failed"));
      };
      image.src = src;
    });

  try {
    return await tryImg();
  } catch {
    // Fallback: fetch the resource and build an object URL so the image is
    // treated as same-origin (avoids tainting the canvas). This works for
    // any asset that the server will serve to the client (public assets).
    try {
      const resp = await fetch(src);
      if (!resp.ok) throw new Error("Fetch failed");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      try {
        const img = await tryImgWithSrc(url);
        URL.revokeObjectURL(url);
        return img;
      } catch (err) {
        URL.revokeObjectURL(url);
        throw err;
      }
    } catch {
      throw new Error(
        "An image could not be loaded. Your scene has not been exported.",
      );
    }
  }
}

function tryImgWithSrc(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const timeout = window.setTimeout(
      () => reject(new Error("An image took too long to load. Try again.")),
      15000,
    );
    image.onload = () => {
      clearTimeout(timeout);
      resolve(image);
    };
    image.onerror = () => {
      clearTimeout(timeout);
      reject(new Error("Image load failed"));
    };
    image.src = src;
  });
}

/** Safari refuses canvases above about 16.7 million pixels. */
export const MAX_EXPORT_PIXELS = 16_777_216;
export const EXPORT_SCALES = [1, 2, 3] as const;
export type ExportScale = (typeof EXPORT_SCALES)[number];

/** Largest export scale whose canvas stays within every browser's limit. */
export function maxExportScale(width: number, height: number): ExportScale {
  return (
    [...EXPORT_SCALES]
      .reverse()
      .find((scale) => width * scale * height * scale <= MAX_EXPORT_PIXELS) ?? 1
  );
}

export async function renderScene(
  scene: Scene,
  format: "image/png" | "image/jpeg" | "image/webp" = "image/png",
  quality = 0.92,
  {
    scale = 1,
    transparent = false,
  }: {
    /** Pixel multiplier; drawing stays in scene coordinates. */
    scale?: number;
    /** Leave out the background (ignored for JPEG, which has no alpha). */
    transparent?: boolean;
  } = {},
): Promise<Blob> {
  const { width: WIDTH, height: HEIGHT } = sceneDimensions(scene);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(WIDTH * scale);
  canvas.height = Math.round(HEIGHT * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("PNG export is unavailable in this browser.");
  ctx.scale(scale, scale);
  const drawBackground = !transparent || format === "image/jpeg";
  if (drawBackground) {
    ctx.fillStyle = scene.baseBg.sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = scene.baseBg.ground;
    ctx.fillRect(0, HEIGHT * 0.45, WIDTH, HEIGHT * 0.55);
  }
  if (drawBackground && scene.baseBg.src) {
    const background = await loadImage(scene.baseBg.src);
    ctx.save();
    if (scene.baseBg.photo) ctx.filter = photoFilter(scene.baseBg.adjustments);
    if (scene.baseBg.photo || (scene.size && scene.size !== "landscape")) {
      const rect = photoPlacement(
        background.naturalWidth,
        background.naturalHeight,
        WIDTH,
        HEIGHT,
        scene.baseBg.crop,
      );
      ctx.translate(rect.x + rect.width / 2, rect.y + rect.height / 2);
      ctx.rotate((rect.rotation * Math.PI) / 180);
      ctx.scale(rect.flipX ? -1 : 1, rect.flipY ? -1 : 1);
      ctx.drawImage(
        background,
        -rect.width / 2,
        -rect.height / 2,
        rect.width,
        rect.height,
      );
    } else ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }
  for (const item of [...scene.items].sort((a, b) => a.z - b.z)) {
    if (item.hidden) continue;
    const image = await loadImage(item.asset.src);
    const { width, height } = itemDimensions(item);
    const fit = Math.min(
      width / image.naturalWidth,
      height / image.naturalHeight,
    );
    const drawWidth = image.naturalWidth * fit;
    const drawHeight = image.naturalHeight * fit;
    ctx.save();
    ctx.translate(
      (item.x / 100) * WIDTH + width / 2,
      (item.y / 100) * HEIGHT + height / 2,
    );
    ctx.rotate((item.rotation * Math.PI) / 180);
    ctx.scale(item.flipX ? -1 : 1, item.flipY ? -1 : 1);
    ctx.globalAlpha = item.opacity;
    ctx.filter = `hue-rotate(${item.hue}deg)`;
    ctx.drawImage(
      image,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight,
    );
    ctx.restore();
  }
  // A mood tints the whole canvas, which would fill a transparent export.
  if (drawBackground && scene.mood && scene.mood !== "Original")
    ctx.drawImage(
      await loadImage(moodImage(scene.mood, WIDTH, HEIGHT)),
      0,
      0,
      WIDTH,
      HEIGHT,
    );
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Unable to create the image blob.")),
      format,
      format === "image/png" ? undefined : quality,
    ),
  );
}
