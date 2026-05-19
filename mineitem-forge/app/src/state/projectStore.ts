import { create } from "zustand";
import type { Project } from "../types/project";
import type { CustomItem } from "../types/item";
import { createDefaultProject } from "../types/project";
import { createDefaultItem, ensureUid } from "../types/item";

interface ProjectStore {
  project: Project;
  /** Tracks item by uid — stable even while the business `id` is being edited. */
  selectedItemId: string | null;
  isDirty: boolean;

  // Item operations (all keyed by uid)
  setSelectedItem: (uid: string | null) => void;
  addItem: () => void;
  removeItem: (uid: string) => void;
  duplicateItem: (uid: string) => void;
  updateItem: (uid: string, patch: Partial<CustomItem>) => void;

  // Texture operations (keyed by uid)
  setTexture: (uid: string, base64: string) => void;
  removeTexture: (uid: string) => void;

  // Project-level operations
  newProject: () => void;
  loadProject: (project: Project) => void;
  markClean: () => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  project: createDefaultProject(),
  selectedItemId: null,
  isDirty: false,

  setSelectedItem: (uid) => set({ selectedItemId: uid }),

  addItem: () => {
    const { project } = get();
    let base = "new_item";
    let candidate = base;
    let counter = 1;
    while (project.items.some((it) => it.id === candidate)) {
      candidate = `${base}_${counter++}`;
    }
    const newItem = createDefaultItem(candidate);
    set({
      project: { ...project, items: [...project.items, newItem] },
      selectedItemId: newItem.uid,
      isDirty: true,
    });
  },

  removeItem: (uid) => {
    const { project, selectedItemId } = get();
    const items = project.items.filter((it) => it.uid !== uid);
    const textures = { ...project.textures };
    delete textures[uid];
    set({
      project: { ...project, items, textures },
      selectedItemId: selectedItemId === uid ? (items[0]?.uid ?? null) : selectedItemId,
      isDirty: true,
    });
  },

  duplicateItem: (uid) => {
    const { project } = get();
    const src = project.items.find((it) => it.uid === uid);
    if (!src) return;
    let candidate = `${src.id}_copy`;
    let counter = 1;
    while (project.items.some((it) => it.id === candidate)) {
      candidate = `${src.id}_copy${counter++}`;
    }
    const copy: CustomItem = { ...src, uid: crypto.randomUUID(), id: candidate };
    const textures = { ...project.textures };
    if (textures[uid]) textures[copy.uid] = textures[uid];
    set({
      project: { ...project, items: [...project.items, copy], textures },
      selectedItemId: copy.uid,
      isDirty: true,
    });
  },

  updateItem: (uid, patch) => {
    const { project } = get();
    const items = project.items.map((it) =>
      it.uid === uid ? { ...it, ...patch } : it
    );
    // No need to migrate texture keys or selectedItemId — both use uid, which never changes.
    set({
      project: { ...project, items },
      isDirty: true,
    });
  },

  setTexture: (uid, base64) => {
    const { project } = get();
    set({
      project: { ...project, textures: { ...project.textures, [uid]: base64 } },
      isDirty: true,
    });
  },

  removeTexture: (uid) => {
    const { project } = get();
    const textures = { ...project.textures };
    delete textures[uid];
    set({ project: { ...project, textures }, isDirty: true });
  },

  newProject: () => {
    set({ project: createDefaultProject(), selectedItemId: null, isDirty: false });
  },

  loadProject: (project) => {
    // Migrate old items that lack a uid (backward compat with saved .mifproj.json files).
    const items = project.items.map(ensureUid);
    const migratedProject = { ...project, items };
    set({
      project: migratedProject,
      selectedItemId: items[0]?.uid ?? null,
      isDirty: false,
    });
  },

  markClean: () => set({ isDirty: false }),
}));

/** Convenience selector: the currently selected item (or null). */
export function useSelectedItem() {
  return useProjectStore((s) =>
    s.selectedItemId
      ? s.project.items.find((it) => it.uid === s.selectedItemId) ?? null
      : null
  );
}
