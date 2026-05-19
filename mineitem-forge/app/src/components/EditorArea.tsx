import { useSelectedItem } from "../state/projectStore";
import { GeneralTab } from "../pages/GeneralTab";
import { TextureTab } from "../pages/TextureTab";
import { StatsTab } from "../pages/StatsTab";
import { EnchantsTab } from "../pages/EnchantsTab";
import { EffectsTab } from "../pages/EffectsTab";
import { ExportTab } from "../pages/ExportTab";

const TABS = [
  { id: "general",  label: "General" },
  { id: "texture",  label: "Texture" },
  { id: "stats",    label: "Stats" },
  { id: "enchants", label: "Enchants" },
  { id: "effects",  label: "Effects" },
  { id: "export",   label: "Export" },
];

interface Props {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function EditorArea({ activeTab, onTabChange }: Props) {
  const item = useSelectedItem();

  return (
    <main className="editor-area">
      <div className="editor-tabs">
        {TABS.map((t) => (
          <div
            key={t.id}
            className={`editor-tab${activeTab === t.id ? " active" : ""}`}
            onClick={() => onTabChange(t.id)}
          >
            {t.label}
          </div>
        ))}
      </div>

      <div className="editor-content">
        {!item && activeTab !== "export" ? (
          <div className="empty-state">
            <h2>No item selected</h2>
            <p>Create a new item in the sidebar to start editing.</p>
          </div>
        ) : (
          <>
            {activeTab === "general"  && item && <GeneralTab item={item} />}
            {activeTab === "texture"  && item && <TextureTab item={item} />}
            {activeTab === "stats"    && item && <StatsTab item={item} />}
            {activeTab === "enchants" && item && <EnchantsTab item={item} />}
            {activeTab === "effects"  && item && <EffectsTab item={item} />}
            {activeTab === "export"   && <ExportTab />}
          </>
        )}
      </div>
    </main>
  );
}
