# MineItem Forge

A two-part system for creating and using fully custom Minecraft items on PaperMC servers.

| Part | Stack | Description |
|---|---|---|
| **Item Studio** | Tauri + React + TypeScript | Desktop editor for designing custom items and exporting pack ZIPs |
| **MineItemForge Plugin** | Java 21 + PaperMC + Gradle | Server-side plugin that imports packs and makes items work in-game |

Both parts share a single **JSON Schema** (`shared/schema/item.schema.json`) as the source of truth for the item data contract.

---

## Repository Structure

```
mineitem-forge/
  README.md
  .gitignore
  shared/
    schema/item.schema.json        ← source of truth for item format
    examples/
      poison_sword.json
      explosive_pickaxe.json
      healing_wand.json
      textures/                    ← 16×16 placeholder PNGs
  app/                             ← Item Studio (Tauri + React)
    src-tauri/                     ← Rust backend (ZIP export, file I/O)
    src/
      types/                       ← TypeScript types from schema
      state/projectStore.ts        ← Zustand store
      data/                        ← Materials, enchants, potion effects
      utils/                       ← Validation, MiniMessage renderer
      export/buildPackage.ts       ← ZIP export logic
      pages/                       ← 6 editor tabs
      components/                  ← Sidebar, EditorArea, PreviewPanel
  plugin/                          ← MineItemForge Plugin (Java 21)
    src/main/java/com/mineitemforge/
      MineItemForgePlugin.java
      items/           ← ItemConfig, parser, ItemBuilder
      effects/         ← EffectEngine (Trigger→Conditions→Actions)
      importers/       ← PackImporter (ZIP)
      listeners/       ← EntityDamage, BlockBreak, PlayerInteract, EntityDeath
      commands/        ← /mif command
      storage/         ← ItemRegistry, CooldownRegistry
      util/            ← MifLogger, ItemValidator
```

---

## Requirements

### Item Studio
| Dependency | Version |
|---|---|
| Node.js | ≥ 20 |
| Rust + Cargo | stable |
| Tauri CLI v2 | `npm install` installs it |

### Plugin
| Dependency | Version |
|---|---|
| JDK | 21 |
| Gradle | 8+ (wrapper included) |
| PaperMC server | 1.21.x |

---

## Running Item Studio (development)

```bash
cd app
npm install
npm run tauri dev
```

### Building a release binary

```bash
cd app
npm install
npm run tauri build
```

The installer is placed in `app/src-tauri/target/release/bundle/`.

---

## Building the Plugin

```bash
cd plugin
./gradlew build        # Linux / macOS
gradlew.bat build      # Windows
```

The shaded JAR is output to `plugin/build/libs/MineItemForge-1.0.0-SNAPSHOT.jar`.

> **First run:** Gradle will download PaperMC API and Gson automatically.

### Installing on a Paper server

1. Copy the JAR to `<server>/plugins/`.
2. Start the server once to generate `plugins/MineItemForge/` with default directories.
3. Optionally place individual item JSON files in `plugins/MineItemForge/items/`.

---

## Full Workflow

```
Item Studio                    Server
──────────                     ──────
1. Create item(s)
2. Set stats, enchants,
   effects, textures
3. Export → MineItemPack.zip
                         4. Copy ZIP to
                            plugins/MineItemForge/imports/
                         5. /mif import MineItemPack.zip
                         6. /mif give <player> <item_id>
                         7. Use the item in-game!
```

---

## Item Format Reference

Items are defined as JSON objects matching `shared/schema/item.schema.json`.

### Minimal example

```json
{
  "id": "my_sword",
  "base_item": "IRON_SWORD",
  "name": "<gold>My Sword",
  "rarity": "RARE",
  "stack_size": 1,
  "lore": ["<gray>A custom sword."],
  "stats": { "damage_bonus": 4 },
  "enchants": [{ "type": "SHARPNESS", "level": 2 }],
  "effects": [{
    "trigger": "ON_HIT",
    "type": "POTION_EFFECT",
    "target": "VICTIM",
    "effect": "SLOWNESS",
    "duration": 60,
    "amplifier": 0,
    "chance": 50,
    "cooldown": 3
  }]
}
```

### Effect triggers

| Trigger | When |
|---|---|
| `ON_HIT` | Player hits an entity |
| `ON_BLOCK_BREAK` | Player breaks a block |
| `ON_RIGHT_CLICK` | Player right-clicks |
| `ON_KILL` | Player kills an entity |

### Effect types & required fields

| Type | Required fields | Notes |
|---|---|---|
| `POTION_EFFECT` | `effect`, `duration`, `amplifier` | `target`: SELF / VICTIM / AREA |
| `EXPLOSION` | `power` | hard-capped at 6; optional `break_blocks`, `fire` |
| `FIRE` | `ticks` | `target`: SELF / VICTIM / AREA |
| `HEAL` | `amount` | hearts to restore; `target`: SELF / VICTIM / AREA |
| `DAMAGE` | `amount` | half-hearts; `target`: SELF / VICTIM / AREA |
| `MESSAGE` | `message` | MiniMessage string sent to wielding player |

### Conditions (on every effect)

| Field | Default | Notes |
|---|---|---|
| `chance` | 100 | 0–100 % probability |
| `cooldown` | 0 | seconds; in-memory, resets on restart |

---

## Plugin Commands

| Command | Permission | Description |
|---|---|---|
| `/mif import <file>` | `mineitemforge.admin` | Import a pack ZIP from imports/ |
| `/mif give <player> <id>` | `mineitemforge.admin` | Give a custom item |
| `/mif reload` | `mineitemforge.admin` | Reload config and items |
| `/mif list` | `mineitemforge.use` | List all registered items |

---

## Included Example Items

| Item | Base | CMD | Key effect |
|---|---|---|---|
| `poison_sword` | DIAMOND_SWORD | 1001 | ON_HIT → 35% POISON on victim, 2 s CD |
| `explosive_pickaxe` | DIAMOND_PICKAXE | 1002 | ON_BLOCK_BREAK → Explosion power 2.5, 5 s CD |
| `healing_wand` | BLAZE_ROD | 1003 | ON_RIGHT_CLICK → Heal 4 hearts, 10 s CD |

---

## Known Limitations

- **No Gradle wrapper committed** — run `gradle wrapper` inside `plugin/` to generate `gradlew`/`gradlew.bat` before the first build.
- **Textures in `shared/examples/textures/`** are 16×16 solid-color placeholders. Replace with real artwork before production use.
- **Cooldowns reset on server restart** — in-memory only (see `CooldownRegistry`).
- **Resource pack not auto-served** — custom item textures require manually configuring a server resource pack. The exported ZIP includes a `resourcepack/` folder with the correct layout; host it and set `resource-pack` in `server.properties`.
- **Stats `crit_chance`, `lifesteal`, `mining_speed`** are stored in the item config and shown in the preview, but PaperMC has no native attributes for these — a custom combat listener would be needed to implement them fully.

---

## TODO / Future Features

- [ ] **ON_KILL full support** — event listener is wired; add items using this trigger.
- [ ] **Cooldown persistence** — save/restore cooldown timestamps across restarts (SQLite or YAML).
- [ ] **Advanced resource pack generator** — model JSON overrides per `custom_model_data`.
- [ ] **3D model import** — import custom `.json` model files into the pack.
- [ ] **Internationalisation** — multi-language UI for Item Studio.
- [ ] **Undo / redo** — command history in the editor.
- [ ] **Plugin extension API** — allow other plugins to register custom triggers/actions.
- [ ] **Additional triggers** — `ON_CONSUME`, `ON_PICKUP`, `ON_DROP`, `ON_SNEAK`.
- [ ] **Conditional logic** — per-effect conditions beyond chance (e.g. health threshold, biome).
- [ ] **Auto resource-pack upload** — push texture pack to a CDN on export.
