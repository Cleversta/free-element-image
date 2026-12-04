import EditorIcon from "../EditorIcon";
import { photoAdjustments } from "@/lib/scene";
import type { Background, PhotoAdjustments, Scene } from "@/lib/scene";
import type { Section } from "./types";

/** Photo editor entry: upload prompt, quick actions, and color adjustments. */
export default function PhotoModePanel({
  photoMode,
  baseBg,
  adjustments,
  change,
  beginRange,
  backgroundPhotoInput,
  uploading,
  ready,
  selectSection,
}: {
  photoMode: boolean;
  baseBg: Background;
  adjustments: PhotoAdjustments;
  change: (apply: (scene: Scene) => Scene) => void;
  beginRange: () => void;
  backgroundPhotoInput: React.RefObject<HTMLInputElement | null>;
  uploading: boolean;
  ready: boolean;
  selectSection: (next: Section) => void;
}) {
  return (
    <>
      {photoMode && !baseBg.photo && (
        <section className="photoStart">
          <h2>Edit a photo</h2>
          <p>
            Choose a photo to start. Then crop it, adjust colors, and add text
            or scene elements.
          </p>
          <button
            className="primary"
            disabled={!ready || uploading}
            onClick={() => backgroundPhotoInput.current?.click()}
          >
            Choose a photo
          </button>
        </section>
      )}
      {photoMode && baseBg.photo && (
        <div className="photoQuickActions">
          <button
            className="editorIconButton"
            aria-label="Change photo"
            title="Change photo"
            disabled={uploading}
            onClick={() => backgroundPhotoInput.current?.click()}
          >
            <EditorIcon name="image" />
          </button>
          <button
            className="editorIconButton"
            aria-label="Add elements"
            title="Add elements"
            onClick={() => selectSection("elements")}
          >
            <EditorIcon name="elements" />
          </button>
          <button
            className="editorIconButton"
            aria-label="Add text"
            title="Add text"
            onClick={() => selectSection("text")}
          >
            <EditorIcon name="text" />
          </button>
        </div>
      )}
      {baseBg.photo && (
        <details className="photoControlPanel photoColorPanel">
          <summary>Adjust colors</summary>
          <fieldset className="photoCropControls photoAdjustments">
            <legend>Photo adjustments</legend>
            {(["brightness", "contrast", "saturation"] as const).map((key) => (
              <label key={key}>
                {key[0].toUpperCase() + key.slice(1)}
                <input
                  aria-label={`Photo ${key}`}
                  type="range"
                  min="0"
                  max="2"
                  step="0.01"
                  value={adjustments[key]}
                  onPointerDown={beginRange}
                  onChange={(event) =>
                    change((scene) => ({
                      ...scene,
                      baseBg: {
                        ...scene.baseBg,
                        adjustments: photoAdjustments({
                          ...scene.baseBg.adjustments,
                          [key]: Number(event.target.value),
                        }),
                      },
                    }))
                  }
                />
                <output>{Math.round(adjustments[key] * 100)}%</output>
              </label>
            ))}
            <button
              onClick={() =>
                change((scene) => ({
                  ...scene,
                  baseBg: {
                    ...scene.baseBg,
                    adjustments: photoAdjustments(),
                  },
                }))
              }
            >
              Reset photo adjustments
            </button>
          </fieldset>
        </details>
      )}
    </>
  );
}
