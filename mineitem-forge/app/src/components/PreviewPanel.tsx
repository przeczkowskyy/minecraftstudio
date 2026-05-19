import { miniMessageToHtml } from "../utils/miniMessage";
import { getRarityColor } from "../data/rarities";
import { useProjectStore } from "../state/projectStore";
import type { CustomItem } from "../types/item";

interface Props {
  item: CustomItem | null;
}

export function PreviewPanel({ item }: Props) {
  const textures = useProjectStore((s) => s.project.textures);

  if (!item) {
    return (
      <aside className="preview-panel">
        <div className="empty-state" style={{ height: "100%", minHeight: 200 }}>
          <p style={{ fontSize: 12 }}>Select an item to preview</p>
        </div>
      </aside>
    );
  }

  const textureData = item.uid ? textures[item.uid] : null;
  const rarityColor = getRarityColor(item.rarity);

  const nonZeroStats = Object.entries(item.stats).filter(
    ([k, v]) => v !== 0 && k !== "required_level"
  );

  return (
    <aside className="preview-panel">
      <div className="section-title">Live Preview</div>

      <div className="mc-tooltip">
        {/* Texture */}
        {textureData ? (
          <img
            className="mc-texture"
            src={`data:image/png;base64,${textureData}`}
            alt="texture"
          />
        ) : (
          <div
            className="mc-texture"
            style={{ background: "var(--bg-3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "var(--text-muted)" }}
          >
            no texture
          </div>
        )}

        {/* Name */}
        <div
          className="mc-name"
          dangerouslySetInnerHTML={{ __html: miniMessageToHtml(item.name || "Unnamed Item") }}
        />

        {/* Rarity */}
        <div className="mc-rarity" style={{ color: rarityColor }}>
          {item.rarity}
        </div>

        {/* Lore */}
        {item.lore.length > 0 && (
          <div className="mc-lore">
            {item.lore.map((line, i) => (
              <span
                key={i}
                className="mc-lore-line"
                dangerouslySetInnerHTML={{ __html: miniMessageToHtml(line) }}
              />
            ))}
          </div>
        )}

        {/* Separator */}
        {(nonZeroStats.length > 0 || item.enchants.length > 0) && <hr className="mc-separator" />}

        {/* Stats */}
        {nonZeroStats.map(([key, val]) => (
          <div key={key} className="mc-stat">
            {statLabel(key)}: <span>+{val}</span>
          </div>
        ))}

        {/* Required level */}
        {item.stats.required_level > 0 && (
          <div className="mc-stat">
            Required Level: <span>{item.stats.required_level}</span>
          </div>
        )}

        {/* Enchants */}
        {item.enchants.map((e, i) => (
          <div key={i} className="mc-enchant">
            {e.type} {toRoman(e.level)}
          </div>
        ))}

        {/* Effects */}
        {item.effects.length > 0 && (
          <>
            <hr className="mc-separator" />
            {item.effects.map((eff, i) => (
              <div key={i} className="mc-effect">
                [{eff.trigger}] {eff.type}
                {eff.chance < 100 ? ` (${eff.chance}%)` : ""}
                {eff.cooldown > 0 ? ` CD:${eff.cooldown}s` : ""}
              </div>
            ))}
          </>
        )}

        {/* Base item */}
        <hr className="mc-separator" />
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{item.base_item}</div>
        {item.custom_model_data ? (
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>CMD: {item.custom_model_data}</div>
        ) : null}
      </div>
    </aside>
  );
}

function statLabel(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function toRoman(n: number): string {
  const map: [number, string][] = [[4,"IV"],[1,"I"],[9,"IX"],[5,"V"],[10,"X"]];
  let result = "";
  for (const [val, sym] of map.sort((a, b) => b[0] - a[0])) {
    while (n >= val) { result += sym; n -= val; }
  }
  return result;
}
