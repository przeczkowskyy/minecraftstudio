import { create } from "zustand";
import type { Project } from "../types/project";
import type { CustomItem } from "../types/item";
import { createDefaultProject } from "../types/project";
import { createDefaultItem } from "../types/item";

interface ProjectStore {
  project: Project;
  selectedItemId: string | null;
  isDirty: boolean;

  // Item operations
  setSelectedItem: (id: string | null) => void;
  addItem: () => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;
  updateItem: (id: string, patch: Partial<CustomItem>) => void;

  // Texture operations
  setTexture: (itemId: string, base64: string) => void;
  removeTexture: (itemId: string) => void;

  // Project-level operations
  newProject: () => void;
  loadProject: (project: Project) => void;
  markClean: () => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  project: createDefaultProject(),
  selectedItemId: null,
  isDirty: false,

  setSelectedItem: (id) => set({ selectedItemId: id }),

  addItem: () => {
    const { project } = get();
    // Generate a unique id
    let base = "new_item";
    let candidate = base;
    let counter = 1;
    while (project.items.some((it) => it.id === candidate)) {
      candidate = `${base}_${counter++}`;
    }
    const newItem = createDefaultItem(candidate);
    set({
      project: { ...project, items: [...project.items, newItem] },
      selectedItemId: newItem.id,
      isDirty: true,
    });
  },

  removeItem: (id) => {
    const { project, selectedItemId } = get();
    const items = project.items.filter((it) => it.id !== id);
    const textures = { ...project.textures };
    delete textures[id];
    set({
      project: { ...project, items, textures },
      selectedItemId: selectedItemId === id ? (items[0]?.id ?? null) : selectedItemId,
      isDirty: true,
    });
  },

  duplicateItem: (id) => {
    const { project } = get();
    const src = project.items.find((it) => it.id === id);
    if (!src) return;
    let candidate = `${src.id}_copy`;
    let counter = 1;
    while (project.items.some((it) => it.id === candidate)) {
      candidate = `${src.id}_copy${counter++}`;
    }
    const copy: CustomItem = { ...src, id: candidate };
    const textures = { ...project.textures };
    if (textures[id]) textures[candidate] = textures[id];
    set({
      project: { ...project, items: [...project.items, copy], textures },
      selectedItemId: candidate,
      isDirty: true,
    });
  },

  updateItem: (id, patch) => {
    const { project } = get();
    const items = project.items.map((it) =>
      it.id === id ? { ...it, ...patch } : it
    );
    // If the id changed, migrate texture key as well.
    const textures = { ...project.textures };
    const newId = (patch as Partial<CustomItem>).id;
    if (newId && newId !== id && textures[id]) {
      textures[newId] = textures[id];
      delete textures[id];
    }
    set({
      project: { ...project, items, textures },
      selectedItemId: newId && newId !== id ? newId : get().selectedItemId,
      isDirty: true,
    });
  },

  setTexture: (itemId, base64) => {
    const { project } = get();
    set({
      project: { ...project, textures: { ...project.textures, [itemId]: base64 } },
      isDirty: true,
    });
  },

  removeTexture: (itemId) => {
    const { project } = get();
    const textures = { ...project.textures };
    delete textures[itemId];
    set({ project: { ...project, textures }, isDirty: true });
  },

  newProject: () => {
    set({ project: createDefaultProject(), selectedItemId: null, isDirty: false });
  },

  loadProject: (project) => {
    set({
      project,
      selectedItemId: project.items[0]?.id ?? null,
      isDirty: false,
    });
  },

  markClean: () => set({ isDirty: false }),
}));

/** Convenience selector: the currently selected item (or null). */
export function useSelectedItem() {
  return useProjectStore((s) =>
    s.selectedItemId ? s.project.items.find((it) => it.id === s.selectedItemId) ?? null : null
  );
}
