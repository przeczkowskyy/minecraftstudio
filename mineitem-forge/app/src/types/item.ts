// Types generated from shared/schema/item.schema.json — keep in sync.

export type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";

export type Trigger = "ON_HIT" | "ON_BLOCK_BREAK" | "ON_RIGHT_CLICK" | "ON_KILL";

export type EffectTarget = "SELF" | "VICTIM" | "AREA";

// Discriminated union on `type` for each action payload.
export type EffectType =
  | "POTION_EFFECT"
  | "EXPLOSION"
  | "FIRE"
  | "HEAL"
  | "DAMAGE"
  | "MESSAGE";

export interface BaseEffect {
  trigger: Trigger;
  type: EffectType;
  target?: EffectTarget;
  /** Probability 0–100 that this effect fires. */
  chance: number;
  /** Cooldown in seconds before this effect can fire again. */
  cooldown: number;
}

export interface PotionEffect extends BaseEffect {
  type: "POTION_EFFECT";
  /** Potion effect key, e.g. POISON */
  effect: string;
  /** Duration in seconds */
  duration: number;
  /** Amplifier (0 = level I) */
  amplifier: number;
}

export interface ExplosionEffect extends BaseEffect {
  type: "EXPLOSION";
  /** Explosion power, hard-capped at 6 */
  power: number;
  break_blocks: boolean;
  fire: boolean;
}

export interface FireEffect extends BaseEffect {
  type: "FIRE";
  /** Ticks to set target on fire */
  ticks: number;
}

export interface HealEffect extends BaseEffect {
  type: "HEAL";
  /** Hearts to restore */
  amount: number;
}

export interface DamageEffect extends BaseEffect {
  type: "DAMAGE";
  /** Damage points to deal */
  amount: number;
}

export interface MessageEffect extends BaseEffect {
  type: "MESSAGE";
  /** MiniMessage string sent to the player */
  message: string;
}

export type ItemEffect =
  | PotionEffect
  | ExplosionEffect
  | FireEffect
  | HealEffect
  | DamageEffect
  | MessageEffect;

export interface EnchantEntry {
  type: string;
  level: number;
}

export interface ItemStats {
  damage_bonus: number;
  attack_speed: number;
  armor: number;
  armor_toughness: number;
  crit_chance: number;
  lifesteal: number;
  movement_speed: number;
  mining_speed: number;
  required_level: number;
}

export const DEFAULT_STATS: ItemStats = {
  damage_bonus: 0,
  attack_speed: 0,
  armor: 0,
  armor_toughness: 0,
  crit_chance: 0,
  lifesteal: 0,
  movement_speed: 0,
  mining_speed: 0,
  required_level: 0,
};

export interface CustomItem {
  /**
   * Stable internal identifier generated at creation time.
   * Used as React key, store lookup key, and texture map key.
   * Never changes — even when the user edits the business `id`.
   * Stripped from the exported ZIP (plugin uses `id` only).
   */
  uid: string;
  /** Editable business ID — used in file names and plugin commands. */
  id: string;
  base_item: string;
  name: string;
  rarity: Rarity;
  custom_model_data?: number;
  /** Filename of the texture (stored in textures/ in the pack) */
  texture?: string;
  stack_size: number;
  durability?: number;
  lore: string[];
  stats: ItemStats;
  enchants: EnchantEntry[];
  allow_unsafe_enchants: boolean;
  effects: ItemEffect[];
}

export function createDefaultItem(id = "new_item"): CustomItem {
  return {
    uid: crypto.randomUUID(),
    id,
    base_item: "DIAMOND_SWORD",
    name: "<white>New Item",
    rarity: "COMMON",
    stack_size: 1,
    lore: [],
    stats: { ...DEFAULT_STATS },
    enchants: [],
    allow_unsafe_enchants: false,
    effects: [],
  };
}

/** Ensures an item loaded from disk has a uid (migration for old projects). */
export function ensureUid(item: CustomItem): CustomItem {
  return item.uid ? item : { ...item, uid: crypto.randomUUID() };
}
