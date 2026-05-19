package com.mineitemforge.listeners;

import com.mineitemforge.MineItemForgePlugin;
import com.mineitemforge.effects.EffectContext;
import com.mineitemforge.effects.EffectEngine;
import com.mineitemforge.items.ItemConfig;
import com.mineitemforge.util.MifLogger;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.EntityDamageByEntityEvent;
import org.bukkit.inventory.ItemStack;

/**
 * Handles ON_HIT effects — fires when a player hits another entity with a custom item.
 */
public final class EntityDamageListener implements Listener {

    private final MineItemForgePlugin plugin;
    private final EffectEngine engine;

    public EntityDamageListener(MineItemForgePlugin plugin) {
        this.plugin = plugin;
        this.engine = new EffectEngine(plugin.getCooldownRegistry());
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onEntityDamageByEntity(EntityDamageByEntityEvent event) {
        // Only care about players attacking something.
        if (!(event.getDamager() instanceof Player player)) return;
        if (!(event.getEntity() instanceof LivingEntity victim)) return;

        ItemStack hand = player.getInventory().getItemInMainHand();
        String itemId = ListenerHelper.getCustomItemId(hand, plugin);
        if (itemId == null) return;

        ItemConfig cfg = plugin.getItemRegistry().get(itemId);
        if (cfg == null) {
            MifLogger.warn("Custom item id '" + itemId + "' in hand not found in registry.");
            return;
        }

        EffectContext ctx = new EffectContext(player, victim, victim.getLocation());
        engine.process(cfg, "ON_HIT", ctx);
    }
}
