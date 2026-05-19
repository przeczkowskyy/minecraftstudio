package com.mineitemforge.importers;

import com.mineitemforge.MineItemForgePlugin;
import com.mineitemforge.items.ItemConfig;
import com.mineitemforge.items.ItemConfigParser;
import com.mineitemforge.util.ItemValidator;
import com.mineitemforge.util.MifLogger;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Imports a MineItemPack.zip produced by Item Studio.
 *
 * Expected ZIP structure:
 *   pack.json          — metadata
 *   items/<id>.json    — item definitions
 *   textures/<id>.png  — textures (copied to plugin textures dir)
 */
public final class PackImporter {

    public record ImportResult(boolean success, List<String> messages) {}

    private final MineItemForgePlugin plugin;

    public PackImporter(MineItemForgePlugin plugin) {
        this.plugin = plugin;
    }

    /**
     * Imports all items from the given ZIP file.
     * Existing items with the same ID are overwritten.
     *
     * @param zipFile The ZIP file to import.
     * @return An ImportResult summarising what was imported.
     */
    public ImportResult importPack(File zipFile) {
        var messages = new ArrayList<String>();

        if (!zipFile.exists()) {
            return new ImportResult(false, List.of("File not found: " + zipFile.getName()));
        }
        if (!zipFile.getName().endsWith(".zip")) {
            return new ImportResult(false, List.of("Not a .zip file: " + zipFile.getName()));
        }

        int itemsImported = 0;
        int texturesCopied = 0;

        try (ZipInputStream zis = new ZipInputStream(new FileInputStream(zipFile), StandardCharsets.UTF_8)) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                String name = entry.getName();

                if (name.startsWith("items/") && name.endsWith(".json") && !entry.isDirectory()) {
                    // Read item JSON from ZIP entry.
                    String json = new String(zis.readAllBytes(), StandardCharsets.UTF_8);
                    ItemConfig cfg = ItemConfigParser.parse(json);
                    if (cfg == null) {
                        messages.add("WARN: failed to parse " + name);
                        continue;
                    }
                    var result = ItemValidator.validate(cfg);
                    if (!result.valid()) {
                        messages.add("WARN: item '" + cfg.id() + "' has errors:");
                        result.errors().forEach(e -> messages.add("  - " + e));
                        if (cfg.id() == null) continue;
                    }

                    // Write item JSON to items/ dir for persistence.
                    File outFile = new File(plugin.getItemsDir(), cfg.id() + ".json");
                    Files.writeString(outFile.toPath(), json, StandardCharsets.UTF_8);

                    // Register in memory.
                    plugin.getItemRegistry().register(cfg);
                    messages.add("Imported item: " + cfg.id());
                    itemsImported++;

                } else if (name.startsWith("textures/") && name.endsWith(".png") && !entry.isDirectory()) {
                    // Copy texture to textures/ dir.
                    String texName = name.substring("textures/".length());
                    File texOut = new File(plugin.getTexturesDir(), texName);
                    Files.write(texOut.toPath(), zis.readAllBytes());
                    texturesCopied++;

                } else if (name.equals("pack.json")) {
                    String packJson = new String(zis.readAllBytes(), StandardCharsets.UTF_8);
                    MifLogger.info("Importing pack: " + extractPackName(packJson));
                }

                zis.closeEntry();
            }
        } catch (IOException e) {
            messages.add("ERROR: " + e.getMessage());
            return new ImportResult(false, messages);
        }

        messages.add("Import complete: " + itemsImported + " item(s), " + texturesCopied + " texture(s).");
        MifLogger.info("Pack import finished: " + itemsImported + " items from " + zipFile.getName());
        return new ImportResult(true, messages);
    }

    private String extractPackName(String packJson) {
        // Quick name extraction without full JSON parse.
        int idx = packJson.indexOf("\"name\"");
        if (idx < 0) return "unknown";
        int colon = packJson.indexOf(':', idx);
        int quote1 = packJson.indexOf('"', colon + 1);
        int quote2 = packJson.indexOf('"', quote1 + 1);
        if (quote1 < 0 || quote2 < 0) return "unknown";
        return packJson.substring(quote1 + 1, quote2);
    }
}
