import React, { useState } from "react";
import { useChecklistStore } from "./store";

function Section({ s }) {
  const toggle = useChecklistStore(state => state.toggle);
  const addItem = useChecklistStore(state => state.addItem);
  const deleteItem = useChecklistStore(state => state.deleteItem);

  const [newText, setNewText] = useState("");
  const [expanded, setExpanded] = useState(true);

  const doneCount = s.items.filter(it => it.done).length;
  const progress = s.items.length ? Math.round((doneCount / s.items.length) * 100) : 0;

  return (
    <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, background: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>{s.title}</h3>
          <div style={{ fontSize: 12, color: "#6b7280" }}>{s.items.length} tasks • {progress}%</div>
        </div>
        <div>
          <button onClick={() => setExpanded(e => !e)} style={{ padding: "6px 8px" }}>{expanded ? "Collapse" : "Expand"}</button>
        </div>
      </div>

      <div style={{ height: 8, background: "#e6eef2", borderRadius: 6, marginTop: 10, overflow: "hidden" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: "#10b981" }} />
      </div>

      {expanded && (
        <>
          <div style={{ marginTop: 12 }}>
            {s.items.map(it => (
              <div key={it.id} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: 8, borderRadius: 6, marginBottom: 8, background: "#fafafa" }}>
                <input type="checkbox" checked={it.done} onChange={() => toggle(s.id, it.id)} />
                <div style={{ flex: 1 }}>
                  <div style={{ textDecoration: it.done ? "line-through" : "none" }}>{it.text}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{it.id}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => deleteItem(s.id, it.id)} style={{ border: "none", background: "transparent", color: "#ef4444", cursor: "pointer" }}>Delete</button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input value={newText} onChange={e => setNewText(e.target.value)} placeholder="Add new step..." style={{ flex: 1, padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
            <button onClick={() => { if (newText.trim()) { addItem(s.id, newText.trim()); setNewText(""); } }} style={{ padding: "8px 12px" }}>Add</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const title = useChecklistStore(state => state.title);
  const meta = useChecklistStore(state => state.meta);
  const sections = useChecklistStore(state => state.sections);
  const resetToDefault = useChecklistStore(state => state.resetToDefault);
  const exportJSON = useChecklistStore(state => state.exportJSON);
  const importJSON = useChecklistStore(state => state.importJSON);

  const overallDone = sections.reduce((acc, s) => acc + s.items.filter(i => i.done).length, 0);
  const overallTotal = sections.reduce((acc, s) => acc + s.items.length, 0);
  const overallProgress = overallTotal ? Math.round((overallDone / overallTotal) * 100) : 0;

  function handleImport(file) {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed && parsed.sections) {
          importJSON(parsed);
          alert("Import successful");
        } else {
          alert("Invalid file format");
        }
      } catch {
        alert("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div style={{ fontFamily: "Inter, Arial, sans-serif", background: "#f3f4f6", minHeight: "100vh", padding: 20 }}>
      <div style={{ maxWidth: 1100, margin: "auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0 }}>{title}</h1>
            <div style={{ color: "#6b7280", marginTop: 6 }}>Owner: {meta.owner} • Created: {new Date(meta.created).toLocaleDateString()}</div>
            <div style={{ marginTop: 8 }}>
              <strong>Overall Progress:</strong> {overallProgress}% • <small>{overallDone}/{overallTotal} tasks done</small>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { const json = exportJSON(); const blob = new Blob([json], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "dmas_checklist_export.json"; a.click(); URL.revokeObjectURL(url); }} style={{ padding: "8px 12px" }}>Export</button>

            <label style={{ padding: "8px 12px", background: "#fff", borderRadius: 6, border: "1px solid #e5e7eb", cursor: "pointer" }}>
              Import
              <input type="file" accept="application/json" style={{ display: "none" }} onChange={e => handleImport(e.target.files[0])} />
            </label>

            <button onClick={() => { if (confirm("Reset to default checklist?")) resetToDefault(); }} style={{ padding: "8px 12px", background: "#ffe4e6", borderRadius: 6 }}>Reset</button>
          </div>
        </header>

        <main style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {sections.map(s => <Section key={s.id} s={s} />)}
        </main>

        <footer style={{ marginTop: 20, color: "#6b7280" }}>
          Tip: Record a 60–90s demo video at the end of every sprint and attach it to your project README. Use Export to attach a snapshot to job applications.
        </footer>
      </div>
    </div>
  );
}
