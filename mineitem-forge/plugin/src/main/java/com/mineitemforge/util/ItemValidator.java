package com.mineitemforge.util;

import com.mineitemforge.items.ItemConfig;
import com.mineitemforge.items.ItemConfig.EffectConfig;
import org.bukkit.Material;
import org.bukkit.enchantments.Enchantment;
import org.bukkit.potion.PotionEffectType;

import java.util.ArrayList;
import java.util.List;

/** Validates an ItemConfig loaded from JSON and collects errors. */
public final class ItemValidator {

    public record ValidationResult(boolean valid, List<String> errors) {}

    public static ValidationResult validate(ItemConfig cfg) {
        var errors = new ArrayList<String>();

        if (cfg.id() == null || !cfg.id().matches("^[a-z0-9_]+$")) {
            errors.add("id must be snake_case (letters, digits, underscores): " + cfg.id());
        }
        if (cfg.baseMaterial() == null) {
            errors.add("base_item '" + cfg.rawBaseItem() + "' is not a valid Material");
        }
        if (cfg.name() == null || cfg.name().isBlank()) {
            errors.add("name is empty");
        }
        if (cfg.stackSize() < 1 || cfg.stackSize() > 64) {
            errors.add("stack_size must be 1–64");
        }

        // Validate enchants
        if (cfg.enchants() != null) {
            for (var e : cfg.enchants()) {
                if (Enchantment.getByName(e.type()) == null
                        && Enchantment.getByKey(org.bukkit.NamespacedKey.minecraft(e.type().toLowerCase())) == null) {
                    errors.add("Unknown enchantment: " + e.type());
                }
                if (e.level() < 1) {
                    errors.add("Enchant level must be >= 1: " + e.type());
                }
            }
        }

        // Validate effects
        if (cfg.effects() != null) {
            for (int i = 0; i < cfg.effects().size(); i++) {
                errors.addAll(validateEffect(cfg.effects().get(i), i));
            }
        }

        return new ValidationResult(errors.isEmpty(), errors);
    }

    private static List<String> validateEffect(EffectConfig eff, int index) {
        var errors = new ArrayList<String>();
        String prefix = "effects[" + index + "]";

        if (eff.chance() < 0 || eff.chance() > 100) {
            errors.add(prefix + ".chance must be 0–100");
        }
        if (eff.cooldown() < 0) {
            errors.add(prefix + ".cooldown must be >= 0");
        }

        switch (eff.type()) {
            case "POTION_EFFECT" -> {
                if (eff.effect() == null || PotionEffectType.getByName(eff.effect()) == null) {
                    errors.add(prefix + ": unknown potion effect '" + eff.effect() + "'");
                }
                if (eff.duration() < 0) errors.add(prefix + ".duration must be >= 0");
            }
            case "EXPLOSION" -> {
                // Hard-cap enforced at execution time; flag misconfigurations.
                if (eff.power() > 6) {
                    errors.add(prefix + ".power exceeds hard cap of 6 — will be clamped");
                }
                if (eff.power() < 0) {
                    errors.add(prefix + ".power must be >= 0");
                }
            }
            case "FIRE" -> {
                if (eff.ticks() < 0) errors.add(prefix + ".ticks must be >= 0");
            }
            case "HEAL", "DAMAGE" -> {
                if (eff.amount() < 0) errors.add(prefix + ".amount must be >= 0");
            }
            case "MESSAGE" -> {
                if (eff.message() == null || eff.message().isBlank()) {
                    errors.add(prefix + ".message must not be empty");
                }
            }
            default -> errors.add(prefix + ": unknown effect type '" + eff.type() + "'");
        }

        return errors;
    }

    private ItemValidator() {}
}
