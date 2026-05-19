package com.mineitemforge.storage;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Tracks per-player, per-item, per-effect cooldowns in memory.
 * Key: "playerUUID:itemId:effectIndex"
 * Value: System.currentTimeMillis() when the effect last fired.
 *
 * NOTE: Cooldowns reset on server restart.
 * TODO: Persist cooldowns to disk (e.g. via SQLite or YAML) for durability across restarts.
 */
public final class CooldownRegistry {

    private final Map<String, Long> lastUsed = new ConcurrentHashMap<>();

    /**
     * Returns true if the player is currently on cooldown for this effect.
     * @param playerId     Player UUID
     * @param itemId       Custom item id
     * @param effectIndex  Index of the effect in the item's effects list
     * @param cooldownSecs Cooldown duration in seconds (from effect config)
     */
    public boolean isOnCooldown(UUID playerId, String itemId, int effectIndex, double cooldownSecs) {
        if (cooldownSecs <= 0) return false;
        String key = buildKey(playerId, itemId, effectIndex);
        Long last = lastUsed.get(key);
        if (last == null) return false;
        long elapsed = System.currentTimeMillis() - last;
        return elapsed < (long) (cooldownSecs * 1000);
    }

    /** Records that the effect just fired — resets the cooldown timer. */
    public void recordUse(UUID playerId, String itemId, int effectIndex) {
        lastUsed.put(buildKey(playerId, itemId, effectIndex), System.currentTimeMillis());
    }

    /** Returns remaining cooldown in seconds (0 if not on cooldown). */
    public double remainingSeconds(UUID playerId, String itemId, int effectIndex, double cooldownSecs) {
        String key = buildKey(playerId, itemId, effectIndex);
        Long last = lastUsed.get(key);
        if (last == null) return 0;
        long elapsed = System.currentTimeMillis() - last;
        double remaining = cooldownSecs - (elapsed / 1000.0);
        return Math.max(0, remaining);
    }

    private static String buildKey(UUID playerId, String itemId, int effectIndex) {
        return playerId + ":" + itemId + ":" + effectIndex;
    }
}
