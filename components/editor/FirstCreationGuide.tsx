import { backgrounds } from "@/lib/backgrounds";
import { editableBackground } from "@/lib/editable-backgrounds";
import type { Background } from "@/lib/scene";
import type { Section } from "./types";

/** Three-step getting-started guide shown over the canvas for new visitors. */
export default function FirstCreationGuide({
  photoMode,
  welcomeDismissed,
  welcomeStep,
  onboardingScenes,
  chooseBackground,
  finishWelcome,
  saveToCreations,
  setDownloadDialogOpen,
  selectSection,
}: {
  photoMode: boolean;
  welcomeDismissed: boolean;
  welcomeStep: number;
  onboardingScenes: Background[];
  chooseBackground: (background: Background) => void;
  finishWelcome: () => void;
  saveToCreations: () => Promise<void>;
  setDownloadDialogOpen: (open: boolean) => void;
  selectSection: (next: Section) => void;
}) {
  return (
    <>
      {!photoMode && !welcomeDismissed && (
        <section
          className="firstCreationGuide"
          aria-label="Your first creation"
        >
          <button
            className="guideClose"
            aria-label="Close getting started guide"
            onClick={finishWelcome}
          >
            ×
          </button>
          <small>STEP {welcomeStep} OF 3</small>
          {welcomeStep === 1 ? (
            <>
              <h2>Choose a scene to begin</h2>
              <p>
                Start with a ready-made landscape. Its trees and houses will be
                editable.
              </p>
              <div className="guideSceneChoices">
                {onboardingScenes.map((background) => (
                  <button
                    key={background.src}
                    onClick={() => chooseBackground(background)}
                  >
                    <img
                      src={
                        backgrounds.find(
                          (entry) =>
                            editableBackground(entry)?.src === background.src,
                        )?.src
                      }
                      alt=""
                    />
                    <span>{background.name}</span>
                  </button>
                ))}
              </div>
              <button
                className="guideTextButton"
                onClick={() => selectSection("backgrounds")}
              >
                Browse all backgrounds
              </button>
            </>
          ) : welcomeStep === 2 ? (
            <>
              <h2>Make it yours</h2>
              <p>
                Add a tree, flower, or animal. Matching suggestions appear at
                the top of Elements.
              </p>
              <button
                className="guidePrimary"
                onClick={() => selectSection("elements")}
              >
                Choose an object
              </button>
              <button
                className="guideTextButton"
                onClick={() => selectSection("draw")}
              >
                Or draw something
              </button>
            </>
          ) : (
            <>
              <h2>Your scene is taking shape</h2>
              <p>
                Keep arranging, or save your work and download the finished
                picture.
              </p>
              <div className="guideFinishActions">
                <button
                  className="guidePrimary"
                  onClick={() => void saveToCreations()}
                >
                  Save creation
                </button>
                <button onClick={() => setDownloadDialogOpen(true)}>
                  Download image
                </button>
              </div>
              <button className="guideTextButton" onClick={finishWelcome}>
                Keep creating
              </button>
            </>
          )}
        </section>
      )}
    </>
  );
}
