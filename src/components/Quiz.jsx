import { useState, useCallback } from 'react'
import { shuffle } from '../hooks/useSRS'

export default function Quiz({ words, onResult, notify, theme: t }) {
  const [mode,       setMode]       = useState(null)
  const [questions,  setQuestions]  = useState([])
  const [qIdx,       setQIdx]       = useState(0)
  const [selected,   setSelected]   = useState(null)
  const [input,      setInput]      = useState("")
  const [showResult, setShowResult] = useState(false)
  const [score,      setScore]      = useState(0)
  const [done,       setDone]       = useState(false)

  const buildMCQ = useCallback(() => {
    const q = shuffle(words).slice(0, Math.min(6, words.length)).map(w => {
      const opts = shuffle([w.definition, ...shuffle(words.filter(x => x.id !== w.id)).slice(0, 3).map(x => x.definition)])
      return { word: w, options: opts, answer: w.definition }
    })
    setQuestions(q); setQIdx(0); setScore(0); setSelected(null); setShowResult(false); setDone(false)
  }, [words])

  const buildFill = useCallback(() => {
    const q = shuffle(words).slice(0, Math.min(5, words.length)).map(w => ({
      word: w,
      sentence: w.example
        ? w.example.replace(new RegExp(w.word, "gi"), "_____")
        : `Definition: ${w.definition}. The word is: _____`,
      answer: w.word.toLowerCase(),
    }))
    setQuestions(q); setQIdx(0); setScore(0); setInput(""); setShowResult(false); setDone(false)
  }, [words])

  const current = questions[qIdx]

  const submit = () => {
    const correct = mode === "mcq"
      ? selected === current.answer
      : input.trim().toLowerCase() === current.answer
    setShowResult(true)
    if (correct) { setScore(p => p + 1); notify("Correct! +20 XP 🎉", "success") }
    else notify(mode === "fill" ? `Answer: ${current.word.word}` : "Wrong!", "warning")
  }

  const next = () => {
    setShowResult(false); setSelected(null); setInput("")
    if (qIdx + 1 >= questions.length) setDone(true)
    else setQIdx(p => p + 1)
  }

  if (words.length < 2) return (
    <div style={{ textAlign: "center", padding: 60, color: t.textMuted }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📝</div>
      <p>Add at least 2 words to take a quiz!</p>
    </div>
  )

  if (!mode) return (
    <div style={{ maxWidth: 480, margin: "60px auto", textAlign: "center" }}>
      <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Quiz Mode</h1>
      <p style={{ color: t.textMuted, marginBottom: 32 }}>Choose your challenge</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {[
          { id: "mcq",  icon: "☑️", title: "Multiple Choice", desc: "Pick the correct definition" },
          { id: "fill", icon: "✏️", title: "Fill in Blank",   desc: "Type the missing word" },
        ].map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); m.id === "mcq" ? buildMCQ() : buildFill() }}
            style={{ padding: "28px 20px", borderRadius: 18, background: t.surface, border: `1px solid ${t.border}`, cursor: "pointer", transition: "all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.transform = "translateY(-4px)" }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.transform = "" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>{m.icon}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: t.text, marginBottom: 6 }}>{m.title}</div>
            <div style={{ color: t.textMuted, fontSize: 13 }}>{m.desc}</div>
          </button>
        ))}
      </div>
    </div>
  )

  if (done) return (
    <div style={{ maxWidth: 440, margin: "60px auto", textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🏆</div>
      <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 26, marginBottom: 8 }}>Quiz Complete!</h2>
      <p style={{ color: t.textMuted, marginBottom: 4 }}>Score: {score} / {questions.length}</p>
      <p style={{ color: "#fbbf24", fontWeight: 700, marginBottom: 28 }}>+{score * 20} XP earned!</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={() => setMode(null)} style={{ padding: "11px 22px", borderRadius: 12, background: t.surface2, border: "none", color: t.text, fontWeight: 600, cursor: "pointer" }}>Change Mode</button>
        <button onClick={() => mode === "mcq" ? buildMCQ() : buildFill()} style={{ padding: "11px 22px", borderRadius: 12, background: `linear-gradient(135deg, ${t.accent}, #ff4de8)`, border: "none", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Try Again</button>
      </div>
    </div>
  )

  if (!current) return null

  return (
    <div style={{ maxWidth: 540, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <button onClick={() => setMode(null)} style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 14 }}>← Back</button>
        <span style={{ color: t.textMuted, fontSize: 14 }}>Q {qIdx + 1}/{questions.length}</span>
        <span style={{ color: "#fbbf24", fontWeight: 700 }}>Score: {score}</span>
      </div>

      <div style={{ height: 4, background: t.border, borderRadius: 4, marginBottom: 24, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(qIdx / questions.length) * 100}%`, background: `linear-gradient(90deg, ${t.accent}, #ff4de8)`, transition: "width .4s" }} />
      </div>

      <div style={{ background: t.surface, borderRadius: 18, padding: 28, marginBottom: 20, border: `1px solid ${t.border}` }}>
        {mode === "mcq" ? (
          <>
            <p style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>What does this mean?</p>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 4 }}>{current.word.word}</h2>
            <p style={{ color: t.textMuted, fontSize: 13, marginBottom: 20 }}>{current.word.phonetic} · {current.word.pos}</p>
            <div style={{ display: "grid", gap: 10 }}>
              {current.options.map((opt, i) => {
                let bg = t.surface2, bc = t.border, col = t.text
                if (showResult) {
                  if (opt === current.answer)                         { bg = "#22c55e22"; bc = "#22c55e"; col = "#22c55e" }
                  else if (opt === selected && opt !== current.answer){ bg = "#ef444422"; bc = "#ef4444"; col = "#ef4444" }
                }
                return (
                  <button key={i} disabled={showResult} onClick={() => !showResult && setSelected(opt)}
                    style={{ padding: "12px 16px", borderRadius: 12, textAlign: "left", background: selected === opt && !showResult ? `${t.accent}22` : bg, border: `1.5px solid ${selected === opt && !showResult ? t.accent : bc}`, color: col, fontSize: 14, cursor: showResult ? "default" : "pointer" }}>
                    <span style={{ fontWeight: 600, color: t.accentLight, marginRight: 8 }}>{String.fromCharCode(65 + i)}.</span>
                    {opt}
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <>
            <p style={{ fontSize: 12, color: t.accentLight, textTransform: "uppercase", letterSpacing: 2, marginBottom: 14 }}>Fill in the blank</p>
            <p style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 20 }}>{current.sentence}</p>
            <input value={input} onChange={e => setInput(e.target.value)}
              disabled={showResult} placeholder="Type the word…"
              onKeyDown={e => e.key === "Enter" && !showResult && input && submit()}
              style={{ padding: "12px 16px", borderRadius: 12, width: "100%", outline: "none", background: showResult ? (input.trim().toLowerCase() === current.answer ? "#22c55e22" : "#ef444422") : t.surface2, border: `1.5px solid ${showResult ? (input.trim().toLowerCase() === current.answer ? "#22c55e" : "#ef4444") : t.border}`, color: t.text, fontSize: 16 }} />
            {showResult && input.trim().toLowerCase() !== current.answer && (
              <p style={{ color: "#22c55e", fontSize: 13, marginTop: 8 }}>Correct: <strong>{current.word.word}</strong></p>
            )}
          </>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        {!showResult ? (
          <button onClick={submit} disabled={mode === "mcq" ? !selected : !input.trim()}
            style={{ padding: "12px 28px", borderRadius: 12, border: "none", fontWeight: 600, cursor: (mode === "mcq" ? selected : input.trim()) ? "pointer" : "not-allowed", background: (mode === "mcq" ? selected : input.trim()) ? `linear-gradient(135deg, ${t.accent}, #ff4de8)` : t.border, color: (mode === "mcq" ? selected : input.trim()) ? "#fff" : t.textMuted }}>
            Submit
          </button>
        ) : (
          <button onClick={next} style={{ padding: "12px 28px", borderRadius: 12, border: "none", background: `linear-gradient(135deg, ${t.accent}, #ff4de8)`, color: "#fff", fontWeight: 600, cursor: "pointer" }}>
            {qIdx + 1 >= questions.length ? "See Results →" : "Next →"}
          </button>
        )}
      </div>
    </div>
  )
}