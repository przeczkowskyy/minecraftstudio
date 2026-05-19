package com.mineitemforge.listeners;

import com.mineitemforge.MineItemForgePlugin;
import com.mineitemforge.effects.EffectContext;
import com.mineitemforge.effects.EffectEngine;
import com.mineitemforge.items.ItemConfig;
import com.mineitemforge.util.MifLogger;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.block.Action;
import org.bukkit.event.player.PlayerInteractEvent;
import org.bukkit.inventory.ItemStack;

/**
 * Handles ON_RIGHT_CLICK effects.
 */
public final class PlayerInteractListener implements Listener {

    private final MineItemForgePlugin plugin;
    private final EffectEngine engine;

    public PlayerInteractListener(MineItemForgePlugin plugin) {
        this.plugin = plugin;
        this.engine = new EffectEngine(plugin.getCooldownRegistry());
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onPlayerInteract(PlayerInteractEvent event) {
        // Only right-click actions.
        if (event.getAction() != Action.RIGHT_CLICK_AIR
                && event.getAction() != Action.RIGHT_CLICK_BLOCK) return;

        Player player = event.getPlayer();
        ItemStack hand = event.getItem();
        if (hand == null) hand = player.getInventory().getItemInMainHand();

        String itemId = ListenerHelper.getCustomItemId(hand, plugin);
        if (itemId == null) return;

        ItemConfig cfg = plugin.getItemRegistry().get(itemId);
        if (cfg == null) {
            MifLogger.warn("Custom item id '" + itemId + "' not in registry.");
            return;
        }

        EffectContext ctx = new EffectContext(player, null, player.getLocation());
        engine.process(cfg, "ON_RIGHT_CLICK", ctx);
    }
}
