export interface MaterialEntry {
  id: string;
  label: string;
  category: string;
}

export const MATERIALS: MaterialEntry[] = [
  // Swords
  { id: "WOODEN_SWORD",   label: "Wooden Sword",   category: "Sword" },
  { id: "STONE_SWORD",    label: "Stone Sword",    category: "Sword" },
  { id: "IRON_SWORD",     label: "Iron Sword",     category: "Sword" },
  { id: "GOLDEN_SWORD",   label: "Golden Sword",   category: "Sword" },
  { id: "DIAMOND_SWORD",  label: "Diamond Sword",  category: "Sword" },
  { id: "NETHERITE_SWORD",label: "Netherite Sword",category: "Sword" },
  // Pickaxes
  { id: "WOODEN_PICKAXE",    label: "Wooden Pickaxe",    category: "Pickaxe" },
  { id: "STONE_PICKAXE",     label: "Stone Pickaxe",     category: "Pickaxe" },
  { id: "IRON_PICKAXE",      label: "Iron Pickaxe",      category: "Pickaxe" },
  { id: "GOLDEN_PICKAXE",    label: "Golden Pickaxe",    category: "Pickaxe" },
  { id: "DIAMOND_PICKAXE",   label: "Diamond Pickaxe",   category: "Pickaxe" },
  { id: "NETHERITE_PICKAXE", label: "Netherite Pickaxe", category: "Pickaxe" },
  // Axes
  { id: "WOODEN_AXE",    label: "Wooden Axe",    category: "Axe" },
  { id: "STONE_AXE",     label: "Stone Axe",     category: "Axe" },
  { id: "IRON_AXE",      label: "Iron Axe",      category: "Axe" },
  { id: "GOLDEN_AXE",    label: "Golden Axe",    category: "Axe" },
  { id: "DIAMOND_AXE",   label: "Diamond Axe",   category: "Axe" },
  { id: "NETHERITE_AXE", label: "Netherite Axe", category: "Axe" },
  // Shovels
  { id: "WOODEN_SHOVEL",    label: "Wooden Shovel",    category: "Shovel" },
  { id: "IRON_SHOVEL",      label: "Iron Shovel",      category: "Shovel" },
  { id: "DIAMOND_SHOVEL",   label: "Diamond Shovel",   category: "Shovel" },
  { id: "NETHERITE_SHOVEL", label: "Netherite Shovel", category: "Shovel" },
  // Hoes
  { id: "IRON_HOE",      label: "Iron Hoe",      category: "Hoe" },
  { id: "DIAMOND_HOE",   label: "Diamond Hoe",   category: "Hoe" },
  { id: "NETHERITE_HOE", label: "Netherite Hoe", category: "Hoe" },
  // Bows / Crossbows
  { id: "BOW",       label: "Bow",       category: "Ranged" },
  { id: "CROSSBOW",  label: "Crossbow",  category: "Ranged" },
  { id: "TRIDENT",   label: "Trident",   category: "Ranged" },
  // Armor
  { id: "LEATHER_HELMET",      label: "Leather Helmet",      category: "Armor" },
  { id: "IRON_HELMET",         label: "Iron Helmet",         category: "Armor" },
  { id: "DIAMOND_HELMET",      label: "Diamond Helmet",      category: "Armor" },
  { id: "NETHERITE_HELMET",    label: "Netherite Helmet",    category: "Armor" },
  { id: "LEATHER_CHESTPLATE",  label: "Leather Chestplate",  category: "Armor" },
  { id: "IRON_CHESTPLATE",     label: "Iron Chestplate",     category: "Armor" },
  { id: "DIAMOND_CHESTPLATE",  label: "Diamond Chestplate",  category: "Armor" },
  { id: "NETHERITE_CHESTPLATE",label: "Netherite Chestplate",category: "Armor" },
  { id: "LEATHER_LEGGINGS",    label: "Leather Leggings",    category: "Armor" },
  { id: "IRON_LEGGINGS",       label: "Iron Leggings",       category: "Armor" },
  { id: "DIAMOND_LEGGINGS",    label: "Diamond Leggings",    category: "Armor" },
  { id: "NETHERITE_LEGGINGS",  label: "Netherite Leggings",  category: "Armor" },
  { id: "LEATHER_BOOTS",       label: "Leather Boots",       category: "Armor" },
  { id: "IRON_BOOTS",          label: "Iron Boots",          category: "Armor" },
  { id: "DIAMOND_BOOTS",       label: "Diamond Boots",       category: "Armor" },
  { id: "NETHERITE_BOOTS",     label: "Netherite Boots",     category: "Armor" },
  // Misc
  { id: "SHIELD",    label: "Shield",    category: "Misc" },
  { id: "BLAZE_ROD", label: "Blaze Rod", category: "Misc" },
  { id: "STICK",     label: "Stick",     category: "Misc" },
  { id: "BOOK",      label: "Book",      category: "Misc" },
  { id: "FEATHER",   label: "Feather",   category: "Misc" },
  { id: "NETHER_STAR", label: "Nether Star", category: "Misc" },
  { id: "ENDER_PEARL", label: "Ender Pearl", category: "Misc" },
  { id: "TOTEM_OF_UNDYING", label: "Totem of Undying", category: "Misc" },
];

export const MATERIAL_CATEGORIES = [...new Set(MATERIALS.map((m) => m.category))];
