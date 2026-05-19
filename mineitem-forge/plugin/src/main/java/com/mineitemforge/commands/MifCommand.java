package com.mineitemforge.commands;

import com.mineitemforge.MineItemForgePlugin;
import com.mineitemforge.importers.PackImporter;
import com.mineitemforge.util.MifLogger;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;

import java.io.File;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * /mif — main command.
 *
 * Sub-commands:
 *   /mif import <packfile>   — imports a .zip from the imports/ directory
 *   /mif give <player> <id> — gives a custom item to a player
 *   /mif reload              — reloads config + items
 *   /mif list                — lists registered items
 */
public final class MifCommand implements CommandExecutor, TabCompleter {

    private static final String PERM_ADMIN = "mineitemforge.admin";

    private final MineItemForgePlugin plugin;
    private final PackImporter importer;

    public MifCommand(MineItemForgePlugin plugin) {
        this.plugin = plugin;
        this.importer = new PackImporter(plugin);
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length == 0) {
            sendHelp(sender);
            return true;
        }

        return switch (args[0].toLowerCase()) {
            case "import" -> handleImport(sender, args);
            case "give"   -> handleGive(sender, args);
            case "reload" -> handleReload(sender);
            case "list"   -> handleList(sender);
            default -> { sendHelp(sender); yield true; }
        };
    }

    // -------------------------------------------------------------------------
    // Sub-command handlers
    // -------------------------------------------------------------------------

    private boolean handleImport(CommandSender sender, String[] args) {
        if (!sender.hasPermission(PERM_ADMIN)) {
            sender.sendMessage(Component.text("No permission.", NamedTextColor.RED));
            return true;
        }
        if (args.length < 2) {
            sender.sendMessage(Component.text("Usage: /mif import <filename.zip>", NamedTextColor.YELLOW));
            return true;
        }
        String filename = args[1];
        if (!filename.endsWith(".zip")) filename += ".zip";
        File zipFile = new File(plugin.getImportsDir(), filename);

        sender.sendMessage(Component.text("Importing " + filename + "…", NamedTextColor.GRAY));
        var result = importer.importPack(zipFile);
        NamedTextColor color = result.success() ? NamedTextColor.GREEN : NamedTextColor.RED;
        for (String msg : result.messages()) {
            sender.sendMessage(Component.text(msg, color));
        }
        return true;
    }

    private boolean handleGive(CommandSender sender, String[] args) {
        if (!sender.hasPermission(PERM_ADMIN)) {
            sender.sendMessage(Component.text("No permission.", NamedTextColor.RED));
            return true;
        }
        if (args.length < 3) {
            sender.sendMessage(Component.text("Usage: /mif give <player> <item_id>", NamedTextColor.YELLOW));
            return true;
        }
        String playerName = args[1];
        String itemId = args[2];

        Player target = Bukkit.getPlayerExact(playerName);
        if (target == null) {
            sender.sendMessage(Component.text("Player not found: " + playerName, NamedTextColor.RED));
            return true;
        }
        if (!plugin.getItemRegistry().contains(itemId)) {
            sender.sendMessage(Component.text("Unknown item id: " + itemId, NamedTextColor.RED));
            return true;
        }

        ItemStack stack = plugin.getItemRegistry().buildItemStack(itemId);
        if (stack == null) {
            sender.sendMessage(Component.text("Failed to build item '" + itemId + "'. Check server logs.", NamedTextColor.RED));
            return true;
        }

        target.getInventory().addItem(stack);
        target.sendMessage(Component.text("You received: " + itemId, NamedTextColor.GREEN));
        sender.sendMessage(Component.text("Gave " + itemId + " to " + target.getName(), NamedTextColor.GREEN));
        MifLogger.info(sender.getName() + " gave " + itemId + " to " + target.getName());
        return true;
    }

    private boolean handleReload(CommandSender sender) {
        if (!sender.hasPermission(PERM_ADMIN)) {
            sender.sendMessage(Component.text("No permission.", NamedTextColor.RED));
            return true;
        }
        plugin.reload();
        sender.sendMessage(Component.text(
                "MineItemForge reloaded — " + plugin.getItemRegistry().count() + " item(s) loaded.",
                NamedTextColor.GREEN
        ));
        return true;
    }

    private boolean handleList(CommandSender sender) {
        if (!sender.hasPermission("mineitemforge.use")) {
            sender.sendMessage(Component.text("No permission.", NamedTextColor.RED));
            return true;
        }
        var items = plugin.getItemRegistry().all();
        if (items.isEmpty()) {
            sender.sendMessage(Component.text("No items registered.", NamedTextColor.YELLOW));
            return true;
        }
        sender.sendMessage(Component.text("=== Registered Items (" + items.size() + ") ===", NamedTextColor.GOLD));
        for (var cfg : items) {
            sender.sendMessage(Component.text(
                    "  " + cfg.id() + " [" + cfg.rarity() + "] — " + cfg.rawBaseItem(),
                    NamedTextColor.GRAY
            ));
        }
        return true;
    }

    private void sendHelp(CommandSender sender) {
        sender.sendMessage(Component.text("=== MineItemForge ===", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("/mif import <file>       — import a pack ZIP", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("/mif give <player> <id>  — give item to player", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("/mif reload              — reload config & items", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("/mif list                — list registered items", NamedTextColor.YELLOW));
    }

    // -------------------------------------------------------------------------
    // Tab completion
    // -------------------------------------------------------------------------

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String label, String[] args) {
        if (args.length == 1) {
            return filterByPrefix(List.of("import", "give", "reload", "list"), args[0]);
        }
        if (args.length == 2) {
            return switch (args[0].toLowerCase()) {
                case "give" -> filterByPrefix(
                        Bukkit.getOnlinePlayers().stream().map(Player::getName).collect(Collectors.toList()),
                        args[1]
                );
                case "import" -> {
                    File[] zips = plugin.getImportsDir().listFiles((d, n) -> n.endsWith(".zip"));
                    yield zips == null ? List.of() : filterByPrefix(
                            Arrays.stream(zips).map(File::getName).collect(Collectors.toList()),
                            args[1]
                    );
                }
                default -> List.of();
            };
        }
        if (args.length == 3 && args[0].equalsIgnoreCase("give")) {
            return filterByPrefix(
                    plugin.getItemRegistry().all().stream().map(c -> c.id()).collect(Collectors.toList()),
                    args[2]
            );
        }
        return List.of();
    }

    private static List<String> filterByPrefix(List<String> options, String prefix) {
        var result = new ArrayList<String>();
        for (String opt : options) {
            if (opt.toLowerCase().startsWith(prefix.toLowerCase())) result.add(opt);
        }
        return result;
    }
}
