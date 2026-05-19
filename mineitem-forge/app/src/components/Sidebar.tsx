import { open, save } from "@tauri-apps/plugin-dialog";
import { useProjectStore } from "../state/projectStore";
import { getRarityColor } from "../data/rarities";
import { saveProjectToFile, loadProjectFromFile } from "../export/buildPackage";
import type { Project } from "../types/project";

export function Sidebar() {
  const { project, selectedItemId, addItem, removeItem, duplicateItem, setSelectedItem, newProject, loadProject, markClean } =
    useProjectStore();

  async function handleSave() {
    const path = await save({ filters: [{ name: "MIF Project", extensions: ["mifproj.json"] }] });
    if (!path) return;
    await saveProjectToFile(project, path);
    markClean();
  }

  async function handleLoad() {
    const path = await open({ filters: [{ name: "MIF Project", extensions: ["mifproj.json", "json"] }], multiple: false });
    if (!path || typeof path !== "string") return;
    const data = await loadProjectFromFile(path);
    const loaded: Project = { meta: data.meta, items: data.items, textures: {} };
    loadProject(loaded);
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">Item Studio</div>

      <div className="sidebar-actions">
        <button className="btn btn-primary btn-full btn-sm" onClick={addItem}>+ New Item</button>
        <div style={{ display: "flex", gap: 4 }}>
          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={handleSave}>Save</button>
          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={handleLoad}>Load</button>
          <button className="btn btn-ghost btn-sm" onClick={newProject} title="New project">New</button>
        </div>
      </div>

      <div className="item-list">
        {project.items.length === 0 && (
          <p style={{ color: "var(--text-muted)", fontSize: 12, textAlign: "center", marginTop: 20 }}>
            No items yet.<br />Click "+ New Item".
          </p>
        )}
        {project.items.map((item) => (
          <div
            key={item.uid}
            className={`item-list-entry${selectedItemId === item.uid ? " active" : ""}`}
            onClick={() => setSelectedItem(item.uid)}
          >
            <span
              className="item-rarity-dot"
              style={{ background: getRarityColor(item.rarity) }}
            />
            <span className="item-id">{item.id || <em style={{ color: "var(--danger)", fontStyle: "normal" }}>⚠ empty id</em>}</span>
            <span className="item-entry-actions">
              <button
                className="btn-icon"
                title="Duplicate"
                onClick={(e) => { e.stopPropagation(); duplicateItem(item.uid); }}
              >⧉</button>
              <button
                className="btn-icon"
                title="Delete"
                style={{ color: "var(--danger)" }}
                onClick={(e) => { e.stopPropagation(); removeItem(item.uid); }}
              >✕</button>
            </span>
          </div>
        ))}
      </div>

      <div style={{ padding: 8, borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--text-muted)" }}>
        {project.items.length} item{project.items.length !== 1 ? "s" : ""} · {project.meta.name}
      </div>
    </aside>
  );
}
