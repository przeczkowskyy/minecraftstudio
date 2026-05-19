package com.mineitemforge.util;

import com.mineitemforge.MineItemForgePlugin;
import org.bukkit.plugin.java.JavaPlugin;

import java.util.logging.Logger;

public final class MifLogger {

    private static Logger logger;
    private static boolean debug = false;

    public static void init(MineItemForgePlugin plugin) {
        logger = plugin.getLogger();
        debug = plugin.getConfig().getBoolean("debug", false);
    }

    public static void info(String msg)  { logger.info(msg); }
    public static void warn(String msg)  { logger.warning(msg); }
    public static void severe(String msg){ logger.severe(msg); }

    public static void debug(String msg) {
        if (debug) logger.info("[DEBUG] " + msg);
    }

    private MifLogger() {}
}
