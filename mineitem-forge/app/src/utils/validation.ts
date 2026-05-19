import type { CustomItem, ItemEffect } from "../types/item";

export interface ValidationError {
  field: string;
  message: string;
}

/** Validates a single item. Returns list of errors (empty = valid). */
export function validateItem(item: CustomItem): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!item.id || !/^[a-z0-9_]+$/.test(item.id)) {
    errors.push({ field: "id", message: "ID must be lowercase letters, digits and underscores only." });
  }
  if (!item.base_item) {
    errors.push({ field: "base_item", message: "Base item is required." });
  }
  if (!item.name?.trim()) {
    errors.push({ field: "name", message: "Display name is required." });
  }
  if (item.stack_size < 1 || item.stack_size > 64) {
    errors.push({ field: "stack_size", message: "Stack size must be 1–64." });
  }
  if (item.stats.crit_chance < 0 || item.stats.crit_chance > 100) {
    errors.push({ field: "stats.crit_chance", message: "Crit chance must be 0–100." });
  }

  item.effects.forEach((eff, i) => {
    const errs = validateEffect(eff, i);
    errors.push(...errs);
  });

  return errors;
}

function validateEffect(eff: ItemEffect, index: number): ValidationError[] {
  const errors: ValidationError[] = [];
  const prefix = `effects[${index}]`;

  if (eff.chance < 0 || eff.chance > 100) {
    errors.push({ field: `${prefix}.chance`, message: "Chance must be 0–100." });
  }
  if (eff.cooldown < 0) {
    errors.push({ field: `${prefix}.cooldown`, message: "Cooldown must be ≥ 0." });
  }

  if (eff.type === "EXPLOSION") {
    if (eff.power > 6) {
      errors.push({ field: `${prefix}.power`, message: "Explosion power must be ≤ 6." });
    }
    if (eff.power < 0) {
      errors.push({ field: `${prefix}.power`, message: "Explosion power must be ≥ 0." });
    }
  }
  if (eff.type === "POTION_EFFECT") {
    if (!eff.effect) {
      errors.push({ field: `${prefix}.effect`, message: "Potion effect type is required." });
    }
    if (eff.duration < 0) {
      errors.push({ field: `${prefix}.duration`, message: "Duration must be ≥ 0." });
    }
  }
  if (eff.type === "MESSAGE") {
    if (!eff.message?.trim()) {
      errors.push({ field: `${prefix}.message`, message: "Message text is required." });
    }
  }

  return errors;
}

/** Validates a full list of items — also checks for duplicate IDs. */
export function validateItemList(items: CustomItem[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const seen = new Set<string>();

  items.forEach((item, i) => {
    const itemErrors = validateItem(item).map((e) => ({
      ...e,
      field: `items[${i}].${e.field}`,
    }));
    errors.push(...itemErrors);

    if (seen.has(item.id)) {
      errors.push({ field: `items[${i}].id`, message: `Duplicate item ID: "${item.id}".` });
    }
    seen.add(item.id);
  });

  return errors;
}
