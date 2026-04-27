import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import VocabularyManager from './components/VocabularyManager'
import Flashcards from './components/Flashcards'
import Quiz from './components/Quiz'
import AIStory from './components/AIStory'
import WordFormModal from './components/WordFormModal'
import { SAMPLE_WORDS } from './data/sampleWords'
import { sm2, getDueWords } from './hooks/useSRS'

export default function App() {
  // ── Theme ──────────────────────────────────────────
  const [dark, setDark] = useState(true)

  // ── Navigation ─────────────────────────────────────
  const [tab, setTab] = useState('dashboard')

  // ── Data ───────────────────────────────────────────
  const [words, setWords] = useState(SAMPLE_WORDS)
  const [streak, setStreak] = useState(7)
  const [totalXP, setTotalXP] = useState(340)

  // ── Modal ──────────────────────────────────────────
  const [showForm, setShowForm] = useState(false)
  const [editWord, setEditWord] = useState(null)

  // ── Notification ───────────────────────────────────
  const [notif, setNotif] = useState(null)
  const notify = (msg, type = 'success') => {
    setNotif({ msg, type })
    setTimeout(() => setNotif(null), 2800)
  }

  // ── Handlers ───────────────────────────────────────
  const saveWord = (w) => {
    if (w.id) {
      setWords(prev => prev.map(x => x.id === w.id ? w : x))
      notify('Word updated!')
    } else {
      setWords(prev => [...prev, {
        ...w,
        id: Date.now(),
        xp: 0, interval: 1, easeFactor: 2.5,
        nextReview: Date.now(), reviewCount: 0, correct: 0,
      }])
      notify('Word added!')
    }
    setShowForm(false)
    setEditWord(null)
  }

  const removeWord = (id) => {
    setWords(prev => prev.filter(w => w.id !== id))
    notify('Word deleted', 'warning')
  }

  const rateWord = (updatedWord) => {
    setWords(prev => prev.map(w => w.id === updatedWord.id ? updatedWord : w))
    setTotalXP(p => p + 10)
  }

  const dueCount = getDueWords(words).length

  // ── Theme tokens (pass xuống tất cả children) ──────
  const theme = {
    dark,
    bg:         dark ? '#0f0f1a' : '#f8f7ff',
    surface:    dark ? '#1a1a2e' : '#ffffff',
    surface2:   dark ? '#252540' : '#f0eeff',
    text:       dark ? '#e8e6ff' : '#1a1635',
    textMuted:  dark ? '#8884aa' : '#7a7599',
    accent:     '#7c4dff',
    accentLight:dark ? '#9d71ff' : '#6a3de8',
    accentGlow: 'rgba(124,77,255,0.25)',
    border:     dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
    cardBg:     dark
      ? 'linear-gradient(135deg,#1e1b3a 0%,#252040 100%)'
      : 'linear-gradient(135deg,#fff 0%,#f5f3ff 100%)',
  }

  return (
    <div style={{ minHeight: '100vh', background: theme.bg, color: theme.text }}>

      {/* Global CSS */}
      <style>{globalCSS(theme)}</style>

      {/* Notification toast */}
      {notif && <Toast notif={notif} />}

      {/* Header */}
      <Header
        theme={theme}
        streak={streak}
        totalXP={totalXP}
        onToggleDark={() => setDark(!dark)}
      />

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)' }}>

        {/* Sidebar */}
        <Sidebar
          tab={tab}
          setTab={setTab}
          dueCount={dueCount}
          theme={theme}
        />

        {/* Main */}
        <main style={{ flex: 1, overflow: 'auto', padding: '28px 28px 60px' }}>
          {tab === 'dashboard'  && <Dashboard    words={words} dueCount={dueCount} streak={streak} totalXP={totalXP} setTab={setTab} theme={theme} />}
          {tab === 'vocabulary' && <VocabularyManager words={words} onEdit={w => { setEditWord(w); setShowForm(true) }} onDelete={removeWord} onAdd={() => { setEditWord(null); setShowForm(true) }} theme={theme} />}
          {tab === 'flashcards' && <Flashcards   words={words} onRate={rateWord} theme={theme} />}
          {tab === 'quiz'       && <Quiz         words={words} onResult={rateWord} notify={notify} theme={theme} />}
          {tab === 'story'      && <AIStory      words={words} theme={theme} />}
        </main>
      </div>

      {/* Modal */}
      {showForm && (
        <WordFormModal
          word={editWord}
          onSave={saveWord}
          onClose={() => { setShowForm(false); setEditWord(null) }}
          theme={theme}
        />
      )}
    </div>
  )
}

// ── Shared layout components ────────────────────────

function Toast({ notif }) {
  const colors = { success: '#22c55e', warning: '#f59e0b', error: '#ef4444' }
  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      background: colors[notif.type], color: '#fff',
      padding: '12px 20px', borderRadius: 12, fontWeight: 500,
      boxShadow: '0 8px 32px rgba(0,0,0,.3)', animation: 'slideIn .3s ease',
    }}>{notif.msg}</div>
  )
}

function Header({ theme: t, streak, totalXP, onToggleDark }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: t.dark ? 'rgba(15,15,26,.92)' : 'rgba(248,247,255,.92)',
      backdropFilter: 'blur(20px)',
      borderBottom: `1px solid ${t.border}`,
      padding: '0 24px', height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: `linear-gradient(135deg, ${t.accent}, #ff4de8)`,
          display: 'grid', placeItems: 'center', fontSize: 18,
        }}>🧠</div>
        <span style={{
          fontFamily: "'Syne', sans-serif", fontWeight: 800,
          fontSize: 20, color: t.accentLight,
        }}>Memorix</span>
      </div>

      {/* Right badges */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Badge icon="🔥" value={streak} label="streak" color="#f59e0b" theme={t} />
        <Badge icon="⭐" value={`${totalXP} XP`} color="#fbbf24" theme={t} />
        <button
          onClick={onToggleDark}
          style={{
            width: 36, height: 36, borderRadius: 10,
            background: t.surface2, border: 'none', cursor: 'pointer',
            fontSize: 16, display: 'grid', placeItems: 'center',
          }}
        >{t.dark ? '☀️' : '🌙'}</button>
      </div>
    </header>
  )
}

function Badge({ icon, value, label, color, theme: t }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      background: t.surface2, padding: '6px 14px', borderRadius: 20,
    }}>
      <span>{icon}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color }}>{value}</span>
      {label && <span style={{ color: t.textMuted, fontSize: 13 }}>{label}</span>}
    </div>
  )
}

function Sidebar({ tab, setTab, dueCount, theme: t }) {
  const items = [
    { id: 'dashboard',  icon: '🏆', label: 'Dashboard'  },
    { id: 'vocabulary', icon: '📚', label: 'Vocabulary'  },
    { id: 'flashcards', icon: '🃏', label: 'Flashcards', badge: dueCount },
    { id: 'quiz',       icon: '❓', label: 'Quiz'        },
    { id: 'story',      icon: '🤖', label: 'AI Story'    },
  ]
  return (
    <nav style={{
      width: 220, flexShrink: 0,
      background: t.surface, borderRight: `1px solid ${t.border}`,
      padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      {items.map(item => (
        <button key={item.id} onClick={() => setTab(item.id)} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '11px 14px', borderRadius: 10,
          background: tab === item.id ? `${t.accent}22` : 'transparent',
          borderLeft: `3px solid ${tab === item.id ? t.accent : 'transparent'}`,
          color: tab === item.id ? t.accentLight : t.textMuted,
          fontWeight: tab === item.id ? 600 : 400,
          fontSize: 14, border: 'none', cursor: 'pointer',
          transition: 'all .2s', textAlign: 'left',
        }}>
          <span>{item.icon}</span>
          {item.label}
          {item.badge > 0 && (
            <span style={{
              marginLeft: 'auto', background: t.accent,
              color: '#fff', borderRadius: 10,
              padding: '1px 8px', fontSize: 12,
            }}>{item.badge}</span>
          )}
        </button>
      ))}
    </nav>
  )
}

function globalCSS(t) {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'DM Sans', sans-serif; }
    button { font-family: 'DM Sans', sans-serif; }
    input, textarea, select { font-family: 'DM Sans', sans-serif; outline: none; width: 100%; }
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-thumb { background: ${t.accentGlow}; border-radius: 10px; }
    .flip-card { perspective: 1000px; }
    .flip-inner { transition: transform .6s cubic-bezier(.4,0,.2,1); transform-style: preserve-3d; position: relative; }
    .flip-inner.flipped { transform: rotateY(180deg); }
    .flip-front, .flip-back { backface-visibility: hidden; position: absolute; inset: 0; }
    .flip-back { transform: rotateY(180deg); }
    @keyframes slideIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    .slide-in { animation: slideIn .4s ease both; }
  `
}