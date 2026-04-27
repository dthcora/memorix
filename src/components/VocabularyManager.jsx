import { useState } from 'react'

export default function VocabularyManager({ words, onEdit, onDelete, onAdd, theme: t }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmId, setConfirmId] = useState(null);

  const filtered = words.filter(w =>
    (filter === "all" || w.pos === filter) &&
    (w.word.toLowerCase().includes(search.toLowerCase()) ||
     w.definition.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 26 }}>Vocabulary</h1>
          <p style={{ color: t.textMuted, fontSize: 14 }}>{words.length} words in your collection</p>
        </div>
        <button onClick={onAdd} style={{
          background: `linear-gradient(135deg, ${t.accent}, #ff4de8)`,
          color: "#fff", padding: "10px 20px", borderRadius: 12,
          border: "none", fontWeight: 600, fontSize: 14, cursor: "pointer",
          boxShadow: `0 4px 16px ${t.accentGlow}`,
        }}>+ Add Word</button>
      </div>

      {/* Search & filter */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search words…"
          style={{ flex: 1, padding: "10px 16px", borderRadius: 10, background: t.surface, border: `1px solid ${t.border}`, color: t.text, fontSize: 14, outline: "none" }} />
        <select value={filter} onChange={e => setFilter(e.target.value)}
          style={{ width: 140, padding: "10px 14px", borderRadius: 10, background: t.surface, border: `1px solid ${t.border}`, color: t.text, fontSize: 14, outline: "none" }}>
          <option value="all">All types</option>
          {["noun","verb","adjective","adverb","phrase","idiom"].map(p =>
            <option key={p} value={p}>{p}</option>
          )}
        </select>
      </div>

      {/* Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
        {filtered.map(w => (
          <div key={w.id} style={{ background: t.cardBg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 20, transition: "transform .2s" }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
            onMouseLeave={e => e.currentTarget.style.transform = ""}>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18 }}>{w.word}</div>
                <div style={{ color: t.textMuted, fontSize: 12 }}>{w.phonetic}</div>
              </div>
              <span style={{ background: `${t.accent}22`, color: t.accent, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, height: "fit-content" }}>
                {w.pos}
              </span>
            </div>

            <p style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 8 }}>{w.definition}</p>
            {w.example  && <p style={{ color: t.textMuted, fontSize: 12, fontStyle: "italic", marginBottom: 8 }}>"{w.example}"</p>}
            {w.mnemonic && <div style={{ background: `${t.accent}11`, borderRadius: 8, padding: "7px 10px", fontSize: 12, color: t.accent, marginBottom: 12 }}>💡 {w.mnemonic}</div>}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#fbbf24" }}>⭐ {w.xp} XP · {w.reviewCount} reviews</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => onEdit(w)} style={{ padding: "5px 10px", borderRadius: 8, background: t.surface2, border: "none", color: t.textMuted, cursor: "pointer" }}>✏️</button>
                <button onClick={() => setConfirmId(w.id)} style={{ padding: "5px 10px", borderRadius: 8, background: "#ef444422", border: "none", color: "#ef4444", cursor: "pointer" }}>🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: t.textMuted }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
          <p>No words found. Try adding some!</p>
        </div>
      )}

      {/* Confirm delete */}
      {confirmId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 200, display: "grid", placeItems: "center" }}
          onClick={() => setConfirmId(null)}>
          <div style={{ background: t.surface, borderRadius: 16, padding: 28, width: 300, border: `1px solid ${t.border}` }}
            onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", marginBottom: 8 }}>Delete word?</h3>
            <p style={{ color: t.textMuted, fontSize: 14, marginBottom: 20 }}>This cannot be undone.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setConfirmId(null)} style={{ flex: 1, padding: 10, borderRadius: 10, background: t.surface2, border: "none", color: t.text, cursor: "pointer" }}>Cancel</button>
              <button onClick={() => { onDelete(confirmId); setConfirmId(null); }} style={{ flex: 1, padding: 10, borderRadius: 10, background: "#ef4444", border: "none", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}