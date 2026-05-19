import { useState } from "react";
import { save } from "@tauri-apps/plugin-dialog";
import { useProjectStore } from "../state/projectStore";
import { exportPack } from "../export/buildPackage";
import { validateItemList } from "../utils/validation";

export function ExportTab() {
  const { project } = useProjectStore();
  const [log, setLog] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);

  const validationErrors = validateItemList(project.items);

  async function handleExport() {
    const path = await save({
      defaultPath: `${project.meta.name.replace(/\s+/g, "_")}.zip`,
      filters: [{ name: "MineItem Pack", extensions: ["zip"] }],
    });
    if (!path) return;

    setExporting(true);
    setLog(["Starting export..."]);

    const result = await exportPack(project, path);
    if (result.success) {
      setLog(["✓ " + result.message]);
    } else {
      setLog([
        "✗ " + result.message,
        ...(result.errors ?? []).map((e) => "  • " + e),
      ]);
    }
    setExporting(false);
  }

  return (
    <div>
      <div className="section-title">Export Pack</div>

      {/* Project metadata */}
      <div className="card">
        <div className="section-title">Pack Metadata</div>
        <ProjectMetaFields />
      </div>

      {/* Validation summary */}
      {validationErrors.length > 0 && (
        <div className="error-list">
          <p style={{ color: "var(--danger)", fontWeight: 600, marginBottom: 6 }}>
            {validationErrors.length} validation error{validationErrors.length !== 1 ? "s" : ""} — fix before exporting:
          </p>
          <ul>
            {validationErrors.map((e, i) => (
              <li key={i}>{e.field}: {e.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Export button */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <button
          className="btn btn-primary"
          onClick={handleExport}
          disabled={exporting || project.items.length === 0}
        >
          {exporting ? "Exporting…" : "Export MineItemPack.zip"}
        </button>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {project.items.length} item{project.items.length !== 1 ? "s" : ""} will be included
        </span>
      </div>

      {/* Export log */}
      {log.length > 0 && (
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: 6, padding: 12 }}>
          <div className="section-title">Export Log</div>
          {log.map((line, i) => (
            <p key={i} style={{
              fontSize: 12,
              fontFamily: "monospace",
              color: line.startsWith("✓") ? "var(--success)" : line.startsWith("✗") ? "var(--danger)" : "var(--text-secondary)",
            }}>
              {line}
            </p>
          ))}
        </div>
      )}

      {/* ZIP structure docs */}
      <div className="card" style={{ marginTop: 16, fontSize: 12, color: "var(--text-secondary)" }}>
        <div className="section-title">Output ZIP Structure</div>
        <pre style={{ fontFamily: "monospace", lineHeight: 1.8, color: "var(--text-muted)" }}>{`MineItemPack.zip
  pack.json                  ← pack metadata + item list
  items/
    <item_id>.json           ← one file per item
  textures/
    <item_id>.png            ← item textures
  resourcepack/
    pack.mcmeta
    assets/minecraft/textures/item/<item_id>.png`}</pre>
        <p style={{ marginTop: 8 }}>
          Drop the ZIP into <code>plugins/MineItemForge/imports/</code> on your server, then run <code>/mif import {"<filename>"}</code>.
        </p>
      </div>
    </div>
  );
}

function ProjectMetaFields() {
  const { project, loadProject } = useProjectStore();
  const upd = (patch: Partial<typeof project.meta>) =>
    loadProject({ ...project, meta: { ...project.meta, ...patch } });

  return (
    <div>
      <div className="form-row">
        <div className="form-group">
          <label>Pack Name</label>
          <input value={project.meta.name} onChange={(e) => upd({ name: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Version</label>
          <input value={project.meta.version} onChange={(e) => upd({ version: e.target.value })} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Author</label>
          <input value={project.meta.author} onChange={(e) => upd({ author: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Description</label>
          <input value={project.meta.description} onChange={(e) => upd({ description: e.target.value })} />
        </div>
      </div>
    </div>
  );
}
