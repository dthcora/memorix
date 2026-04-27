export default function Dashboard({ words, dueCount, streak, totalXP, setTab, theme: t }) {
  const learned = words.filter(w => w.reviewCount >= 3).length;
  const totalCorrect = words.reduce((s, w) => s + w.correct, 0);

  const stats = [
    { icon: "📚", label: "Total Words",  value: words.length,  color: "#7c4dff" },
    { icon: "🃏", label: "Due Today",    value: dueCount,      color: "#f59e0b" },
    { icon: "✅", label: "Mastered",     value: learned,       color: "#22c55e" },
    { icon: "⭐", label: "Total XP",     value: totalXP,       color: "#fbbf24" },
  ];

  const actions = [
    { tab: "flashcards", icon: "🃏", label: "Study Flashcards", desc: `${dueCount} due now`,       color: "#7c4dff" },
    { tab: "quiz",       icon: "❓", label: "Take a Quiz",      desc: "Test your knowledge",       color: "#ec4899" },
    { tab: "story",      icon: "🤖", label: "AI Story",         desc: "Learn in context",          color: "#06b6d4" },
    { tab: "vocabulary", icon: "➕", label: "Add Words",        desc: "Expand your vocab",         color: "#22c55e" },
  ];

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 4 }}>
        Welcome back! 👋
      </h1>
      <p style={{ color: t.textMuted, marginBottom: 28 }}>
        Keep up your {streak}-day streak!
      </p>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 16, marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background: t.surface, border: `1px solid ${t.border}`,
            borderRadius: 16, padding: 20,
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 26, color: s.color }}>
              {s.value}
            </div>
            <div style={{ fontSize: 13, color: t.textMuted, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 14, color: t.accentLight }}>
        Quick Actions
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14, marginBottom: 28 }}>
        {actions.map(a => (
          <button key={a.tab} onClick={() => setTab(a.tab)} style={{
            background: `${a.color}11`, border: `1px solid ${a.color}33`,
            borderRadius: 14, padding: "18px 16px", textAlign: "left",
            cursor: "pointer", transition: "transform .2s, box-shadow .2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${a.color}33`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
          >
            <div style={{ fontSize: 28, marginBottom: 10 }}>{a.icon}</div>
            <div style={{ fontWeight: 600, color: t.text, fontSize: 14 }}>{a.label}</div>
            <div style={{ fontSize: 12, color: t.textMuted, marginTop: 4 }}>{a.desc}</div>
          </button>
        ))}
      </div>

      {/* Recent words */}
      <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 14, color: t.accentLight }}>
        Recent Words
      </h2>
      <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
        {words.slice(0, 5).map((w, i) => (
          <div key={w.id} style={{
            display: "flex", alignItems: "center", gap: 14,
            padding: "13px 18px",
            borderBottom: i < 4 ? `1px solid ${t.border}` : "none",
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
              background: w.reviewCount >= 3 ? "#22c55e" : w.reviewCount >= 1 ? "#f59e0b" : t.accent,
            }} />
            <span style={{ fontWeight: 600, flex: 1 }}>{w.word}</span>
            <span style={{ color: t.textMuted, fontSize: 13 }}>{w.pos}</span>
            <span style={{ color: "#fbbf24", fontSize: 13 }}>+{w.xp} XP</span>
          </div>
        ))}
      </div>
    </div>
  );
}