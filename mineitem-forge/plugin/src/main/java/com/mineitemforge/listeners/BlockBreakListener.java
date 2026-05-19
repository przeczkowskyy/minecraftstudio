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
import org.bukkit.event.block.BlockBreakEvent;
import org.bukkit.inventory.ItemStack;

/**
 * Handles ON_BLOCK_BREAK effects.
 * Explosion effects here respect the hard-cap enforced in EffectEngine.
 */
public final class BlockBreakListener implements Listener {

    private final MineItemForgePlugin plugin;
    private final EffectEngine engine;

    public BlockBreakListener(MineItemForgePlugin plugin) {
        this.plugin = plugin;
        this.engine = new EffectEngine(plugin.getCooldownRegistry());
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onBlockBreak(BlockBreakEvent event) {
        Player player = event.getPlayer();
        ItemStack hand = player.getInventory().getItemInMainHand();
        String itemId = ListenerHelper.getCustomItemId(hand, plugin);
        if (itemId == null) return;

        ItemConfig cfg = plugin.getItemRegistry().get(itemId);
        if (cfg == null) {
            MifLogger.warn("Custom item id '" + itemId + "' not in registry.");
            return;
        }

        // Use the center of the broken block as the event location.
        EffectContext ctx = new EffectContext(player, null, event.getBlock().getLocation().add(0.5, 0.5, 0.5));
        engine.process(cfg, "ON_BLOCK_BREAK", ctx);
    }
}
