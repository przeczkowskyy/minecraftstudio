package com.mineitemforge.storage;

import com.mineitemforge.MineItemForgePlugin;
import com.mineitemforge.items.ItemBuilder;
import com.mineitemforge.items.ItemConfig;
import com.mineitemforge.items.ItemConfigParser;
import com.mineitemforge.util.ItemValidator;
import com.mineitemforge.util.MifLogger;
import org.bukkit.inventory.ItemStack;

import java.io.File;
import java.io.FileReader;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * In-memory registry of all loaded custom items.
 * Items are keyed by their unique string id.
 */
public final class ItemRegistry {

    private final MineItemForgePlugin plugin;
    // Ordered map preserves load order for /mif list output.
    private final Map<String, ItemConfig> configs = new LinkedHashMap<>();

    public ItemRegistry(MineItemForgePlugin plugin) {
        this.plugin = plugin;
    }

    /** Clears the registry and reloads all items from the items/ directory. */
    public void loadAll() {
        configs.clear();
        File dir = plugin.getItemsDir();
        File[] files = dir.listFiles((d, name) -> name.endsWith(".json"));
        if (files == null || files.length == 0) {
            MifLogger.info("No item JSON files found in " + dir.getPath());
            return;
        }
        for (File f : files) {
            loadFile(f);
        }
    }

    /** Loads (or reloads) a single JSON file into the registry. */
    public void loadFile(File f) {
        try (FileReader reader = new FileReader(f)) {
            ItemConfig cfg = ItemConfigParser.parse(reader);
            if (cfg == null) {
                MifLogger.warn("Failed to parse item file: " + f.getName());
                return;
            }
            var result = ItemValidator.validate(cfg);
            if (!result.valid()) {
                MifLogger.warn("Item '" + cfg.id() + "' in " + f.getName() + " has validation errors:");
                result.errors().forEach(e -> MifLogger.warn("  - " + e));
                // Still register it if id is valid, but warn loudly.
                if (cfg.id() == null) return;
            }
            if (configs.containsKey(cfg.id())) {
                MifLogger.warn("Duplicate item id '" + cfg.id() + "' — overwriting previous registration.");
            }
            configs.put(cfg.id(), cfg);
            MifLogger.debug("Loaded item: " + cfg.id());
        } catch (Exception e) {
            MifLogger.severe("Exception loading item file " + f.getName() + ": " + e.getMessage());
        }
    }

    /** Registers an item config directly (used by the importer). */
    public void register(ItemConfig cfg) {
        configs.put(cfg.id(), cfg);
    }

    public ItemConfig get(String id) { return configs.get(id); }

    public Collection<ItemConfig> all() { return Collections.unmodifiableCollection(configs.values()); }

    public boolean contains(String id) { return configs.containsKey(id); }

    public int count() { return configs.size(); }

    /**
     * Builds and returns a new ItemStack for the given item id.
     * Returns null if the item is not found or cannot be built.
     */
    public ItemStack buildItemStack(String id) {
        ItemConfig cfg = configs.get(id);
        if (cfg == null) return null;
        return ItemBuilder.build(cfg, plugin);
    }
}
