import { useProjectStore } from "../state/projectStore";
import type { CustomItem, ItemStats } from "../types/item";

interface Props { item: CustomItem; }

interface StatField {
  key: keyof ItemStats;
  label: string;
  min: number;
  max: number;
  step: number;
  isInteger?: boolean;
}

const STAT_FIELDS: StatField[] = [
  { key: "damage_bonus",    label: "Damage Bonus",     min: 0,   max: 200,  step: 0.5 },
  { key: "attack_speed",    label: "Attack Speed",     min: -4,  max: 4,    step: 0.1 },
  { key: "armor",           label: "Armor",            min: 0,   max: 30,   step: 1,   isInteger: true },
  { key: "armor_toughness", label: "Armor Toughness",  min: 0,   max: 20,   step: 1,   isInteger: true },
  { key: "crit_chance",     label: "Crit Chance (%)",  min: 0,   max: 100,  step: 1,   isInteger: true },
  { key: "lifesteal",       label: "Lifesteal (%)",    min: 0,   max: 100,  step: 1,   isInteger: true },
  { key: "movement_speed",  label: "Movement Speed",   min: -1,  max: 2,    step: 0.05 },
  { key: "mining_speed",    label: "Mining Speed",     min: 0,   max: 20,   step: 0.5 },
  { key: "required_level",  label: "Required Level",   min: 0,   max: 1000, step: 1,   isInteger: true },
];

export function StatsTab({ item }: Props) {
  const updateItem = useProjectStore((s) => s.updateItem);

  function setStat(key: keyof ItemStats, value: number) {
    updateItem(item.uid, { stats: { ...item.stats, [key]: value } });
  }

  return (
    <div>
      <div className="section-title">Item Stats</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {STAT_FIELDS.map((f) => {
          const val = item.stats[f.key];
          return (
            <div className="form-group" key={f.key}>
              <label style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{f.label}</span>
                <span style={{ color: "var(--accent)", fontWeight: 600 }}>{val}</span>
              </label>
              <input
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={val}
                onChange={(e) => setStat(f.key, f.isInteger ? Math.round(+e.target.value) : +e.target.value)}
                style={{ marginBottom: 4 }}
              />
              <input
                type="number"
                min={f.min}
                max={f.max}
                step={f.step}
                value={val}
                onChange={(e) => setStat(f.key, f.isInteger ? Math.round(+e.target.value) : +e.target.value)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
