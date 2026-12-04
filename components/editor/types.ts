/** Editor tool panels shown in the left-hand column. */
export type Section =
  | "backgrounds"
  | "elements"
  | "decorations"
  | "others"
  | "text"
  | "uploads"
  | "shapes"
  | "effects"
  | "draw";

/** Which editor column is visible on narrow screens. */
export type MobilePanel = "none" | "tools" | "properties";
