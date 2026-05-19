package com.mineitemforge.listeners;

import com.mineitemforge.items.ItemBuilder;
import org.bukkit.NamespacedKey;
import org.bukkit.inventory.ItemStack;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.plugin.Plugin;

/** Shared utilities for event listeners. */
final class ListenerHelper {

    static String getCustomItemId(ItemStack stack, Plugin plugin) {
        if (stack == null || !stack.hasItemMeta()) return null;
        var meta = stack.getItemMeta();
        if (meta == null) return null;
        NamespacedKey key = new NamespacedKey(plugin, ItemBuilder.PDC_KEY);
        return meta.getPersistentDataContainer().get(key, PersistentDataType.STRING);
    }

    private ListenerHelper() {}
}
