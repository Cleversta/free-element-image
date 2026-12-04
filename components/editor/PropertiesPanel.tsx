"use client";

import { duplicateSelection, groupSelection } from "@/lib/groups";
import { catOf, pretty } from "@/lib/editor-catalog";
import Prop from "./Prop";
import {
  clamp,
  itemDimensions,
  moveLayer,
  shapeAsset,
  textAsset,
  TEXT_FONTS,
  type Item,
  type Scene,
  type TextFont,
} from "@/lib/scene";

export type MobilePanel = "none" | "tools" | "properties";

/** Right-hand editor panel: layers list and the selected element's properties. */
export default function PropertiesPanel({
  active,
  setActive,
  beginRange,
  change,
  current,
  draggedLayer,
  duplicate,
  layer,
  mobilePanel,
  opacityInput,
  setOpacityInput,
  remove,
  rotationInput,
  setRotationInput,
  selectedIds,
  setSelectedIds,
  setNumericValue,
  sizeInput,
  setSizeInput,
  update,
  items,
}: {
  active: string | null;
  setActive: (uid: string | null) => void;
  beginRange: () => void;
  change: (apply: (scene: Scene) => Scene) => void;
  current: Item | null;
  draggedLayer: React.MutableRefObject<string | null>;
  duplicate: (item: Item) => void;
  layer: (item: Item, mode: "up" | "down" | "front" | "back") => void;
  mobilePanel: MobilePanel;
  opacityInput: string;
  setOpacityInput: (value: string) => void;
  remove: (uid: string) => void;
  rotationInput: string;
  setRotationInput: (value: string) => void;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setNumericValue: (
    uid: string,
    key: "scale" | "rotation" | "opacity" | "hue",
    rawValue: number,
    min: number,
    max: number,
  ) => void;
  sizeInput: string;
  setSizeInput: (value: string) => void;
  update: (uid: string, patch: Partial<Item>) => void;
  items: Item[];
}) {
  return (
    <aside className={`vRight mobilePanel-${mobilePanel}`}>
      <section className="layersPanel" aria-label="Layers">
        <div className="layersHeading">
          <h3>Layers</h3>
          <span>{items.length}</span>
        </div>
        <p className="layersHint">
          Front layers appear first. Drag to reorder, or use the arrows.
        </p>
        {!items.length && (
          <p className="layersHint">Add an object, shape, or text to start.</p>
        )}
        {current?.groupId && (
          <button
            className="creationSecondary"
            onClick={() =>
              change((scene) => groupSelection(scene, [current.uid]))
            }
          >
            Ungroup objects
          </button>
        )}
        {selectedIds.length > 0 && (
          <div className="selectionTools">
            <p>
              {items.filter((item) => selectedIds.includes(item.uid)).length}{" "}
              selected · Drag a selected object to move them together.
            </p>
            <button
              disabled={selectedIds.length < 2}
              onClick={() =>
                change((scene) =>
                  groupSelection(scene, selectedIds, crypto.randomUUID()),
                )
              }
            >
              Group selected
            </button>
            <button
              onClick={() =>
                change((scene) => groupSelection(scene, selectedIds))
              }
            >
              Ungroup selected
            </button>
            <button onClick={() => setSelectedIds([])}>Clear selection</button>
            <button
              onClick={() =>
                change((scene) =>
                  duplicateSelection(scene, selectedIds, () =>
                    crypto.randomUUID(),
                  ),
                )
              }
            >
              Duplicate selected
            </button>
            <button
              onClick={() =>
                change((scene) => ({
                  ...scene,
                  items: scene.items.filter(
                    (item) => !selectedIds.includes(item.uid) || item.locked,
                  ),
                }))
              }
            >
              Delete selected
            </button>
            {["Front", "Back"].map((direction) => (
              <button
                key={direction}
                onClick={() =>
                  change((scene) => {
                    const sorted = [...scene.items].sort((a, b) => a.z - b.z);
                    const chosen = sorted.filter(
                      (item) => selectedIds.includes(item.uid) && !item.locked,
                    );
                    const rest = sorted.filter(
                      (item) => !chosen.includes(item),
                    );
                    return {
                      ...scene,
                      items: (direction === "Front"
                        ? [...rest, ...chosen]
                        : [...chosen, ...rest]
                      ).map((item, index) => ({ ...item, z: index + 1 })),
                    };
                  })
                }
              >
                Send selected to {direction.toLowerCase()}
              </button>
            ))}
          </div>
        )}
        <ol className="layerList">
          {[...items]
            .sort((a, b) => b.z - a.z)
            .map((item, index) => {
              const name = pretty(item.asset.variant || item.asset.id);
              return (
                <li
                  key={item.uid}
                  className={`layerRow ${active === item.uid ? "active" : ""} ${item.hidden ? "isHidden" : ""}`}
                  draggable={!item.locked}
                  onDragStart={(event) => {
                    draggedLayer.current = item.uid;
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", item.uid);
                  }}
                  onDragEnd={() => {
                    draggedLayer.current = null;
                  }}
                  onDragOver={(event) => {
                    if (draggedLayer.current) {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    }
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    const uid = draggedLayer.current;
                    draggedLayer.current = null;
                    if (uid) change((scene) => moveLayer(scene, uid, item.uid));
                  }}
                >
                  <input
                    type="checkbox"
                    aria-label={`Include ${name} in selection`}
                    checked={selectedIds.includes(item.uid)}
                    onChange={(event) =>
                      setSelectedIds((ids) =>
                        event.target.checked
                          ? [...ids, item.uid]
                          : ids.filter((id) => id !== item.uid),
                      )
                    }
                  />
                  <button
                    className="layerSelect"
                    aria-label={`Select ${name} layer`}
                    aria-pressed={active === item.uid}
                    onClick={() => setActive(item.uid)}
                  >
                    <img src={item.asset.src} alt="" draggable={false} />
                    <span>
                      {name}
                      {item.groupId ? " · Group" : ""}
                    </span>
                  </button>
                  <div className="layerActions">
                    <button
                      aria-label={`${item.hidden ? "Show" : "Hide"} ${name} layer`}
                      title={item.hidden ? "Show layer" : "Hide layer"}
                      disabled={item.locked}
                      onClick={() => update(item.uid, { hidden: !item.hidden })}
                    >
                      {item.hidden ? "Show" : "Hide"}
                    </button>
                    <button
                      aria-label={`${item.locked ? "Unlock" : "Lock"} ${name} layer`}
                      onClick={() => update(item.uid, { locked: !item.locked })}
                    >
                      {item.locked ? "Unlock" : "Lock"}
                    </button>
                    <button
                      aria-label={`Move ${name} layer forward`}
                      disabled={item.locked || index === 0}
                      onClick={() => layer(item, "up")}
                    >
                      ↑
                    </button>
                    <button
                      aria-label={`Move ${name} layer backward`}
                      disabled={item.locked || index === items.length - 1}
                      onClick={() => layer(item, "down")}
                    >
                      ↓
                    </button>
                  </div>
                </li>
              );
            })}
        </ol>
      </section>
      <h3>Element Properties</h3>
      {!current ? (
        <div className="noSelection">
          Select an element on the scene to edit it.
        </div>
      ) : (
        <>
          <div className="selectedCard">
            <img src={current.asset.src} alt="" />
            <div>
              <b>{pretty(current.asset.variant || current.asset.id)}</b>
              <small>{pretty(catOf(current.asset))}</small>
            </div>
            <button
              disabled={current.locked}
              aria-label="Delete selected element"
              onClick={() => remove(current.uid)}
            >
              ♙
            </button>
          </div>
          <button className="propertyLock" onClick={() => duplicate(current)}>
            Duplicate element
          </button>
          <button
            className="propertyLock"
            onClick={() => update(current.uid, { locked: !current.locked })}
          >
            {current.locked ? "Unlock element" : "Lock element"}
          </button>
          {current.locked && (
            <p className="lockHint">
              Unlock this element to edit or delete it.
            </p>
          )}
          <fieldset className="propertyFields" disabled={current.locked}>
            <legend className="srOnly">Element adjustments</legend>
            {current.asset.shape && (
              <div className="textControls">
                <div className="shapeDimensions">
                  {(["width", "height"] as const).map((axis) => (
                    <label key={axis}>
                      {axis === "width" ? "Width" : "Height"} (px)
                      <input
                        key={`${current.uid}-${itemDimensions(current)[axis]}`}
                        aria-label={`Shape ${axis}`}
                        type="number"
                        min={Math.ceil(32 * current.scale)}
                        max={Math.floor(1200 * current.scale)}
                        step="1"
                        defaultValue={Math.round(itemDimensions(current)[axis])}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") event.currentTarget.blur();
                        }}
                        onBlur={(event) => {
                          const value = Number(event.target.value);
                          if (
                            !event.target.value.trim() ||
                            !Number.isFinite(value)
                          ) {
                            event.target.value = String(
                              Math.round(itemDimensions(current)[axis]),
                            );
                            return;
                          }
                          const dimension = clamp(
                            value / current.scale,
                            32,
                            1200,
                          );
                          event.target.value = String(
                            Math.round(dimension * current.scale),
                          );
                          update(current.uid, {
                            asset: shapeAsset({
                              ...current.asset.shape!,
                              [axis]: dimension,
                            }),
                          });
                        }}
                      />
                    </label>
                  ))}
                </div>
                {current.asset.shape.kind !== "Line" && (
                  <>
                    <label>
                      Fill color
                      <input
                        aria-label="Shape fill"
                        type="color"
                        value={
                          current.asset.shape.fill === "transparent"
                            ? "#438568"
                            : current.asset.shape.fill
                        }
                        onChange={(e) =>
                          update(current.uid, {
                            asset: shapeAsset({
                              ...current.asset.shape!,
                              fill: e.target.value,
                            }),
                          })
                        }
                      />
                    </label>
                    <label className="shapeNoFill">
                      <input
                        type="checkbox"
                        checked={current.asset.shape.fill === "transparent"}
                        onChange={(e) =>
                          update(current.uid, {
                            asset: shapeAsset({
                              ...current.asset.shape!,
                              fill: e.target.checked
                                ? "transparent"
                                : "#438568",
                              strokeWidth: e.target.checked
                                ? Math.max(2, current.asset.shape!.strokeWidth)
                                : current.asset.shape!.strokeWidth,
                            }),
                          })
                        }
                      />{" "}
                      No fill
                    </label>
                  </>
                )}
                <label>
                  Outline color
                  <input
                    aria-label="Shape outline"
                    type="color"
                    value={current.asset.shape.stroke}
                    onChange={(e) =>
                      update(current.uid, {
                        asset: shapeAsset({
                          ...current.asset.shape!,
                          stroke: e.target.value,
                          strokeWidth: Math.max(
                            1,
                            current.asset.shape!.strokeWidth,
                          ),
                        }),
                      })
                    }
                  />
                </label>
                <Prop
                  label="Outline width"
                  value={`${current.asset.shape.strokeWidth} px`}
                >
                  <input
                    aria-label="Outline width"
                    type="range"
                    min={current.asset.shape.kind === "Line" ? 1 : 0}
                    max="20"
                    step="1"
                    value={current.asset.shape.strokeWidth}
                    onPointerDown={beginRange}
                    onChange={(e) =>
                      update(current.uid, {
                        asset: shapeAsset({
                          ...current.asset.shape!,
                          strokeWidth: +e.target.value,
                        }),
                      })
                    }
                  />
                </Prop>
              </div>
            )}
            {current.asset.text && (
              <div className="textControls">
                <label>
                  Font
                  <select
                    aria-label="Text font"
                    value={current.asset.text.font ?? "sans"}
                    onChange={(e) =>
                      update(current.uid, {
                        asset: textAsset({
                          ...current.asset.text!,
                          font: e.target.value as TextFont,
                        }),
                      })
                    }
                  >
                    {Object.entries(TEXT_FONTS).map(([key, font]) => (
                      <option
                        key={key}
                        value={key}
                        style={{ fontFamily: font.family }}
                      >
                        {font.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Text
                  <textarea
                    aria-label="Text content"
                    maxLength={240}
                    rows={4}
                    value={current.asset.text.content}
                    onChange={(e) =>
                      update(current.uid, {
                        asset: textAsset({
                          ...current.asset.text!,
                          content: e.target.value,
                        }),
                      })
                    }
                  />
                </label>
                <small>Up to 8 lines; long lines wrap at 20 characters.</small>
                <label>
                  Text color
                  <input
                    aria-label="Text color"
                    type="color"
                    value={current.asset.text.color}
                    onChange={(e) =>
                      update(current.uid, {
                        asset: textAsset({
                          ...current.asset.text!,
                          color: e.target.value,
                        }),
                      })
                    }
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={current.asset.text.bold}
                    onChange={(e) =>
                      update(current.uid, {
                        asset: textAsset({
                          ...current.asset.text!,
                          bold: e.target.checked,
                        }),
                      })
                    }
                  />{" "}
                  Bold text
                </label>
              </div>
            )}
            <Prop label="Size" value={`${Math.round(current.scale * 100)}%`}>
              <input
                type="range"
                onPointerDown={beginRange}
                aria-label="Size"
                min="15"
                max="400"
                step="1"
                value={Math.round(current.scale * 100)}
                onChange={(e) =>
                  update(current.uid, { scale: +e.target.value / 100 })
                }
              />
              <div className="numberRow">
                <label className="numberFieldWrap">
                  <span>Size</span>
                  <input
                    type="number"
                    min="15"
                    max="400"
                    step="1"
                    value={sizeInput}
                    onChange={(e) => setSizeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setNumericValue(
                          current.uid,
                          "scale",
                          Number(e.currentTarget.value) / 100,
                          0.15,
                          4,
                        );
                      }
                    }}
                    onBlur={(e) => {
                      const v = e.currentTarget.value.trim();
                      if (v === "") {
                        // restore previous value
                        setSizeInput(String(Math.round(current.scale * 100)));
                        return;
                      }
                      setNumericValue(
                        current.uid,
                        "scale",
                        Number(v) / 100,
                        0.15,
                        4,
                      );
                    }}
                  />
                </label>
                <span className="numberSuffix">%</span>
              </div>
              <div className="quick">
                {[50, 75, 100, 125, 150, 200].map((n) => (
                  <button
                    key={n}
                    onClick={() => update(current.uid, { scale: n / 100 })}
                  >
                    {n}%
                  </button>
                ))}
              </div>
            </Prop>
            <Prop label="Rotation" value={`${current.rotation}°`}>
              <input
                type="range"
                onPointerDown={beginRange}
                aria-label="Rotation"
                min="-180"
                max="180"
                step="1"
                value={current.rotation}
                onChange={(e) =>
                  update(current.uid, { rotation: +e.target.value })
                }
              />
              <div className="numberRow">
                <label className="numberFieldWrap">
                  <span>Rotation</span>
                  <input
                    type="number"
                    min="-180"
                    max="180"
                    step="1"
                    value={rotationInput}
                    onChange={(e) => setRotationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setNumericValue(
                          current.uid,
                          "rotation",
                          Number(e.currentTarget.value),
                          -180,
                          180,
                        );
                      }
                    }}
                    onBlur={(e) => {
                      const v = e.currentTarget.value.trim();
                      if (v === "") {
                        setRotationInput(String(Math.round(current.rotation)));
                        return;
                      }
                      setNumericValue(
                        current.uid,
                        "rotation",
                        Number(v),
                        -180,
                        180,
                      );
                    }}
                  />
                </label>
                <span className="numberSuffix">°</span>
              </div>
            </Prop>
            <Prop label="Flip">
              <div className="twoBtns">
                <button
                  className={current.flipX ? "on" : ""}
                  onClick={() => update(current.uid, { flipX: !current.flipX })}
                >
                  ↔ Horizontal
                </button>
                <button
                  className={current.flipY ? "on" : ""}
                  onClick={() => update(current.uid, { flipY: !current.flipY })}
                >
                  ↕ Vertical
                </button>
              </div>
            </Prop>
            <Prop label="Layer">
              <div className="layerGrid">
                <button onClick={() => layer(current, "up")}>
                  ▱ Bring Forward
                </button>
                <button onClick={() => layer(current, "down")}>
                  ▱ Send Backward
                </button>
                <button onClick={() => layer(current, "front")}>
                  ▣ Bring to Front
                </button>
                <button onClick={() => layer(current, "back")}>
                  ▣ Send to Back
                </button>
              </div>
            </Prop>
            <Prop
              label="Opacity"
              value={`${Math.round(current.opacity * 100)}%`}
            >
              <input
                type="range"
                onPointerDown={beginRange}
                aria-label="Opacity"
                min="10"
                max="100"
                value={Math.round(current.opacity * 100)}
                onChange={(e) =>
                  update(current.uid, { opacity: +e.target.value / 100 })
                }
              />
              <div className="numberRow">
                <label className="numberFieldWrap">
                  <span>Opacity</span>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    step="1"
                    value={opacityInput}
                    onChange={(e) => setOpacityInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setNumericValue(
                          current.uid,
                          "opacity",
                          Number(e.currentTarget.value) / 100,
                          0.1,
                          1,
                        );
                      }
                    }}
                    onBlur={(e) => {
                      const v = e.currentTarget.value.trim();
                      if (v === "") {
                        setOpacityInput(
                          String(Math.round(current.opacity * 100)),
                        );
                        return;
                      }
                      setNumericValue(
                        current.uid,
                        "opacity",
                        Number(v) / 100,
                        0.1,
                        1,
                      );
                    }}
                  />
                </label>
                <span className="numberSuffix">%</span>
              </div>
            </Prop>
            <Prop label="Color" value={`${current.hue || 0}°`}>
              <input
                type="range"
                onPointerDown={beginRange}
                aria-label="Color"
                min="0"
                max="360"
                step="1"
                value={current.hue || 0}
                onChange={(e) => update(current.uid, { hue: +e.target.value })}
              />
              <div className="quick">
                <button onClick={() => update(current.uid, { hue: 0 })}>
                  Original
                </button>
                <button onClick={() => update(current.uid, { hue: 45 })}>
                  Warm
                </button>
                <button onClick={() => update(current.uid, { hue: 120 })}>
                  Green
                </button>
                <button onClick={() => update(current.uid, { hue: 200 })}>
                  Blue
                </button>
                <button onClick={() => update(current.uid, { hue: 300 })}>
                  Pink
                </button>
              </div>
            </Prop>
          </fieldset>
        </>
      )}
    </aside>
  );
}
