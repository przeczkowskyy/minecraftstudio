import type { CustomItem } from "./item";

export interface ProjectMeta {
  name: string;
  version: string;
  author: string;
  description: string;
}

export interface Project {
  meta: ProjectMeta;
  items: CustomItem[];
  /** Map of item_id → base64-encoded PNG (stored in memory, not in JSON export) */
  textures: Record<string, string>;
}

export function createDefaultProject(): Project {
  return {
    meta: {
      name: "My Item Pack",
      version: "1.0.0",
      author: "",
      description: "",
    },
    items: [],
    textures: {},
  };
}

/** Shape saved to disk (.mifproj.json) — textures are separate blobs. */
export interface ProjectFile {
  meta: ProjectMeta;
  items: CustomItem[];
}
