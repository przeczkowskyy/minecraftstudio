import type { Rarity } from "../types/item";

export interface RarityDef {
  id: Rarity;
  label: string;
  color: string;
}

export const RARITIES: RarityDef[] = [
  { id: "COMMON",    label: "Common",    color: "#ffffff" },
  { id: "UNCOMMON",  label: "Uncommon",  color: "#55ff55" },
  { id: "RARE",      label: "Rare",      color: "#5555ff" },
  { id: "EPIC",      label: "Epic",      color: "#aa00aa" },
  { id: "LEGENDARY", label: "Legendary", color: "#ffaa00" },
];

export function getRarityColor(rarity: Rarity): string {
  return RARITIES.find((r) => r.id === rarity)?.color ?? "#ffffff";
}
