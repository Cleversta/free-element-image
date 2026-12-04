import EditorIcon from "../EditorIcon";
import { clamp } from "@/lib/scene";
import type { Background, PhotoCrop, Scene } from "@/lib/scene";

/** On-canvas crop grid, resize handles, and zoom/rotate toolbar for a photo background. */
export default function PhotoCropOverlay({
  baseBg,
  crop,
  editingPhoto,
  setEditingPhoto,
  change,
  cropHandleDown,
  cropHandleMove,
  cropHandleFinish,
}: {
  baseBg: Background;
  crop: PhotoCrop;
  editingPhoto: boolean;
  setEditingPhoto: (value: boolean) => void;
  change: (apply: (scene: Scene) => Scene) => void;
  cropHandleDown: (event: React.PointerEvent<HTMLButtonElement>) => void;
  cropHandleMove: (event: React.PointerEvent<HTMLButtonElement>) => void;
  cropHandleFinish: (event: React.PointerEvent<HTMLButtonElement>) => void;
}) {
  return (
    <>
      {baseBg.photo && editingPhoto && (
        <div className="photoCanvasCrop" aria-label="Crop photo directly">
          <div className="photoCropGrid" />
          {[
            "top-left",
            "top",
            "top-right",
            "right",
            "bottom-right",
            "bottom",
            "bottom-left",
            "left",
          ].map((position) => (
            <button
              key={position}
              type="button"
              className={`photoCropHandle ${position}`}
              aria-label={`Adjust crop from ${position.replace("-", " ")}`}
              title="Drag to adjust crop"
              onPointerDown={cropHandleDown}
              onPointerMove={cropHandleMove}
              onPointerUp={cropHandleFinish}
              onPointerCancel={cropHandleFinish}
            >
              <EditorIcon name="crop" />
            </button>
          ))}
          <div
            className="photoCanvasToolbar"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span>
              Drag the photo to move it, or drag a corner/edge handle to crop
            </span>
            <button
              aria-label="Zoom photo out"
              onClick={() =>
                change((scene) => ({
                  ...scene,
                  baseBg: {
                    ...scene.baseBg,
                    crop: {
                      ...crop,
                      zoom: clamp(crop.zoom - 0.1, 1, 3),
                    },
                  },
                }))
              }
            >
              −
            </button>
            <button
              aria-label="Zoom photo in"
              onClick={() =>
                change((scene) => ({
                  ...scene,
                  baseBg: {
                    ...scene.baseBg,
                    crop: {
                      ...crop,
                      zoom: clamp(crop.zoom + 0.1, 1, 3),
                    },
                  },
                }))
              }
            >
              +
            </button>
            <button
              aria-label="Rotate photo right"
              onClick={() =>
                change((scene) => ({
                  ...scene,
                  baseBg: {
                    ...scene.baseBg,
                    crop: {
                      ...crop,
                      rotation: (crop.rotation + 90) % 360,
                    },
                  },
                }))
              }
            >
              ↻
            </button>
            <button onClick={() => setEditingPhoto(false)}>Done</button>
          </div>
        </div>
      )}
    </>
  );
}
