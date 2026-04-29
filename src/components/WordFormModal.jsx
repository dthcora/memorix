import { useState } from 'react'
import { PART_OF_SPEECH } from '../data/sampleWords'

// ── Free Dictionary API ───────────────────────────────────────────────────────
async function lookupWord(word) {
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`)
  if (!res.ok) throw new Error("Word not found")
  const data = await res.json()
  return parseDict(data)
}

function parseDict(data) {
  const entry = data[0]
  const phonetic = entry.phonetics?.find(p => p.text)?.text || entry.phonetic || ""
  const results = []

  entry.meanings?.forEach(m => {
    m.definitions?.slice(0, 2).forEach(d => {
      results.push({
        pos:        m.partOfSpeech,
        definition: d.definition,
        example:    d.example || "",
        synonyms:   [...(d.synonyms || []), ...(m.synonyms || [])].slice(0, 4),
      })
    })
  })

  return { word: entry.word, phonetic, results }
}

// ── POS color map ─────────────────────────────────────────────────────────────
const POS_COLORS = {
  noun:      "#60a5fa",
  verb:      "#4ade80",
  adjective: "#fbbf24",
  adverb:    "#f472b6",
  phrase:    "#a78bfa",
  idiom:     "#22d3ee",
}

export default function WordFormModal({ word, onSave, onClose, theme: t }) {
  const isEdit = !!word

  // ── Form state ─────────────────────────────────────
  const [form, setForm] = useState(word || {
    word: "", pos: "noun", phonetic: "",
    definition: "", example: "", mnemonic: "", image: "",
  })

  // ── Dictionary state ───────────────────────────────
  const [query,       setQuery]       = useState(word?.word || "")
  const [dictResults, setDictResults] = useState(null)   // parsed results
  const [dictLoading, setDictLoading] = useState(false)
  const [dictError,   setDictError]   = useState("")
  const [selectedIdx, setSelectedIdx] = useState(null)   // which meaning picked

  // ── Tabs ───────────────────────────────────────────
  const [tab, setTab] = useState(isEdit ? "manual" : "search") // "search" | "manual"

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  // ── Dictionary lookup ──────────────────────────────
  const handleLookup = async () => {
    if (!query.trim()) return
    setDictLoading(true); setDictError(""); setDictResults(null); setSelectedIdx(null)
    try {
      const data = await lookupWord(query)
      setDictResults(data)
      // auto-fill word + phonetic
      setForm(p => ({ ...p, word: data.word, phonetic: data.phonetic }))
    } catch {
      setDictError(`"${query}" not found in dictionary. You can still fill in manually.`)
      setForm(p => ({ ...p, word: query.trim() }))
    }
    setDictLoading(false)
  }

  // ── Pick a meaning from dictionary ─────────────────
  const pickMeaning = (idx) => {
    const r = dictResults.results[idx]
    setSelectedIdx(idx)
    setForm(p => ({
      ...p,
      pos:        PART_OF_SPEECH.includes(r.pos) ? r.pos : "noun",
      definition: r.definition,
      example:    r.example || p.example,
    }))
  }

  const canSave = form.word.trim() && form.definition.trim()

  // ── Shared input style ─────────────────────────────
  const inputStyle = {
    width: "100%", padding: "10px 14px", borderRadius: 10, outline: "none",
    background: t.surface2, border: `1.5px solid ${t.border}`,
    color: t.text, fontSize: 14, fontFamily: "inherit",
    transition: "border-color .2s",
  }
  const focusInput = e => e.target.style.borderColor = t.accent
  const blurInput  = e => e.target.style.borderColor = t.border

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,.72)",
      backdropFilter: "blur(6px)",
      zIndex: 300, display: "grid", placeItems: "center", padding: 16,
    }} onClick={onClose}>

      <div style={{
        background: t.surface, borderRadius: 22, width: "100%", maxWidth: 580,
        border: `1px solid ${t.border}`, maxHeight: "92vh", overflowY: "auto",
        boxShadow: "0 32px 80px rgba(0,0,0,.5)",
        animation: "slideIn .28s cubic-bezier(.22,1,.36,1)",
      }} onClick={e => e.stopPropagation()}>

        {/* ── Modal header ──────────────────────────────── */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "22px 26px 0",
        }}>
          <div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, letterSpacing: "-0.3px" }}>
              {isEdit ? "Edit Word" : "Add New Word"}
            </h2>
            <p style={{ color: t.textMuted, fontSize: 13, marginTop: 2 }}>
              {isEdit ? "Update the word details below" : "Search the dictionary or fill in manually"}
            </p>
          </div>
          <button onClick={onClose} style={{
            width: 34, height: 34, borderRadius: 10, background: t.surface2,
            border: "none", cursor: "pointer", fontSize: 18, color: t.textMuted,
            display: "grid", placeItems: "center", flexShrink: 0,
          }}>×</button>
        </div>

        {/* ── Tab switcher ──────────────────────────────── */}
        {!isEdit && (
          <div style={{ display: "flex", gap: 0, margin: "18px 26px 0", background: t.surface2, borderRadius: 12, padding: 4 }}>
            {[
              { id: "search", label: "🔍 Dictionary Search" },
              { id: "manual", label: "✏️ Manual Entry" },
            ].map(tb => (
              <button key={tb.id} onClick={() => setTab(tb.id)} style={{
                flex: 1, padding: "9px", borderRadius: 9, border: "none", cursor: "pointer",
                fontFamily: "'Syne',sans-serif", fontWeight: tab === tb.id ? 700 : 400,
                fontSize: 13,
                background: tab === tb.id ? t.surface : "transparent",
                color: tab === tb.id ? t.accentLight : t.textMuted,
                boxShadow: tab === tb.id ? "0 2px 8px rgba(0,0,0,.12)" : "none",
                transition: "all .2s",
              }}>{tb.label}</button>
            ))}
          </div>
        )}

        <div style={{ padding: "20px 26px 26px" }}>

          {/* ════════════════════════════════════════════
              TAB: DICTIONARY SEARCH
          ════════════════════════════════════════════ */}
          {tab === "search" && !isEdit && (
            <div>
              {/* Search input */}
              <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                <div style={{ flex: 1, position: "relative" }}>
                  <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleLookup()}
                    placeholder="Type a word and press Enter…"
                    style={{ ...inputStyle, paddingLeft: 42 }}
                    onFocus={focusInput} onBlur={blurInput}
                    autoFocus
                  />
                  <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>🔍</span>
                </div>
                <button onClick={handleLookup} disabled={dictLoading || !query.trim()} style={{
                  padding: "10px 20px", borderRadius: 10, border: "none", fontWeight: 700,
                  background: `linear-gradient(135deg, ${t.accent}, #e040fb)`,
                  color: "#fff", cursor: dictLoading ? "wait" : "pointer",
                  opacity: !query.trim() ? .5 : 1, fontSize: 14, whiteSpace: "nowrap",
                  fontFamily: "'Syne',sans-serif",
                }}>
                  {dictLoading ? "…" : "Look up"}
                </button>
              </div>

              {/* Loading skeleton */}
              {dictLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[1, 2].map(i => (
                    <div key={i} style={{ background: t.surface2, borderRadius: 12, padding: 16, opacity: 0.6 }}>
                      <div style={{ height: 14, background: t.border, borderRadius: 6, width: "40%", marginBottom: 10 }} />
                      <div style={{ height: 12, background: t.border, borderRadius: 6, width: "90%", marginBottom: 6 }} />
                      <div style={{ height: 12, background: t.border, borderRadius: 6, width: "70%" }} />
                    </div>
                  ))}
                </div>
              )}

              {/* Error */}
              {dictError && (
                <div style={{ background: "#f59e0b18", border: "1px solid #f59e0b44", borderRadius: 12, padding: "12px 16px", color: "#fbbf24", fontSize: 13, marginBottom: 16 }}>
                  ⚠️ {dictError}
                  <button onClick={() => setTab("manual")} style={{ marginLeft: 10, textDecoration: "underline", background: "none", border: "none", color: "#fbbf24", cursor: "pointer", fontSize: 13 }}>
                    Fill in manually →
                  </button>
                </div>
              )}

              {/* Dictionary results */}
              {dictResults && !dictLoading && (
                <div>
                  {/* Word header */}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16, padding: "14px 16px", background: `${t.accent}0d`, border: `1px solid ${t.accent}22`, borderRadius: 14 }}>
                    <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 24 }}>{dictResults.word}</span>
                    {dictResults.phonetic && <span style={{ color: t.textMuted, fontSize: 15 }}>{dictResults.phonetic}</span>}
                    <span style={{ marginLeft: "auto", fontSize: 12, color: t.textMuted }}>
                      {dictResults.results.length} meaning{dictResults.results.length !== 1 ? "s" : ""} found
                    </span>
                  </div>

                  <p style={{ fontSize: 12, color: t.textMuted, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1.5 }}>
                    Pick a meaning to use:
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20, maxHeight: 300, overflowY: "auto" }}>
                    {dictResults.results.map((r, i) => {
                      const posCol = POS_COLORS[r.pos] || "#a78bfa"
                      const picked = selectedIdx === i
                      return (
                        <div key={i} onClick={() => pickMeaning(i)} style={{
                          borderRadius: 14, padding: "14px 16px", cursor: "pointer",
                          border: `2px solid ${picked ? t.accent : t.border}`,
                          background: picked ? `${t.accent}0d` : t.surface2,
                          transition: "all .18s",
                        }}
                          onMouseEnter={e => { if (!picked) e.currentTarget.style.borderColor = `${t.accent}55` }}
                          onMouseLeave={e => { if (!picked) e.currentTarget.style.borderColor = t.border }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: posCol, background: `${posCol}18`, padding: "2px 10px", borderRadius: 20 }}>
                              {r.pos}
                            </span>
                            {picked && <span style={{ fontSize: 12, color: t.accentLight, fontWeight: 700 }}>✓ Selected</span>}
                          </div>
                          <p style={{ fontSize: 14, lineHeight: 1.6, color: t.text, marginBottom: r.example ? 8 : 0 }}>{r.definition}</p>
                          {r.example && (
                            <p style={{ fontSize: 12, color: t.textMuted, fontStyle: "italic" }}>"{r.example}"</p>
                          )}
                          {r.synonyms?.length > 0 && (
                            <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
                              {r.synonyms.map(s => (
                                <span key={s} style={{ fontSize: 11, background: t.surface, border: `1px solid ${t.border}`, color: t.textMuted, padding: "2px 8px", borderRadius: 20 }}>{s}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Mnemonic field after picking */}
                  {selectedIdx !== null && (
                    <div style={{ animation: "slideIn .3s ease" }}>
                      <Label color={t.accentLight}>💡 Mnemonic (optional)</Label>
                      <textarea value={form.mnemonic || ""} onChange={e => set("mnemonic", e.target.value)}
                        placeholder="A fun trick to remember this word…" rows={2}
                        style={{ ...inputStyle, resize: "vertical" }}
                        onFocus={focusInput} onBlur={blurInput} />
                    </div>
                  )}

                  {/* Save button */}
                  {selectedIdx !== null && (
                    <div style={{ marginTop: 20, display: "flex", gap: 10, animation: "slideIn .3s ease" }}>
                      <button onClick={onClose} style={{ flex: 0, padding: "11px 20px", borderRadius: 12, background: t.surface2, border: "none", color: t.text, fontWeight: 500, cursor: "pointer" }}>
                        Cancel
                      </button>
                      <button onClick={() => onSave(form)} style={{
                        flex: 1, padding: "12px", borderRadius: 12, border: "none",
                        background: `linear-gradient(135deg, ${t.accent}, #e040fb)`,
                        color: "#fff", fontWeight: 700, cursor: "pointer",
                        fontFamily: "'Syne',sans-serif", fontSize: 15,
                        boxShadow: `0 4px 16px ${t.accentGlow}`,
                      }}>
                        💾 Save to Flashcards
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Empty state */}
              {!dictResults && !dictLoading && !dictError && (
                <div style={{ textAlign: "center", padding: "32px 20px", color: t.textMuted }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📖</div>
                  <p style={{ fontSize: 14 }}>Search any English word to get its definition,<br />phonetics, and examples automatically.</p>
                  <p style={{ fontSize: 12, marginTop: 8, color: t.textMuted }}>Powered by Free Dictionary API · No API key needed</p>
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════
              TAB: MANUAL ENTRY  (also used for isEdit)
          ════════════════════════════════════════════ */}
          {(tab === "manual" || isEdit) && (
            <div>
              {/* Word */}
              <div style={{ marginBottom: 16 }}>
                <Label color={t.accentLight}>Word *</Label>
                <input value={form.word} onChange={e => set("word", e.target.value)}
                  placeholder="e.g. Ephemeral"
                  style={inputStyle} onFocus={focusInput} onBlur={blurInput} autoFocus={!isEdit} />
              </div>

              {/* Phonetic + POS row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div>
                  <Label color={t.accentLight}>Phonetic</Label>
                  <input value={form.phonetic} onChange={e => set("phonetic", e.target.value)}
                    placeholder="/ɪˈfem.ər.əl/"
                    style={inputStyle} onFocus={focusInput} onBlur={blurInput} />
                </div>
                <div>
                  <Label color={t.accentLight}>Part of Speech</Label>
                  <select value={form.pos} onChange={e => set("pos", e.target.value)}
                    style={{ ...inputStyle, cursor: "pointer" }}>
                    {PART_OF_SPEECH.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              {/* Definition */}
              <div style={{ marginBottom: 16 }}>
                <Label color={t.accentLight}>Definition *</Label>
                <textarea value={form.definition} onChange={e => set("definition", e.target.value)}
                  placeholder="What does this word mean?" rows={3}
                  style={{ ...inputStyle, resize: "vertical" }}
                  onFocus={focusInput} onBlur={blurInput} />
              </div>

              {/* Example */}
              <div style={{ marginBottom: 16 }}>
                <Label color={t.accentLight}>Example sentence</Label>
                <textarea value={form.example} onChange={e => set("example", e.target.value)}
                  placeholder="Use the word in context…" rows={2}
                  style={{ ...inputStyle, resize: "vertical" }}
                  onFocus={focusInput} onBlur={blurInput} />
              </div>

              {/* Mnemonic */}
              <div style={{ marginBottom: 24 }}>
                <Label color={t.accentLight}>💡 Mnemonic (memory trick)</Label>
                <textarea value={form.mnemonic} onChange={e => set("mnemonic", e.target.value)}
                  placeholder="A fun way to remember this word…" rows={2}
                  style={{ ...inputStyle, resize: "vertical" }}
                  onFocus={focusInput} onBlur={blurInput} />
              </div>

              {/* Hint */}
              {!isEdit && (
                <div style={{ background: `${t.accent}0d`, border: `1px solid ${t.accent}22`, borderRadius: 10, padding: "10px 14px", fontSize: 12, color: t.accentLight, marginBottom: 20 }}>
                  🃏 This word will be automatically added to your Flashcard queue once saved.
                </div>
              )}

              {/* Action buttons */}
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={onClose} style={{ flex: 0, padding: "11px 20px", borderRadius: 12, background: t.surface2, border: "none", color: t.text, fontWeight: 500, cursor: "pointer" }}>
                  Cancel
                </button>
                <button onClick={() => canSave && onSave(form)} disabled={!canSave} style={{
                  flex: 1, padding: "12px", borderRadius: 12, border: "none",
                  background: canSave ? `linear-gradient(135deg, ${t.accent}, #e040fb)` : t.border,
                  color: canSave ? "#fff" : t.textMuted,
                  fontWeight: 700, cursor: canSave ? "pointer" : "not-allowed",
                  fontFamily: "'Syne',sans-serif", fontSize: 15,
                  boxShadow: canSave ? `0 4px 16px ${t.accentGlow}` : "none",
                  transition: "all .2s",
                }}>
                  {isEdit ? "✓ Update Word" : "💾 Save to Flashcards"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Label({ children, color }) {
  return (
    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color, textTransform: "uppercase", letterSpacing: "1.2px", marginBottom: 7 }}>
      {children}
    </label>
  )
}