import { useProjectStore } from "../state/projectStore";
import { ENCHANTS } from "../data/enchants";
import type { CustomItem, EnchantEntry } from "../types/item";

interface Props { item: CustomItem; }

export function EnchantsTab({ item }: Props) {
  const updateItem = useProjectStore((s) => s.updateItem);

  function addEnchant() {
    const first = ENCHANTS[0];
    updateItem(item.uid, {
      enchants: [...item.enchants, { type: first.id, level: 1 }],
    });
  }

  function updateEnchant(index: number, patch: Partial<EnchantEntry>) {
    const next = item.enchants.map((e, i) => (i === index ? { ...e, ...patch } : e));
    updateItem(item.uid, { enchants: next });
  }

  function removeEnchant(index: number) {
    updateItem(item.uid, { enchants: item.enchants.filter((_, i) => i !== index) });
  }

  function getMaxLevel(typeId: string) {
    return ENCHANTS.find((e) => e.id === typeId)?.maxLevel ?? 10;
  }

  return (
    <div>
      <div className="section-title">Enchantments</div>

      {item.enchants.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 12 }}>
          No enchantments added yet.
        </p>
      )}

      {item.enchants.map((enc, i) => (
        <div key={i} className="enchant-row">
          <select
            value={enc.type}
            onChange={(e) => updateEnchant(i, { type: e.target.value, level: Math.min(enc.level, getMaxLevel(e.target.value)) })}
          >
            {ENCHANTS.map((e) => (
              <option key={e.id} value={e.id}>{e.label}</option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={item.allow_unsafe_enchants ? 255 : getMaxLevel(enc.type)}
            value={enc.level}
            onChange={(e) => updateEnchant(i, { level: Math.max(1, +e.target.value) })}
          />
          <button className="btn-icon" style={{ color: "var(--danger)" }} onClick={() => removeEnchant(i)}>✕</button>
        </div>
      ))}

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 12 }}>
        <button className="btn btn-secondary btn-sm" onClick={addEnchant}>+ Add Enchantment</button>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, marginBottom: 0 }}>
          <input
            type="checkbox"
            checked={item.allow_unsafe_enchants}
            onChange={(e) => updateItem(item.uid, { allow_unsafe_enchants: e.target.checked })}
          />
          Allow unsafe enchants (level &gt; max)
        </label>
      </div>
    </div>
  );
}
