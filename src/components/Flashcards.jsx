import { useState } from 'react'
import { sm2, getDueWords, shuffle } from '../hooks/useSRS'

export default function Flashcards({ words, onRate, theme: t }) {
  const due = getDueWords(words)
  const [queue]      = useState(() => shuffle(due.length > 0 ? due : words))
  const [idx,        setIdx]        = useState(0)
  const [flipped,    setFlipped]    = useState(false)
  const [done,       setDone]       = useState(false)
  const [sessionXP,  setSessionXP]  = useState(0)
  const [results,    setResults]    = useState([])

  const card = queue[idx]

  const rate = (quality) => {
    const updated = sm2(card, quality)
    onRate(updated)
    setSessionXP(p => p + (quality >= 4 ? 20 : quality >= 3 ? 10 : 5))
    setResults(p => [...p, { word: card.word, quality }])
    setFlipped(false)
    setTimeout(() => {
      if (idx + 1 >= queue.length) setDone(true)
      else setIdx(p => p + 1)
    }, 300)
  }

  if (queue.length === 0) return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: t.textMuted }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
      <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 8, color: t.text }}>All caught up!</h2>
      <p>No cards due right now. Come back later!</p>
    </div>
  )

  if (done) return (
    <div style={{ maxWidth: 480, margin: "60px auto", textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
      <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 26, marginBottom: 8 }}>Session complete!</h2>
      <p style={{ color: "#fbbf24", fontWeight: 700, marginBottom: 24 }}>+{sessionXP} XP earned!</p>

      <div style={{ background: t.surface, borderRadius: 16, padding: 20, marginBottom: 20, border: `1px solid ${t.border}`, textAlign: "left" }}>
        {results.map((r, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < results.length - 1 ? `1px solid ${t.border}` : "none" }}>
            <span style={{ fontWeight: 500 }}>{r.word}</span>
            <span style={{ color: r.quality >= 4 ? "#22c55e" : r.quality >= 3 ? "#f59e0b" : "#ef4444" }}>
              {r.quality >= 4 ? "Easy ✓" : r.quality >= 3 ? "Good ~" : "Hard ✗"}
            </span>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div style={{ maxWidth: 540, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22 }}>Flashcards</h1>
          <p style={{ color: t.textMuted, fontSize: 13 }}>{idx + 1} / {queue.length}</p>
        </div>
        <span style={{ color: "#fbbf24", fontWeight: 700 }}>+{sessionXP} XP</span>
      </div>

      {/* Progress */}
      <div style={{ height: 4, background: t.border, borderRadius: 4, marginBottom: 28, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(idx / queue.length) * 100}%`, background: `linear-gradient(90deg, ${t.accent}, #ff4de8)`, borderRadius: 4, transition: "width .4s" }} />
      </div>

      {/* Card */}
      <div className="flip-card" style={{ height: 320, marginBottom: 28 }} onClick={() => setFlipped(!flipped)}>
        <div className={`flip-inner${flipped ? " flipped" : ""}`} style={{ width: "100%", height: "100%" }}>

          {/* Front */}
          <div className="flip-front" style={{ background: `linear-gradient(135deg, ${t.accent}33, #ff4de833)`, border: `2px solid ${t.accent}44`, borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, cursor: "pointer" }}>
            <div style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Word</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 38, textAlign: "center" }}>{card.word}</div>
            <div style={{ color: t.textMuted, fontSize: 15, marginTop: 8 }}>{card.phonetic}</div>
            <div style={{ marginTop: 12, background: `${t.accent}22`, borderRadius: 20, padding: "4px 16px", fontSize: 12, color: t.accent }}>{card.pos}</div>
            <div style={{ marginTop: 24, color: t.textMuted, fontSize: 13 }}>Tap to reveal →</div>
          </div>

          {/* Back */}
          <div className="flip-back" style={{ background: t.surface, border: `2px solid ${t.border}`, borderRadius: 24, padding: 28, cursor: "pointer", overflow: "auto", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 11, color: t.accentLight, textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>Definition</div>
            <p style={{ fontSize: 16, lineHeight: 1.6, fontWeight: 500, marginBottom: 12 }}>{card.definition}</p>
            {card.example && <p style={{ color: t.textMuted, fontSize: 13, fontStyle: "italic", marginBottom: 12 }}>"{card.example}"</p>}
            {card.mnemonic && <div style={{ background: `${t.accent}11`, borderRadius: 10, padding: "9px 12px", fontSize: 13, color: t.accent }}>💡 {card.mnemonic}</div>}
          </div>
        </div>
      </div>

      {/* Rating */}
      {flipped ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          {[
            { label: "Hard", quality: 1, color: "#ef4444" },
            { label: "Good", quality: 3, color: "#f59e0b" },
            { label: "Easy", quality: 5, color: "#22c55e" },
          ].map(b => (
            <button key={b.label} onClick={() => rate(b.quality)} style={{
              padding: "14px", borderRadius: 14,
              background: `${b.color}22`, border: `1.5px solid ${b.color}44`,
              color: b.color, fontWeight: 700, fontSize: 15,
              cursor: "pointer", transition: "transform .15s",
            }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
              onMouseLeave={e => e.currentTarget.style.transform = ""}>
              {b.label}
            </button>
          ))}
        </div>
      ) : (
        <p style={{ textAlign: "center", color: t.textMuted, fontSize: 14 }}>Click the card to see the answer</p>
      )}
    </div>
  )
}