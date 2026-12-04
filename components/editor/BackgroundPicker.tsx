import { backgrounds } from "@/lib/backgrounds";
import { sceneBackgroundKey } from "@/lib/editable-backgrounds";
import { SCENE_MOODS, type SceneMood } from "@/lib/scene-mood";
import { backgroundKey } from "@/lib/scene";
import { pickerThumbnail } from "@/lib/thumbnails";
import type { Background, EditorState, Scene } from "@/lib/scene";
import type { Section } from "./types";

/** Background panel: scene moods, photo upload, and the searchable background grid. */
export default function BackgroundPicker({
  state,
  baseBg,
  change,
  chooseBackground,
  filteredBackgrounds,
  backgroundCategory,
  setBackgroundCategory,
  backgroundSearch,
  setBackgroundSearch,
  backgroundPhotoInput,
  uploading,
  ready,
  selectSection,
}: {
  state: EditorState;
  baseBg: Background;
  change: (apply: (scene: Scene) => Scene) => void;
  chooseBackground: (background: Background) => void;
  filteredBackgrounds: Background[];
  backgroundCategory: string;
  setBackgroundCategory: (value: string) => void;
  backgroundSearch: string;
  setBackgroundSearch: (value: string) => void;
  backgroundPhotoInput: React.RefObject<HTMLInputElement | null>;
  uploading: boolean;
  ready: boolean;
  selectSection: (next: Section) => void;
}) {
  return (
    <>
      <div className="panelTitle">
        <b>Scene background</b>
        <small>
          {filteredBackgrounds.length} / {backgrounds.length} backgrounds
        </small>
      </div>
      <p className="backgroundIntro">
        Start simple with a sky, gradient, or open landscape. Add your own
        objects to build the image.
      </p>
      {!backgrounds.some(
        (bg) => sceneBackgroundKey(bg) === sceneBackgroundKey(baseBg),
      ) && (
        <p className="backgroundIntro">
          Your saved background is preserved. Choose a scene to replace it.
        </p>
      )}
      <button
        className="creationSecondary"
        disabled={!ready || uploading}
        onClick={() => backgroundPhotoInput.current?.click()}
      >
        {uploading ? "Opening image…" : "Use your photo as background"}
      </button>
      <button
        className="creationSecondary"
        onClick={() => selectSection("elements")}
      >
        Find elements for this scene
      </button>
      <label className="sceneMoodControl">
        Scene mood
        <select
          aria-label="Scene mood"
          value={state.present.mood ?? "Original"}
          onChange={(event) =>
            change((scene) => ({
              ...scene,
              mood: event.target.value as SceneMood,
            }))
          }
        >
          {SCENE_MOODS.map((mood) => (
            <option key={mood}>{mood}</option>
          ))}
        </select>
      </label>
      <div className="backgroundFilters">
        <label className="srOnly" htmlFor="background-search">
          Search backgrounds
        </label>
        <input
          id="background-search"
          type="search"
          placeholder="Search backgrounds…"
          value={backgroundSearch}
          onChange={(e) => setBackgroundSearch(e.target.value)}
        />
        <label className="srOnly" htmlFor="background-category">
          Background category
        </label>
        <select
          id="background-category"
          value={backgroundCategory}
          onChange={(e) => setBackgroundCategory(e.target.value)}
        >
          {[
            "All",
            "Skies",
            "Gradients",
            "Open landscapes",
            "Colors",
            "Full scenes",
          ].map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>
      {!filteredBackgrounds.length && (
        <p className="backgroundIntro">
          No backgrounds match. Try another search or category.
        </p>
      )}
      <div className="visualBgGrid">
        {filteredBackgrounds.map((bg) => (
          <button
            key={backgroundKey(bg)}
            title={bg.description || bg.name}
            aria-pressed={sceneBackgroundKey(baseBg) === sceneBackgroundKey(bg)}
            className={
              sceneBackgroundKey(baseBg) === sceneBackgroundKey(bg)
                ? "selected"
                : ""
            }
            onClick={() => chooseBackground(bg)}
          >
            <span
              style={{
                aspectRatio: "3 / 2",
                background: `linear-gradient(${bg.sky} 0 58%,${bg.ground} 58%)`,
              }}
            >
              {bg.src ? (
                <img src={pickerThumbnail(bg.src)} alt="" loading="lazy" />
              ) : (
                <i>⌁</i>
              )}
            </span>
            <small>{bg.name}</small>
          </button>
        ))}
      </div>
    </>
  );
}
