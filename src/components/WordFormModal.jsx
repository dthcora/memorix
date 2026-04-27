import { useState } from 'react'
import { PART_OF_SPEECH } from '../data/sampleWords'

export default function WordFormModal({ word, onSave, onClose, theme: t }) {
  const [form, setForm] = useState(word || {
    word: "", pos: "noun", phonetic: "",
    definition: "", example: "", mnemonic: "", image: "",
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const isEdit = !!word;

  const Field = ({ label, fkey, placeholder, multiline }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 1.5, display: "block", marginBottom: 6 }}>
        {label}
      </label>
      {multiline ? (
        <textarea value={form[fkey] || ""} onChange={e => set(fkey, e.target.value)}
          placeholder={placeholder} rows={3}
          style={{ padding: "10px 14px", borderRadius: 10, background: t.surface2, border: `1px solid ${t.border}`, color: t.text, fontSize: 14, resize: "vertical", width: "100%", outline: "none", fontFamily: "inherit" }} />
      ) : (
        <input value={form[fkey] || ""} onChange={e => set(fkey, e.target.value)}
          placeholder={placeholder}
          style={{ padding: "10px 14px", borderRadius: 10, background: t.surface2, border: `1px solid ${t.border}`, color: t.text, fontSize: 14, width: "100%", outline: "none" }} />
      )}
    </div>
  );

  const canSave = form.word.trim() && form.definition.trim();

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 300, display: "grid", placeItems: "center", padding: 20 }}
      onClick={onClose}>
      <div style={{ background: t.surface, borderRadius: 20, padding: 28, width: "100%", maxWidth: 520, border: `1px solid ${t.border}`, maxHeight: "90vh", overflowY: "auto" }}
        onClick={e => e.stopPropagation()}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22 }}>
            {isEdit ? "Edit Word" : "Add New Word"}
          </h2>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, background: t.surface2, border: "none", cursor: "pointer", fontSize: 16, color: t.textMuted }}>✕</button>
        </div>

        <Field label="Word *"          fkey="word"       placeholder="e.g. Ephemeral" />
        <Field label="Phonetic"        fkey="phonetic"   placeholder="e.g. /ɪˈfem.ər.əl/" />
        <Field label="Definition *"    fkey="definition" placeholder="What does this word mean?" multiline />
        <Field label="Example"         fkey="example"    placeholder="Use the word in a sentence…" multiline />
        <Field label="Mnemonic"        fkey="mnemonic"   placeholder="A fun trick to remember…" multiline />

        {/* Part of speech */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 1.5, display: "block", marginBottom: 6 }}>
            Part of Speech
          </label>
          <select value={form.pos} onChange={e => set("pos", e.target.value)}
            style={{ padding: "10px 14px", borderRadius: 10, background: t.surface2, border: `1px solid ${t.border}`, color: t.text, fontSize: 14, width: "100%", outline: "none" }}>
            {PART_OF_SPEECH.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 12, borderRadius: 12, background: t.surface2, border: "none", color: t.text, fontWeight: 500, cursor: "pointer" }}>
            Cancel
          </button>
          <button onClick={() => canSave && onSave(form)}
            style={{ flex: 1, padding: 12, borderRadius: 12, border: "none", fontWeight: 600, cursor: canSave ? "pointer" : "not-allowed", background: canSave ? `linear-gradient(135deg, ${t.accent}, #ff4de8)` : t.border, color: canSave ? "#fff" : t.textMuted }}>
            {isEdit ? "Update" : "Save Word"}
          </button>
        </div>
      </div>
    </div>
  );
}