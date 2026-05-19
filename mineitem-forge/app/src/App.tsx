import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { EditorArea } from "./components/EditorArea";
import { PreviewPanel } from "./components/PreviewPanel";
import { useSelectedItem } from "./state/projectStore";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("general");
  const selectedItem = useSelectedItem();

  return (
    <div className="app-layout">
      <Sidebar />
      <EditorArea activeTab={activeTab} onTabChange={setActiveTab} />
      <PreviewPanel item={selectedItem} />
    </div>
  );
}
