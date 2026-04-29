import { useState } from 'react'

const POS_COLORS = {
  noun:      { bg: "#3b82f611", border: "#3b82f644", text: "#60a5fa" },
  verb:      { bg: "#22c55e11", border: "#22c55e44", text: "#4ade80" },
  adjective: { bg: "#f59e0b11", border: "#f59e0b44", text: "#fbbf24" },
  adverb:    { bg: "#ec489911", border: "#ec489944", text: "#f472b6" },
  phrase:    { bg: "#8b5cf611", border: "#8b5cf644", text: "#a78bfa" },
  idiom:     { bg: "#06b6d411", border: "#06b6d444", text: "#22d3ee" },
}
const getPOS = (pos = "noun") => POS_COLORS[pos] || POS_COLORS.noun

export default function VocabularyManager({ words, onEdit, onDelete, onAdd, theme: t }) {
  const [search,    setSearch]    = useState("")
  const [filter,    setFilter]    = useState("all")
  const [confirmId, setConfirmId] = useState(null)
  const [view,      setView]      = useState("grid") // "grid" | "list"

  const filtered = words.filter(w =>
    (filter === "all" || w.pos === filter) &&
    (w.word.toLowerCase().includes(search.toLowerCase()) ||
     w.definition.toLowerCase().includes(search.toLowerCase()))
  )

  const posCount = {}
  words.forEach(w => { posCount[w.pos] = (posCount[w.pos] || 0) + 1 })

  return (
    <div style={{ maxWidth: 980, margin: "0 auto" }}>

      {/* ── Header ─────────────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 28, letterSpacing: "-0.5px" }}>
            My Vocabulary
          </h1>
          <p style={{ color: t.textMuted, fontSize: 14, marginTop: 4 }}>
            {words.length} words · {words.filter(w => w.reviewCount >= 3).length} mastered
          </p>
        </div>
        <button onClick={onAdd} style={{
          display: "flex", alignItems: "center", gap: 8,
          background: `linear-gradient(135deg, ${t.accent} 0%, #e040fb 100%)`,
          color: "#fff", padding: "11px 22px", borderRadius: 14,
          border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer",
          boxShadow: `0 4px 20px ${t.accentGlow}`,
          fontFamily: "'Syne',sans-serif", letterSpacing: "0.3px",
          transition: "transform .15s, box-shadow .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 28px ${t.accentGlow}` }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = `0 4px 20px ${t.accentGlow}` }}
        >
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Add / Search Word
        </button>
      </div>

      {/* ── POS filter pills ────────────────────────────── */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {["all", "noun", "verb", "adjective", "adverb", "phrase", "idiom"].map(p => {
          const active = filter === p
          const col = p === "all" ? { bg: `${t.accent}22`, border: `${t.accent}55`, text: t.accentLight } : getPOS(p)
          return (
            <button key={p} onClick={() => setFilter(p)} style={{
              padding: "6px 16px", borderRadius: 20, fontSize: 13, fontWeight: active ? 700 : 400,
              background: active ? col.bg : "transparent",
              border: `1.5px solid ${active ? col.border : t.border}`,
              color: active ? col.text : t.textMuted, cursor: "pointer", transition: "all .15s",
            }}>
              {p === "all" ? `All (${words.length})` : `${p} ${posCount[p] ? `(${posCount[p]})` : ""}`}
            </button>
          )
        })}

        {/* View toggle */}
        <div style={{ marginLeft: "auto", display: "flex", gap: 4, background: t.surface2, borderRadius: 10, padding: 4 }}>
          {[
            { id: "grid", icon: "⊞" },
            { id: "list", icon: "≡" },
          ].map(v => (
            <button key={v.id} onClick={() => setView(v.id)} style={{
              width: 32, height: 32, borderRadius: 7, border: "none", fontSize: 16,
              background: view === v.id ? t.surface : "transparent",
              color: view === v.id ? t.accentLight : t.textMuted, cursor: "pointer",
              boxShadow: view === v.id ? "0 1px 4px rgba(0,0,0,.15)" : "none",
            }}>{v.icon}</button>
          ))}
        </div>
      </div>

      {/* ── Search bar ──────────────────────────────────── */}
      <div style={{ position: "relative", marginBottom: 24 }}>
        <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: t.textMuted, pointerEvents: "none" }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search words or definitions…"
          style={{
            width: "100%", padding: "12px 16px 12px 42px", borderRadius: 12,
            background: t.surface, border: `1.5px solid ${search ? t.accent : t.border}`,
            color: t.text, fontSize: 14, outline: "none",
            transition: "border-color .2s",
          }} />
        {search && (
          <button onClick={() => setSearch("")} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 18 }}>×</button>
        )}
      </div>

      {/* ── Word grid / list ────────────────────────────── */}
      {view === "grid" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: 16 }}>
          {filtered.map((w, i) => <WordCard key={w.id} word={w} onEdit={onEdit} onDelete={setConfirmId} theme={t} idx={i} />)}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((w, i) => <WordRow key={w.id} word={w} onEdit={onEdit} onDelete={setConfirmId} theme={t} idx={i} />)}
        </div>
      )}

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "70px 20px" }}>
          <div style={{ fontSize: 56, marginBottom: 14 }}>📭</div>
          <p style={{ color: t.textMuted, fontSize: 16 }}>
            {search ? `No results for "${search}"` : "No words yet — add your first one!"}
          </p>
        </div>
      )}

      {/* ── Confirm delete ──────────────────────────────── */}
      {confirmId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.65)", zIndex: 400, display: "grid", placeItems: "center" }}
          onClick={() => setConfirmId(null)}>
          <div style={{ background: t.surface, borderRadius: 18, padding: 28, width: 320, border: `1px solid ${t.border}`, boxShadow: "0 24px 64px rgba(0,0,0,.4)" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 40, marginBottom: 12, textAlign: "center" }}>🗑️</div>
            <h3 style={{ fontFamily: "'Syne',sans-serif", marginBottom: 8, textAlign: "center" }}>Delete this word?</h3>
            <p style={{ color: t.textMuted, fontSize: 14, marginBottom: 24, textAlign: "center" }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setConfirmId(null)} style={{ flex: 1, padding: "11px", borderRadius: 11, background: t.surface2, border: "none", color: t.text, fontWeight: 500, cursor: "pointer" }}>Cancel</button>
              <button onClick={() => { onDelete(confirmId); setConfirmId(null) }} style={{ flex: 1, padding: "11px", borderRadius: 11, background: "#ef4444", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Word Card (grid view) ─────────────────────────────────────────────────────
function WordCard({ word: w, onEdit, onDelete, theme: t, idx }) {
  const col = getPOS(w.pos)
  const mastered = w.reviewCount >= 3

  return (
    <div style={{
      background: t.cardBg, border: `1px solid ${t.border}`, borderRadius: 18,
      padding: "20px", display: "flex", flexDirection: "column", gap: 0,
      transition: "transform .2s, box-shadow .2s",
      animation: `slideIn .35s ease ${idx * 0.04}s both`,
      position: "relative", overflow: "hidden",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 36px rgba(0,0,0,.18)" }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "" }}
    >
      {/* Mastered badge */}
      {mastered && (
        <div style={{ position: "absolute", top: 14, right: 14, background: "#22c55e22", border: "1px solid #22c55e55", borderRadius: 20, padding: "2px 10px", fontSize: 11, color: "#4ade80", fontWeight: 600 }}>
          ✓ Mastered
        </div>
      )}

      {/* Word + POS */}
      <div style={{ marginBottom: 10, paddingRight: mastered ? 80 : 0 }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, letterSpacing: "-0.3px", marginBottom: 2 }}>{w.word}</div>
        {w.phonetic && <div style={{ color: t.textMuted, fontSize: 13 }}>{w.phonetic}</div>}
      </div>

      <span style={{ display: "inline-flex", alignSelf: "flex-start", background: col.bg, border: `1px solid ${col.border}`, color: col.text, padding: "3px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
        {w.pos}
      </span>

      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: t.text, marginBottom: 8, flex: 1 }}>{w.definition}</p>

      {w.example && (
        <p style={{ fontSize: 12, color: t.textMuted, fontStyle: "italic", marginBottom: 10, lineHeight: 1.5 }}>
          "{w.example}"
        </p>
      )}

      {w.mnemonic && (
        <div style={{ background: `${t.accent}0d`, border: `1px solid ${t.accent}22`, borderRadius: 10, padding: "8px 12px", fontSize: 12, color: t.accentLight, marginBottom: 12, lineHeight: 1.5 }}>
          💡 {w.mnemonic}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${t.border}` }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "#fbbf24", fontWeight: 600 }}>⭐ {w.xp} XP</span>
          <span style={{ fontSize: 12, color: t.textMuted }}>· {w.reviewCount} reviews</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <IconBtn onClick={() => onEdit(w)} bg={t.surface2} color={t.textMuted} label="✏️" />
          <IconBtn onClick={() => onDelete(w.id)} bg="#ef444418" color="#ef4444" label="🗑️" />
        </div>
      </div>
    </div>
  )
}

// ── Word Row (list view) ──────────────────────────────────────────────────────
function WordRow({ word: w, onEdit, onDelete, theme: t }) {
  const col = getPOS(w.pos)
  return (
    <div style={{
      background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14,
      padding: "14px 18px", display: "flex", alignItems: "center", gap: 16,
      transition: "border-color .2s",
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = `${t.accent}44`}
      onMouseLeave={e => e.currentTarget.style.borderColor = t.border}
    >
      <div style={{ minWidth: 140 }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16 }}>{w.word}</div>
        <div style={{ fontSize: 12, color: t.textMuted }}>{w.phonetic}</div>
      </div>
      <span style={{ background: col.bg, border: `1px solid ${col.border}`, color: col.text, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: "uppercase", whiteSpace: "nowrap" }}>{w.pos}</span>
      <p style={{ flex: 1, fontSize: 13, color: t.textMuted, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>{w.definition}</p>
      <span style={{ fontSize: 12, color: "#fbbf24", whiteSpace: "nowrap" }}>⭐ {w.xp} XP</span>
      <div style={{ display: "flex", gap: 6 }}>
        <IconBtn onClick={() => onEdit(w)} bg={t.surface2} color={t.textMuted} label="✏️" />
        <IconBtn onClick={() => onDelete(w.id)} bg="#ef444418" color="#ef4444" label="🗑️" />
      </div>
    </div>
  )
}

function IconBtn({ onClick, bg, color, label }) {
  return (
    <button onClick={onClick} style={{ width: 34, height: 34, borderRadius: 9, background: bg, border: "none", color, cursor: "pointer", fontSize: 14, display: "grid", placeItems: "center", transition: "transform .1s" }}
      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.12)"}
      onMouseLeave={e => e.currentTarget.style.transform = ""}
    >{label}</button>
  )
}