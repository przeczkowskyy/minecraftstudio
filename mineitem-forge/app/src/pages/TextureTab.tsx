import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { useProjectStore } from "../state/projectStore";
import type { CustomItem } from "../types/item";

interface Props { item: CustomItem; }

export function TextureTab({ item }: Props) {
  const { setTexture, removeTexture, project } = useProjectStore();
  const textureData = project.textures[item.id];

  async function handleImport() {
    const path = await open({
      filters: [{ name: "PNG Image", extensions: ["png"] }],
      multiple: false,
    });
    if (!path || typeof path !== "string") return;
    try {
      const base64 = await invoke<string>("read_texture_as_base64", { path });
      setTexture(item.id, base64);
      // Also update the texture filename on the item.
      const filename = path.split(/[\\/]/).pop() ?? `${item.id}.png`;
      useProjectStore.getState().updateItem(item.id, { texture: filename });
    } catch (err) {
      alert(`Failed to load texture: ${err}`);
    }
  }

  function handleRemove() {
    removeTexture(item.id);
    useProjectStore.getState().updateItem(item.id, { texture: undefined });
  }

  return (
    <div>
      <div className="section-title">Texture</div>

      <div className="card">
        {textureData ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
            <img
              src={`data:image/png;base64,${textureData}`}
              alt="texture preview"
              style={{ imageRendering: "pixelated", width: 128, height: 128, border: "1px solid var(--border)", borderRadius: 4 }}
            />
            <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              File: <strong>{item.texture ?? "unknown"}</strong>
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={handleImport}>Replace</button>
              <button className="btn btn-danger btn-sm" onClick={handleRemove}>Remove</button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No texture selected.</p>
            <button className="btn btn-primary btn-sm" style={{ width: "fit-content" }} onClick={handleImport}>
              Import PNG Texture
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ fontSize: 12, color: "var(--text-secondary)" }}>
        <p><strong>How textures work:</strong></p>
        <p style={{ marginTop: 6 }}>
          When you export the pack, textures are placed in:
        </p>
        <ul style={{ marginLeft: 16, marginTop: 6, lineHeight: 1.8 }}>
          <li><code>textures/{"{"}item_id{"}"}.png</code></li>
          <li><code>resourcepack/assets/minecraft/textures/item/{"{"}item_id{"}"}.png</code></li>
        </ul>
        <p style={{ marginTop: 6 }}>
          The plugin reads the <code>custom_model_data</code> value to override the base item's model with your texture.
          Install the resource pack on your server to make textures visible to players.
        </p>
      </div>
    </div>
  );
}
