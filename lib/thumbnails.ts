import thumbnails from "../data/picker-thumbnails.json" with { type: "json" };

const map: Record<string, string> = thumbnails;

/** Small picker preview for an artwork URL, or the URL itself if none exists. */
export const pickerThumbnail = (src: string) => map[src] ?? src;
