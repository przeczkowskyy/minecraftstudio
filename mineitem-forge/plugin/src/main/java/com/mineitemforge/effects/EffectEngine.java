package com.mineitemforge.effects;

import com.mineitemforge.items.ItemConfig;
import com.mineitemforge.items.ItemConfig.EffectConfig;
import com.mineitemforge.storage.CooldownRegistry;
import com.mineitemforge.util.MifLogger;
import net.kyori.adventure.text.minimessage.MiniMessage;
import org.bukkit.Location;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;

import java.util.List;
import java.util.Random;

/**
 * Central engine that processes the Trigger → Conditions → Actions pipeline.
 *
 * For each effect in the item's config:
 *  1. Check trigger matches the current event.
 *  2. Check conditions (chance, cooldown).
 *  3. Execute the action(s).
 */
public final class EffectEngine {

    private static final MiniMessage MM = MiniMessage.miniMessage();
    private static final Random RANDOM = new Random();

    // Explosion power is hard-capped here regardless of config.
    private static final double MAX_EXPLOSION_POWER = 6.0;

    private final CooldownRegistry cooldownRegistry;

    public EffectEngine(CooldownRegistry cooldownRegistry) {
        this.cooldownRegistry = cooldownRegistry;
    }

    /**
     * Processes all effects for an item that match the given trigger.
     *
     * @param item    The item config containing the effects list.
     * @param trigger The trigger type (e.g. "ON_HIT").
     * @param ctx     Context carrying player, victim, and location.
     */
    public void process(ItemConfig item, String trigger, EffectContext ctx) {
        List<EffectConfig> effects = item.effects();
        if (effects == null || effects.isEmpty()) return;

        for (int i = 0; i < effects.size(); i++) {
            EffectConfig eff = effects.get(i);
            if (!trigger.equalsIgnoreCase(eff.trigger())) continue;

            // --- Condition: chance ---
            double chance = eff.chance();
            if (chance < 100.0 && RANDOM.nextDouble() * 100.0 >= chance) {
                MifLogger.debug("Effect " + i + " on '" + item.id() + "' skipped (chance).");
                continue;
            }

            // --- Condition: cooldown ---
            if (cooldownRegistry.isOnCooldown(ctx.player().getUniqueId(), item.id(), i, eff.cooldown())) {
                MifLogger.debug("Effect " + i + " on '" + item.id() + "' on cooldown.");
                continue;
            }

            // --- Execute action ---
            try {
                executeAction(eff, ctx);
                // Record cooldown only after a successful execution.
                if (eff.cooldown() > 0) {
                    cooldownRegistry.recordUse(ctx.player().getUniqueId(), item.id(), i);
                }
            } catch (Exception e) {
                MifLogger.warn("Effect " + i + " on '" + item.id() + "' threw an exception: " + e.getMessage());
            }
        }
    }

    // -------------------------------------------------------------------------
    // Action dispatch
    // -------------------------------------------------------------------------

    private void executeAction(EffectConfig eff, EffectContext ctx) {
        switch (eff.type().toUpperCase()) {
            case "POTION_EFFECT" -> executePotionEffect(eff, ctx);
            case "EXPLOSION"     -> executeExplosion(eff, ctx);
            case "FIRE"          -> executeFire(eff, ctx);
            case "HEAL"          -> executeHeal(eff, ctx);
            case "DAMAGE"        -> executeDamage(eff, ctx);
            case "MESSAGE"       -> executeMessage(eff, ctx);
            default -> MifLogger.warn("Unknown effect type: " + eff.type());
        }
    }

    private void executePotionEffect(EffectConfig eff, EffectContext ctx) {
        PotionEffectType pet = PotionEffectType.getByName(eff.effect());
        if (pet == null) {
            MifLogger.warn("Unknown potion effect type: " + eff.effect());
            return;
        }
        int durationTicks = eff.duration() * 20; // duration in config is seconds
        PotionEffect potion = new PotionEffect(pet, durationTicks, eff.amplifier(), true, true, true);
        for (LivingEntity target : resolveTargets(eff, ctx)) {
            target.addPotionEffect(potion);
            MifLogger.debug("Applied " + eff.effect() + " to " + target.getName());
        }
    }

    private void executeExplosion(EffectConfig eff, EffectContext ctx) {
        // Hard-cap explosion power to prevent griefing.
        float power = (float) Math.min(eff.power(), MAX_EXPLOSION_POWER);
        Location loc = ctx.location();
        loc.getWorld().createExplosion(
                loc.getX(), loc.getY(), loc.getZ(),
                power,
                eff.fire(),
                eff.breakBlocks(),
                ctx.player()
        );
        MifLogger.debug("Explosion at " + loc + " power=" + power);
    }

    private void executeFire(EffectConfig eff, EffectContext ctx) {
        for (LivingEntity target : resolveTargets(eff, ctx)) {
            target.setFireTicks(eff.ticks());
            MifLogger.debug("Set fire on " + target.getName() + " for " + eff.ticks() + " ticks");
        }
    }

    private void executeHeal(EffectConfig eff, EffectContext ctx) {
        for (LivingEntity target : resolveTargets(eff, ctx)) {
            double newHealth = Math.min(target.getHealth() + eff.amount(), target.getMaxHealth());
            target.setHealth(newHealth);
            MifLogger.debug("Healed " + target.getName() + " by " + eff.amount());
        }
    }

    private void executeDamage(EffectConfig eff, EffectContext ctx) {
        for (LivingEntity target : resolveTargets(eff, ctx)) {
            target.damage(eff.amount(), ctx.player());
            MifLogger.debug("Damaged " + target.getName() + " by " + eff.amount());
        }
    }

    private void executeMessage(EffectConfig eff, EffectContext ctx) {
        ctx.player().sendMessage(MM.deserialize(eff.message()));
    }

    // -------------------------------------------------------------------------
    // Target resolution
    // -------------------------------------------------------------------------

    private List<LivingEntity> resolveTargets(EffectConfig eff, EffectContext ctx) {
        String target = eff.target() != null ? eff.target().toUpperCase() : "SELF";
        return switch (target) {
            case "VICTIM" -> ctx.victim() != null ? List.of(ctx.victim()) : List.of();
            case "AREA"   -> resolveAreaTargets(eff.radius(), ctx.location());
            default       -> List.of(ctx.player()); // SELF
        };
    }

    private List<LivingEntity> resolveAreaTargets(double radius, Location center) {
        if (radius <= 0) radius = 5;
        return center.getWorld()
                .getNearbyEntities(center, radius, radius, radius)
                .stream()
                .filter(e -> e instanceof LivingEntity)
                .map(e -> (LivingEntity) e)
                .toList();
    }
}
