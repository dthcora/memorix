import { useState } from 'react'

export default function AIStory({ words, theme: t }) {
  const [selected, setSelected] = useState(words.slice(0, 4).map(w => w.id))
  const [story,    setStory]    = useState("")
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState("")

  const toggle = (id) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const generate = async (type) => {
    const chosen = words.filter(w => selected.includes(w.id))
    if (chosen.length === 0) return
    setLoading(true); setStory(""); setError("")

    const prompt = type === "story"
      ? `Write a vivid short story (150-200 words) using ALL these words: ${chosen.map(w => `"${w.word}" (${w.definition})`).join(", ")}. Bold each vocabulary word. Make it memorable.`
      : `Create a fun mnemonic memory trick for: "${chosen[0].word}" meaning "${chosen[0].definition}". Keep it under 25 words, make it funny and vivid.`

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      })
      const data = await res.json()
      setStory(data.content?.map(c => c.text || "").join("") || "")
    } catch {
      setError("AI unavailable. Check API configuration.")
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 26, marginBottom: 6 }}>AI Story Mode</h1>
      <p style={{ color: t.textMuted, marginBottom: 24 }}>Generate stories or mnemonics with AI to remember words in context</p>

      {/* Word selector */}
      <div style={{ background: t.surface, borderRadius: 16, padding: 20, marginBottom: 20, border: `1px solid ${t.border}` }}>
        <p style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Select words</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {words.map(w => (
            <button key={w.id} onClick={() => toggle(w.id)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 500,
              background: selected.includes(w.id) ? `${t.accent}22` : t.surface2,
              border: `1.5px solid ${selected.includes(w.id) ? t.accent : t.border}`,
              color: selected.includes(w.id) ? t.accentLight : t.textMuted,
              cursor: "pointer",
            }}>{w.word}</button>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <button onClick={() => generate("story")} disabled={loading || selected.length === 0}
          style={{ flex: 1, padding: "13px 20px", borderRadius: 12, border: "none", background: `linear-gradient(135deg, ${t.accent}, #ff4de8)`, color: "#fff", fontWeight: 600, cursor: loading ? "wait" : "pointer", opacity: loading || selected.length === 0 ? .6 : 1 }}>
          {loading ? "Generating…" : "🤖 Generate Story"}
        </button>
        <button onClick={() => generate("mnemonic")} disabled={loading || selected.length === 0}
          style={{ flex: 1, padding: "13px 20px", borderRadius: 12, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontWeight: 600, cursor: loading ? "wait" : "pointer", opacity: loading || selected.length === 0 ? .6 : 1 }}>
          💡 Mnemonic
        </button>
      </div>

      {/* Error */}
      {error && <div style={{ background: "#ef444422", border: "1px solid #ef4444", borderRadius: 12, padding: 16, color: "#ef4444", marginBottom: 16 }}>⚠️ {error}</div>}

      {/* Loading */}
      {loading && (
        <div style={{ background: t.surface, borderRadius: 16, padding: 40, textAlign: "center", border: `1px solid ${t.border}` }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: `3px solid ${t.border}`, borderTopColor: t.accent, animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
          <p style={{ color: t.textMuted }}>Crafting your story…</p>
        </div>
      )}

      {/* Story output */}
      {story && !loading && (
        <div style={{ background: t.surface, borderRadius: 16, padding: 28, border: `1px solid ${t.border}` }}>
          <div style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 2, marginBottom: 16 }}>✨ AI Generated</div>
          {story.split("\n").map((line, i) => (
            <p key={i} style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 10 }}
              dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, `<strong style="color:${t.accent};font-weight:700">$1</strong>`) }} />
          ))}
          <button onClick={() => setStory("")} style={{ marginTop: 12, padding: "7px 16px", borderRadius: 10, background: t.surface2, border: "none", color: t.textMuted, cursor: "pointer", fontSize: 13 }}>Clear</button>
        </div>
      )}

      {!story && !loading && (
        <div style={{ textAlign: "center", padding: "50px 20px", color: t.textMuted }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>🤖</div>
          <p>Select words above and generate a story to learn in context!</p>
        </div>
      )}
    </div>
  )
}