import EditorIcon from "../EditorIcon";
import {
  photoAdjustments,
  photoCrop,
  type Background,
  type PhotoCrop,
  type Scene,
} from "@/lib/scene";

/** Photo background crop toggle, reset, and crop/rotate options shown above the canvas. */
export default function PhotoCropControls({
  baseBg,
  crop,
  editingPhoto,
  setEditingPhoto,
  setActive,
  change,
  beginRange,
}: {
  baseBg: Background;
  crop: PhotoCrop;
  editingPhoto: boolean;
  setEditingPhoto: (value: boolean) => void;
  setActive: (uid: string | null) => void;
  change: (apply: (scene: Scene) => Scene) => void;
  beginRange: () => void;
}) {
  return (
    <>
      {baseBg.photo && (
        <div className="photoCompactControls">
          <button
            type="button"
            className={`photoCropToggle${editingPhoto ? " isActive" : ""}`}
            aria-label={editingPhoto ? "Done cropping" : "Crop on photo"}
            title={editingPhoto ? "Done cropping" : "Crop on photo"}
            aria-pressed={editingPhoto}
            onClick={() => {
              setEditingPhoto(!editingPhoto);
              setActive(null);
            }}
          >
            <EditorIcon name={editingPhoto ? "done" : "crop"} />
            <span>{editingPhoto ? "Done cropping" : "Crop photo"}</span>
          </button>
          <button
            type="button"
            title="Cancel photo edits and restore this photo’s original framing and colors"
            onClick={() => {
              change((scene) => ({
                ...scene,
                baseBg: {
                  ...scene.baseBg,
                  crop: photoCrop(),
                  adjustments: photoAdjustments(),
                },
              }));
              setEditingPhoto(false);
              setActive(null);
            }}
          >
            Cancel photo edits
          </button>
          <details className="photoControlPanel">
            <summary>Crop &amp; rotate options</summary>
            <fieldset className="photoCropControls">
              <legend>Photo crop</legend>
              <p>
                Zoom and move the photo inside the canvas. Your original framing
                stays available.
              </p>
              {(["zoom", "x", "y"] as const).map((key) => (
                <label key={key}>
                  {key === "zoom"
                    ? "Photo zoom"
                    : key === "x"
                      ? "Horizontal position"
                      : "Vertical position"}
                  <input
                    aria-label={
                      key === "zoom"
                        ? "Photo zoom"
                        : key === "x"
                          ? "Horizontal position"
                          : "Vertical position"
                    }
                    type="range"
                    min={key === "zoom" ? 1 : 0}
                    max={key === "zoom" ? 3 : 100}
                    step={key === "zoom" ? 0.01 : 1}
                    value={crop[key]}
                    onPointerDown={beginRange}
                    onChange={(e) =>
                      change((scene) => ({
                        ...scene,
                        baseBg: {
                          ...scene.baseBg,
                          crop: {
                            ...photoCrop(scene.baseBg.crop),
                            [key]: Number(e.target.value),
                          },
                        },
                      }))
                    }
                  />
                  <output>
                    {Math.round(key === "zoom" ? crop[key] * 100 : crop[key])}%
                  </output>
                </label>
              ))}
              <div className="photoTransformActions">
                <button
                  className="editorIconButton"
                  aria-label="Rotate left 90°"
                  title="Rotate left 90°"
                  onClick={() =>
                    change((scene) => ({
                      ...scene,
                      baseBg: {
                        ...scene.baseBg,
                        crop: {
                          ...photoCrop(scene.baseBg.crop),
                          rotation: (crop.rotation + 270) % 360,
                        },
                      },
                    }))
                  }
                >
                  <EditorIcon name="left" />
                </button>
                <button
                  className="editorIconButton"
                  aria-label="Rotate right 90°"
                  title="Rotate right 90°"
                  onClick={() =>
                    change((scene) => ({
                      ...scene,
                      baseBg: {
                        ...scene.baseBg,
                        crop: {
                          ...photoCrop(scene.baseBg.crop),
                          rotation: (crop.rotation + 90) % 360,
                        },
                      },
                    }))
                  }
                >
                  <EditorIcon name="right" />
                </button>
                <button
                  className="editorIconButton"
                  aria-label="Flip horizontally"
                  title="Flip horizontally"
                  aria-pressed={crop.flipX}
                  onClick={() =>
                    change((scene) => ({
                      ...scene,
                      baseBg: {
                        ...scene.baseBg,
                        crop: {
                          ...photoCrop(scene.baseBg.crop),
                          flipX: !crop.flipX,
                        },
                      },
                    }))
                  }
                >
                  <EditorIcon name="flipX" />
                </button>
                <button
                  className="editorIconButton"
                  aria-label="Flip vertically"
                  title="Flip vertically"
                  aria-pressed={crop.flipY}
                  onClick={() =>
                    change((scene) => ({
                      ...scene,
                      baseBg: {
                        ...scene.baseBg,
                        crop: {
                          ...photoCrop(scene.baseBg.crop),
                          flipY: !crop.flipY,
                        },
                      },
                    }))
                  }
                >
                  <EditorIcon name="flipY" />
                </button>
              </div>
              <button
                onClick={() =>
                  change((scene) => ({
                    ...scene,
                    baseBg: { ...scene.baseBg, crop: photoCrop() },
                  }))
                }
              >
                Reset photo crop
              </button>
            </fieldset>
          </details>
        </div>
      )}
    </>
  );
}
