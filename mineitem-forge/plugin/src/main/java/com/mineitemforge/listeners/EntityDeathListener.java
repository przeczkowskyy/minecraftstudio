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
import org.bukkit.event.entity.EntityDeathEvent;
import org.bukkit.inventory.ItemStack;

/**
 * Handles ON_KILL effects.
 * TODO: ON_KILL trigger effects are wired up but the trigger list in Item Studio
 *       and in EffectEngine already supports "ON_KILL". Add items with this trigger
 *       to fully enable. No further code changes needed.
 */
public final class EntityDeathListener implements Listener {

    private final MineItemForgePlugin plugin;
    private final EffectEngine engine;

    public EntityDeathListener(MineItemForgePlugin plugin) {
        this.plugin = plugin;
        this.engine = new EffectEngine(plugin.getCooldownRegistry());
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onEntityDeath(EntityDeathEvent event) {
        // Only process kills made by a player.
        Player killer = event.getEntity().getKiller();
        if (killer == null) return;

        ItemStack hand = killer.getInventory().getItemInMainHand();
        String itemId = ListenerHelper.getCustomItemId(hand, plugin);
        if (itemId == null) return;

        ItemConfig cfg = plugin.getItemRegistry().get(itemId);
        if (cfg == null) {
            MifLogger.warn("Custom item id '" + itemId + "' not in registry.");
            return;
        }

        LivingEntity victim = event.getEntity();
        EffectContext ctx = new EffectContext(killer, victim, victim.getLocation());
        engine.process(cfg, "ON_KILL", ctx);
    }
}
