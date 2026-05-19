import { invoke } from "@tauri-apps/api/core";
import type { Project } from "../types/project";
import type { CustomItem } from "../types/item";
import { validateItemList } from "../utils/validation";

export interface ExportResult {
  success: boolean;
  message: string;
  errors?: string[];
}

/**
 * Builds and saves a MineItemPack.zip to the given output path.
 * All heavy I/O (zip assembly, file writing) is done in the Rust backend.
 */
export async function exportPack(project: Project, outputPath: string): Promise<ExportResult> {
  // --- Validation ---
  const validationErrors = validateItemList(project.items);
  if (validationErrors.length > 0) {
    return {
      success: false,
      message: "Validation failed. Fix the following errors before exporting:",
      errors: validationErrors.map((e) => `${e.field}: ${e.message}`),
    };
  }

  if (project.items.length === 0) {
    return { success: false, message: "No items in project. Add at least one item." };
  }

  // --- Build pack.json (project metadata + item list) ---
  const packJson = JSON.stringify(
    {
      name: project.meta.name,
      version: project.meta.version,
      author: project.meta.author,
      description: project.meta.description,
      items: project.items.map((it) => it.id),
      generated_at: new Date().toISOString(),
    },
    null,
    2
  );

  // --- Build per-item JSON entries (strip internal uid — plugin uses id only) ---
  const itemEntries = project.items.map((it: CustomItem) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { uid: _uid, ...exportItem } = it;
    return { id: it.id, json: JSON.stringify(exportItem, null, 2) };
  });

  // --- Build texture entries (keyed by uid in memory, keyed by id in the ZIP) ---
  const textureEntries = project.items
    .filter((it) => project.textures[it.uid])
    .map((it) => ({
      item_id: it.id,
      data_base64: project.textures[it.uid],
    }));

  // --- Invoke Rust command ---
  try {
    const result = await invoke<string>("export_pack", {
      request: {
        project_json: packJson,
        items: itemEntries,
        textures: textureEntries,
        output_path: outputPath,
      },
    });
    return { success: true, message: result };
  } catch (err) {
    return { success: false, message: String(err) };
  }
}

/** Saves the project to a .mifproj.json file (items + meta, no binary textures). */
export async function saveProjectToFile(project: Project, path: string): Promise<void> {
  const content = JSON.stringify(
    { meta: project.meta, items: project.items },
    null,
    2
  );
  await invoke("save_project", { path, content });
}

/** Loads a project from a .mifproj.json file. */
export async function loadProjectFromFile(path: string): Promise<{ meta: Project["meta"]; items: Project["items"] }> {
  const raw = await invoke<string>("load_project", { path });
  return JSON.parse(raw);
}
