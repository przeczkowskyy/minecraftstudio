import { useProjectStore } from "../state/projectStore";
import { MATERIALS } from "../data/materials";
import { RARITIES } from "../data/rarities";
import { RichTextEditor } from "../components/RichTextEditor";
import type { CustomItem, Rarity } from "../types/item";

interface Props { item: CustomItem; }

const ID_PATTERN = /^[a-z0-9_]+$/;

export function GeneralTab({ item }: Props) {
  const { updateItem, project } = useProjectStore();
  const upd = (patch: Partial<CustomItem>) => updateItem(item.uid, patch);

  // Inline validation for the id field.
  const idEmpty     = !item.id;
  const idInvalid   = !idEmpty && !ID_PATTERN.test(item.id);
  const idDuplicate = !idEmpty && project.items.filter((it) => it.id === item.id).length > 1;
  const idError = idEmpty
    ? "ID cannot be empty."
    : idInvalid
    ? "Only lowercase letters, digits and underscores allowed."
    : idDuplicate
    ? `Duplicate ID "${item.id}" — each item must have a unique ID.`
    : null;

  return (
    <div>
      <div className="section-title">General Settings</div>

      <div className="form-row">
        <div className="form-group">
          <label>Item ID <span style={{ color: "var(--text-muted)" }}>(snake_case, unique)</span></label>
          <input
            value={item.id}
            onChange={(e) => upd({ id: e.target.value.toLowerCase() })}
            style={idError ? { borderColor: "var(--danger)" } : undefined}
          />
          {idError && (
            <span style={{ fontSize: 11, color: "var(--danger)", marginTop: 3, display: "block" }}>
              {idError}
            </span>
          )}
        </div>
        <div className="form-group">
          <label>Rarity</label>
          <select value={item.rarity} onChange={(e) => upd({ rarity: e.target.value as Rarity })}>
            {RARITIES.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Display Name <span style={{ color: "var(--text-muted)" }}>(MiniMessage)</span></label>
        <RichTextEditor
          value={item.name}
          onChange={(name) => upd({ name })}
          placeholder="<gold>My Sword"
        />
      </div>

      <div className="form-group">
        <label>Base Minecraft Item</label>
        <select value={item.base_item} onChange={(e) => upd({ base_item: e.target.value })}>
          {MATERIALS.map((m) => (
            <option key={m.id} value={m.id}>{m.label} ({m.category})</option>
          ))}
        </select>
      </div>

      <div className="form-row-3">
        <div className="form-group">
          <label>Stack Size</label>
          <input type="number" min={1} max={64} value={item.stack_size}
            onChange={(e) => upd({ stack_size: Math.max(1, Math.min(64, +e.target.value)) })} />
        </div>
        <div className="form-group">
          <label>Custom Model Data</label>
          <input type="number" min={0} value={item.custom_model_data ?? ""}
            onChange={(e) => upd({ custom_model_data: e.target.value ? +e.target.value : undefined })}
            placeholder="e.g. 1001" />
        </div>
        <div className="form-group">
          <label>Durability Override</label>
          <input type="number" min={1} value={item.durability ?? ""}
            onChange={(e) => upd({ durability: e.target.value ? +e.target.value : undefined })}
            placeholder="default" />
        </div>
      </div>

      <div className="form-group">
        <label>Lore / Description</label>
        <LoreEditor lore={item.lore} onChange={(lore) => upd({ lore })} />
      </div>
    </div>
  );
}

function LoreEditor({ lore, onChange }: { lore: string[]; onChange: (l: string[]) => void }) {
  const update = (i: number, val: string) => {
    const next = [...lore];
    next[i] = val;
    onChange(next);
  };
  const remove = (i: number) => onChange(lore.filter((_, idx) => idx !== i));
  const add = () => onChange([...lore, ""]);

  return (
    <div>
      <div className="lore-list">
        {lore.map((line, i) => (
          <div key={i} className="lore-item lore-item-rte">
            <div style={{ flex: 1 }}>
              <RichTextEditor
                value={line}
                onChange={(val) => update(i, val)}
                placeholder={`Lore line ${i + 1} (MiniMessage)`}
                preview={!!line}
              />
            </div>
            <button className="btn-icon" style={{ alignSelf: "flex-start", marginTop: 6 }} onClick={() => remove(i)}>✕</button>
          </div>
        ))}
      </div>
      <button className="btn btn-secondary btn-sm" onClick={add}>+ Add Line</button>
    </div>
  );
}
