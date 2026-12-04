import type { Section } from "./types";

/** Drawing panel: brush type, color, size and stamp spacing. */
export default function DrawTools({
  brushKind,
  setBrushKind,
  brushColor,
  setBrushColor,
  brushSize,
  setBrushSize,
  brushSpacing,
  setBrushSpacing,
  stampBrush,
  selectSection,
}: {
  brushKind: string;
  setBrushKind: (value: string) => void;
  brushColor: string;
  setBrushColor: (value: string) => void;
  brushSize: number;
  setBrushSize: (value: number) => void;
  brushSpacing: number;
  setBrushSpacing: (value: number) => void;
  stampBrush: boolean;
  selectSection: (next: Section) => void;
}) {
  return (
    <section className="creationPanel" aria-label="Drawing tools">
      <div className="panelTitle">
        <b>Draw</b>
      </div>
      <p>Draw directly on the canvas. Each stroke becomes an editable layer.</p>
      <label>
        Brush
        <select
          aria-label="Brush type"
          value={brushKind}
          onChange={(event) => setBrushKind(event.target.value)}
        >
          {["Pen", "Path", "Flowers", "Grass", "Clouds"].map((kind) => (
            <option key={kind}>{kind}</option>
          ))}
        </select>
      </label>
      <label>
        Brush color{" "}
        <input
          type="color"
          aria-label="Brush color"
          value={brushColor}
          onChange={(e) => setBrushColor(e.target.value)}
        />
      </label>
      <label>
        Brush size{" "}
        <input
          type="range"
          aria-label="Brush size"
          min="2"
          max="20"
          value={brushSize}
          onChange={(e) => setBrushSize(+e.target.value)}
        />
        <output>{brushSize} px</output>
      </label>
      {stampBrush && (
        <label>
          Spacing
          <input
            type="range"
            aria-label="Brush spacing"
            min="20"
            max="150"
            value={brushSpacing}
            onChange={(event) => setBrushSpacing(+event.target.value)}
          />
          <output>{brushSpacing} px</output>
        </label>
      )}
      <button onClick={() => selectSection("elements")}>Done drawing</button>
      <p>
        Use Undo to remove a stroke. Select a drawing after finishing to move,
        resize, recolor, or delete it.
      </p>
    </section>
  );
}
