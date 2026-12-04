import { BLOB_COLORS, BLOB_NAMES } from "@/lib/blob-shapes";
import { EFFECT_NAMES, SHAPE_NAMES, shapeAsset } from "@/lib/scene";
import type { Asset } from "@/lib/scene";
import type { Section } from "./types";

/** Shapes and decorative effects panel. */
export default function ShapeTools({
  section,
  ready,
  addAsset,
}: {
  section: Section;
  ready: boolean;
  addAsset: (asset: Asset) => void;
}) {
  return (
    <section
      className="creationPanel"
      aria-label={section === "effects" ? "Effect tools" : "Shape tools"}
    >
      <div className="panelTitle">
        <b>{section === "effects" ? "Effects" : "Shapes"}</b>
      </div>
      <p>
        Add shapes, blobs, sparkles, glows, and decorative effects. Customize
        their colors and opacity in either editor.
      </p>
      {(section === "effects"
        ? [{ title: "Decorative effects", kinds: [...EFFECT_NAMES] }]
        : [
            {
              title: "Blobs",
              kinds: SHAPE_NAMES.filter(
                (kind) =>
                  kind === "Blob" ||
                  kind === "Organic blob" ||
                  BLOB_NAMES.includes(kind as (typeof BLOB_NAMES)[number]),
              ),
            },
            {
              title: "Basic shapes",
              kinds: SHAPE_NAMES.filter(
                (kind) =>
                  kind !== "Drawing" &&
                  !EFFECT_NAMES.includes(
                    kind as (typeof EFFECT_NAMES)[number],
                  ) &&
                  kind !== "Blob" &&
                  kind !== "Organic blob" &&
                  !BLOB_NAMES.includes(kind as (typeof BLOB_NAMES)[number]),
              ),
            },
          ]
      ).map((group) => (
        <div key={group.title} className="shapeCollection">
          <h3>
            {group.title} <small>{group.kinds.length}</small>
          </h3>
          <div className="shapeGrid">
            {group.kinds.map((kind, index) => {
              const asset = shapeAsset({
                kind,
                fill:
                  group.title === "Blobs"
                    ? BLOB_COLORS[index % BLOB_COLORS.length]
                    : kind === "Soft glow"
                      ? "#ffc76b"
                      : kind === "Gradient orb"
                        ? "#a98ae8"
                        : "#438568",
                stroke: "#183c2c",
                strokeWidth: kind === "Line" ? 6 : 0,
              });
              return (
                <button
                  key={kind}
                  disabled={!ready}
                  aria-label={`Add ${kind.toLowerCase()}`}
                  onClick={() => addAsset(asset)}
                >
                  <img src={asset.src} alt="" />
                  <span>{kind}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p className="creationHint">
        Drag to move. Use the corners to resize, and Element Properties to
        style.
      </p>
    </section>
  );
}
