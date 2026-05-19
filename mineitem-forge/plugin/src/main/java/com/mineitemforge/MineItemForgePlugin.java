package com.mineitemforge;

import com.mineitemforge.commands.MifCommand;
import com.mineitemforge.listeners.BlockBreakListener;
import com.mineitemforge.listeners.EntityDamageListener;
import com.mineitemforge.listeners.EntityDeathListener;
import com.mineitemforge.listeners.PlayerInteractListener;
import com.mineitemforge.storage.CooldownRegistry;
import com.mineitemforge.storage.ItemRegistry;
import com.mineitemforge.util.MifLogger;
import org.bukkit.plugin.java.JavaPlugin;

import java.io.File;

public final class MineItemForgePlugin extends JavaPlugin {

    private static MineItemForgePlugin instance;

    private ItemRegistry itemRegistry;
    private CooldownRegistry cooldownRegistry;

    @Override
    public void onEnable() {
        instance = this;

        saveDefaultConfig();
        MifLogger.init(this);

        // Create plugin directories if they don't exist.
        createDirectory(getItemsDir());
        createDirectory(getImportsDir());
        createDirectory(getTexturesDir());

        itemRegistry = new ItemRegistry(this);
        cooldownRegistry = new CooldownRegistry();

        // Load items from the items/ directory.
        itemRegistry.loadAll();

        // Register event listeners.
        getServer().getPluginManager().registerEvents(new EntityDamageListener(this), this);
        getServer().getPluginManager().registerEvents(new BlockBreakListener(this), this);
        getServer().getPluginManager().registerEvents(new PlayerInteractListener(this), this);
        getServer().getPluginManager().registerEvents(new EntityDeathListener(this), this);

        // Register the /mif command.
        var cmd = getCommand("mif");
        if (cmd != null) {
            var handler = new MifCommand(this);
            cmd.setExecutor(handler);
            cmd.setTabCompleter(handler);
        }

        MifLogger.info("MineItemForge enabled — " + itemRegistry.count() + " item(s) loaded.");
    }

    @Override
    public void onDisable() {
        MifLogger.info("MineItemForge disabled.");
    }

    // -------------------------------------------------------------------------

    public static MineItemForgePlugin getInstance() { return instance; }
    public ItemRegistry getItemRegistry() { return itemRegistry; }
    public CooldownRegistry getCooldownRegistry() { return cooldownRegistry; }

    public File getItemsDir() {
        return new File(getDataFolder(), getConfig().getString("items-directory", "items"));
    }

    public File getImportsDir() {
        return new File(getDataFolder(), getConfig().getString("imports-directory", "imports"));
    }

    public File getTexturesDir() {
        return new File(getDataFolder(), getConfig().getString("textures-directory", "textures"));
    }

    private void createDirectory(File dir) {
        if (!dir.exists() && !dir.mkdirs()) {
            MifLogger.warn("Failed to create directory: " + dir.getPath());
        }
    }

    /** Reloads config + all items from disk. */
    public void reload() {
        reloadConfig();
        itemRegistry.loadAll();
        MifLogger.info("Reload complete — " + itemRegistry.count() + " item(s) loaded.");
    }
}
