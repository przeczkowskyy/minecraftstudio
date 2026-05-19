import { useProjectStore } from "../state/projectStore";
import { POTION_EFFECTS } from "../data/potionEffects";
import type {
  CustomItem, ItemEffect, EffectType, Trigger, EffectTarget,
  PotionEffect, ExplosionEffect, FireEffect, HealEffect, DamageEffect, MessageEffect,
} from "../types/item";

interface Props { item: CustomItem; }

const TRIGGERS: Trigger[] = ["ON_HIT", "ON_BLOCK_BREAK", "ON_RIGHT_CLICK", "ON_KILL"];
const EFFECT_TYPES: EffectType[] = ["POTION_EFFECT", "EXPLOSION", "FIRE", "HEAL", "DAMAGE", "MESSAGE"];
const TARGETS: EffectTarget[] = ["SELF", "VICTIM", "AREA"];

function defaultEffect(type: EffectType, trigger: Trigger): ItemEffect {
  const base = { trigger, chance: 100, cooldown: 0 };
  switch (type) {
    case "POTION_EFFECT": return { ...base, type, target: "VICTIM", effect: "POISON", duration: 100, amplifier: 0 } as PotionEffect;
    case "EXPLOSION":     return { ...base, type, power: 2, break_blocks: false, fire: false } as ExplosionEffect;
    case "FIRE":          return { ...base, type, target: "VICTIM", ticks: 60 } as FireEffect;
    case "HEAL":          return { ...base, type, target: "SELF", amount: 2 } as HealEffect;
    case "DAMAGE":        return { ...base, type, target: "VICTIM", amount: 2 } as DamageEffect;
    case "MESSAGE":       return { ...base, type, target: "SELF", message: "<green>Hello!" } as MessageEffect;
  }
}

export function EffectsTab({ item }: Props) {
  const updateItem = useProjectStore((s) => s.updateItem);

  function addEffect() {
    updateItem(item.uid, { effects: [...item.effects, defaultEffect("POTION_EFFECT", "ON_HIT")] });
  }

  function updateEffect(index: number, patch: Partial<ItemEffect>) {
    const effects = item.effects.map((e, i) => {
      if (i !== index) return e;
      // If type changed, replace with fresh defaults for that type.
      if (patch.type && patch.type !== e.type) {
        return defaultEffect(patch.type as EffectType, (patch.trigger ?? e.trigger) as Trigger);
      }
      return { ...e, ...patch } as ItemEffect;
    });
    updateItem(item.uid, { effects });
  }

  function removeEffect(index: number) {
    updateItem(item.uid, { effects: item.effects.filter((_, i) => i !== index) });
  }

  return (
    <div>
      <div className="section-title">Effects (Trigger → Conditions → Action)</div>

      {item.effects.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 12 }}>No effects. Click "+ Add Effect" to create one.</p>
      )}

      {item.effects.map((eff, i) => (
        <EffectCard
          key={i}
          index={i}
          effect={eff}
          onChange={(patch) => updateEffect(i, patch)}
          onRemove={() => removeEffect(i)}
        />
      ))}

      <button className="btn btn-secondary btn-sm" onClick={addEffect}>+ Add Effect</button>
    </div>
  );
}

// ---------------------------------------------------------------------------

interface CardProps {
  index: number;
  effect: ItemEffect;
  onChange: (patch: Partial<ItemEffect>) => void;
  onRemove: () => void;
}

function EffectCard({ index, effect, onChange, onRemove }: CardProps) {
  return (
    <div className="effect-card">
      <div className="effect-card-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "var(--text-muted)", fontSize: 12 }}>#{index + 1}</span>
          <span className="effect-type-badge">{effect.type}</span>
          <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{effect.trigger}</span>
        </div>
        <button className="btn-icon" style={{ color: "var(--danger)" }} onClick={onRemove}>✕ Remove</button>
      </div>

      {/* --- Trigger --- */}
      <div className="form-row">
        <div className="form-group">
          <label>Trigger</label>
          <select value={effect.trigger} onChange={(e) => onChange({ trigger: e.target.value as Trigger })}>
            {TRIGGERS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Effect Type</label>
          <select value={effect.type} onChange={(e) => onChange({ type: e.target.value as EffectType })}>
            {EFFECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* --- Conditions --- */}
      <div className="form-row">
        <div className="form-group">
          <label>Chance (0–100%)</label>
          <input type="number" min={0} max={100} value={effect.chance}
            onChange={(e) => onChange({ chance: Math.max(0, Math.min(100, +e.target.value)) })} />
        </div>
        <div className="form-group">
          <label>Cooldown (seconds)</label>
          <input type="number" min={0} step={0.5} value={effect.cooldown}
            onChange={(e) => onChange({ cooldown: Math.max(0, +e.target.value) })} />
        </div>
      </div>

      {/* Target (where applicable) */}
      {effect.type !== "EXPLOSION" && (
        <div className="form-group">
          <label>Target</label>
          <select value={(effect as PotionEffect).target ?? "SELF"}
            onChange={(e) => onChange({ target: e.target.value as EffectTarget } as Partial<ItemEffect>)}>
            {TARGETS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      )}

      {/* --- Action-specific fields --- */}
      {effect.type === "POTION_EFFECT" && <PotionFields eff={effect as PotionEffect} onChange={onChange} />}
      {effect.type === "EXPLOSION"     && <ExplosionFields eff={effect as ExplosionEffect} onChange={onChange} />}
      {effect.type === "FIRE"          && <FireFields eff={effect as FireEffect} onChange={onChange} />}
      {effect.type === "HEAL"          && <AmountField label="Heal Amount (hearts)" eff={effect as HealEffect} onChange={onChange} />}
      {effect.type === "DAMAGE"        && <AmountField label="Damage Amount (half-hearts)" eff={effect as DamageEffect} onChange={onChange} />}
      {effect.type === "MESSAGE"       && <MessageFields eff={effect as MessageEffect} onChange={onChange} />}

      {/* AREA radius */}
      {(effect as PotionEffect).target === "AREA" && effect.type !== "EXPLOSION" && (
        <div className="form-group">
          <label>Area Radius (blocks)</label>
          <input type="number" min={1} max={20} step={0.5}
            value={(effect as unknown as { radius?: number }).radius ?? 5}
            onChange={(e) => onChange({ radius: +e.target.value } as Partial<ItemEffect>)} />
        </div>
      )}
    </div>
  );
}

function PotionFields({ eff, onChange }: { eff: PotionEffect; onChange: (p: Partial<ItemEffect>) => void }) {
  return (
    <div className="form-row">
      <div className="form-group">
        <label>Potion Effect</label>
        <select value={eff.effect} onChange={(e) => onChange({ effect: e.target.value } as Partial<ItemEffect>)}>
          {POTION_EFFECTS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Duration (ticks, 20t = 1s)</label>
        <input type="number" min={1} value={eff.duration}
          onChange={(e) => onChange({ duration: +e.target.value } as Partial<ItemEffect>)} />
      </div>
      <div className="form-group">
        <label>Amplifier (0 = Level I)</label>
        <input type="number" min={0} max={10} value={eff.amplifier}
          onChange={(e) => onChange({ amplifier: +e.target.value } as Partial<ItemEffect>)} />
      </div>
    </div>
  );
}

function ExplosionFields({ eff, onChange }: { eff: ExplosionEffect; onChange: (p: Partial<ItemEffect>) => void }) {
  return (
    <div>
      <div className="form-group">
        <label style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Power (max 6)</span>
          <span style={{ color: "var(--accent)" }}>{eff.power}</span>
        </label>
        <input type="range" min={0} max={6} step={0.5} value={eff.power}
          onChange={(e) => onChange({ power: +e.target.value } as Partial<ItemEffect>)} />
      </div>
      <div style={{ display: "flex", gap: 20 }}>
        <label style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 0 }}>
          <input type="checkbox" checked={eff.break_blocks}
            onChange={(e) => onChange({ break_blocks: e.target.checked } as Partial<ItemEffect>)} />
          Break Blocks
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 0 }}>
          <input type="checkbox" checked={eff.fire}
            onChange={(e) => onChange({ fire: e.target.checked } as Partial<ItemEffect>)} />
          Create Fire
        </label>
      </div>
    </div>
  );
}

function FireFields({ eff, onChange }: { eff: FireEffect; onChange: (p: Partial<ItemEffect>) => void }) {
  return (
    <div className="form-group">
      <label>Fire Duration (ticks)</label>
      <input type="number" min={1} value={eff.ticks}
        onChange={(e) => onChange({ ticks: +e.target.value } as Partial<ItemEffect>)} />
    </div>
  );
}

function AmountField({ label, eff, onChange }: { label: string; eff: HealEffect | DamageEffect; onChange: (p: Partial<ItemEffect>) => void }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      <input type="number" min={0} step={0.5} value={eff.amount}
        onChange={(e) => onChange({ amount: +e.target.value } as Partial<ItemEffect>)} />
    </div>
  );
}

function MessageFields({ eff, onChange }: { eff: MessageEffect; onChange: (p: Partial<ItemEffect>) => void }) {
  return (
    <div className="form-group">
      <label>Message (MiniMessage)</label>
      <input value={eff.message} placeholder="<green>You hit something!"
        onChange={(e) => onChange({ message: e.target.value } as Partial<ItemEffect>)} />
    </div>
  );
}
