import { icon, pretty } from "@/lib/editor-catalog";
import { pickerThumbnail } from "@/lib/thumbnails";
import type { Asset } from "@/lib/scene";
import type { matchingElements } from "@/lib/matching-elements";
import type { Section } from "./types";

/** Element panel: scene-matched suggestions, category tiles, and search results. */
export default function ElementPicker({
  section,
  sectionCats,
  pickerCat,
  setPickerCat,
  search,
  setSearch,
  filtered,
  matching,
  ready,
  addAsset,
}: {
  section: Section;
  sectionCats: string[];
  pickerCat: string;
  setPickerCat: (value: string) => void;
  search: string;
  setSearch: (value: string) => void;
  filtered: Asset[];
  matching: ReturnType<typeof matchingElements>;
  ready: boolean;
  addAsset: (asset: Asset) => void;
}) {
  return (
    <>
      <div className="panelTitle">
        <b>{section === "decorations" ? "Village details" : "Elements"}</b>
        <small>{sectionCats.length} groups</small>
      </div>
      <section
        className="matchingElements"
        aria-label="Matching scene elements"
      >
        <h3>
          Matches your scene <small>{matching.name}</small>
        </h3>
        <p>Choose an object to add it to your artwork.</p>
        <div className="miniAssetGrid">
          {matching.assets.map((asset) => (
            <button
              key={asset.id}
              disabled={!ready}
              aria-label={`Add matching ${pretty(asset.variant)}`}
              onClick={() => addAsset(asset)}
            >
              <span>
                <img src={pickerThumbnail(asset.src)} alt="" loading="lazy" />
                <i>+</i>
              </span>
              <small>{pretty(asset.variant)}</small>
            </button>
          ))}
        </div>
      </section>
      <div className="categoryTiles">
        {sectionCats.map((c) => (
          <button
            key={c}
            aria-pressed={pickerCat === c}
            className={pickerCat === c ? "on" : ""}
            onClick={() => setPickerCat(c)}
          >
            <span>{icon(c)}</span>
            <small>{pretty(c)}</small>
          </button>
        ))}
      </div>
      <input
        className="vSearch"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search elements"
        placeholder="Search elements..."
      />
      <div className="assetCount">{filtered.length} elements</div>
      {!filtered.length && (
        <p className="noSelection">
          No matching elements. Try another category or search.
        </p>
      )}
      <div className="miniAssetGrid">
        {filtered.map((a) => (
          <button key={a.id} onClick={() => addAsset(a)}>
            <span>
              <img src={pickerThumbnail(a.src)} alt="" loading="lazy" />
              <i>+</i>
            </span>
            <small>{pretty(a.variant || a.id)}</small>
          </button>
        ))}
      </div>
    </>
  );
}
