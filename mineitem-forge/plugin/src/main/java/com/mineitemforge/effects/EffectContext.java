package com.mineitemforge.effects;

import org.bukkit.Location;
import org.bukkit.entity.Player;
import org.bukkit.entity.LivingEntity;

/**
 * Carries all context needed to evaluate and execute a triggered effect.
 * Not all fields are populated for every trigger type.
 */
public record EffectContext(
        /** The player who wielded the custom item. Always non-null. */
        Player player,
        /** The entity that was hit (ON_HIT / ON_KILL). May be null. */
        LivingEntity victim,
        /** The location relevant to the event (block broken, player position, etc.). */
        Location location
) {}
