import { useState, useEffect } from 'react'
import { AppCtx } from './contexts'
import { THEMES, SPEED_MAP, TWEAK_DEFAULTS, PAGE_URLS, PAGE_TITLES, BEVEL_SUNKEN } from './constants'
import { useTweaks, TweaksPanel, TweakSection, TweakRadio } from './components/TweaksPanel'
import Window from './components/Window'
import { StatusCell } from './components/StatusBar'
import Btn from './components/Btn'
import ProgressBar from './components/ProgressBar'
import Sep from './components/Sep'
import Taskbar from './components/Taskbar'
import DesktopIcon from './components/DesktopIcon'
import AdminPanel from './components/AdminPanel'
import HomePage from './pages/HomePage'
import UpcomingPage from './pages/UpcomingPage'
import RaceDetailPage from './pages/RaceDetailPage'
import ResultsPage from './pages/ResultsPage'
import SignUpPage from './pages/SignUpPage'
import GPXPage from './pages/GPXPage'

export default function App() {
  const [page,      setPage]    = useState('home')
  const [raceId,    setRaceId]  = useState(1)
  const [hist,      setHist]    = useState(['home'])
  const [histIdx,   setHistIdx] = useState(0)
  const [loading,   setLoading] = useState(false)
  const [loadPct,   setLoadPct] = useState(0)
  const [statusMsg, setStatus]  = useState('Done')
  const [minimized, setMin]     = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [t, setTweak]           = useTweaks(TWEAK_DEFAULTS)

  const theme = THEMES[t.theme] || THEMES.navy
  const speed = SPEED_MAP[t.speed] || SPEED_MAP.normal
  const ctx   = { from: theme.from, to: theme.to, ...speed }

  useEffect(() => { document.body.style.background = theme.desktop }, [theme.desktop])

  useEffect(() => {
    const h = e => { if (e.ctrlKey && e.shiftKey && e.key === 'A') setAdminOpen(o => !o) }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const navigate = (newPage, id) => {
    setLoading(true); setLoadPct(0); setStatus('Connecting to www.trailblaze98.net...')
    let p = 0
    const iv = setInterval(() => {
      p += Math.floor(Math.random() * 18) + 8
      setLoadPct(Math.min(p, 95))
      if (p > 40) setStatus('Transferring data from www.trailblaze98.net...')
      if (p > 75) setStatus('Loading...')
      if (p >= 95) {
        clearInterval(iv)
        setLoadPct(100); setStatus('Done'); setLoading(false)
        setPage(newPage)
        if (id) setRaceId(id)
        setHist(h => { const n = [...h.slice(0, histIdx + 1), newPage]; setHistIdx(n.length - 1); return n })
      }
    }, 70)
  }

  const goBack  = () => { if (histIdx > 0) { setHistIdx(i => i - 1); setPage(hist[histIdx - 1]) } }
  const goFwd   = () => { if (histIdx < hist.length - 1) { setHistIdx(i => i + 1); setPage(hist[histIdx + 1]) } }
  const canBack = histIdx > 0
  const canFwd  = histIdx < hist.length - 1

  const menuBar = [
    { label: 'File', items: [
      { label: 'New Window',  onClick: () => {} },
      { label: 'Open...',     onClick: () => {} },
      '-',
      { label: 'Save As...', onClick: () => {} },
      '-',
      { label: 'Close',      onClick: () => setMin(true) },
    ]},
    { label: 'View', items: [
      { label: 'Home',    onClick: () => navigate('home') },
      '-',
      { label: 'Refresh', onClick: () => navigate(page) },
      { label: 'Stop',    onClick: () => { setLoading(false); setStatus('Done') } },
    ]},
    { label: 'Go', items: [
      { label: 'Back',           onClick: goBack },
      { label: 'Forward',        onClick: goFwd },
      '-',
      { label: 'Home Page',      onClick: () => navigate('home') },
      { label: 'Upcoming Races', onClick: () => navigate('upcoming') },
      { label: 'Results',        onClick: () => navigate('results') },
      { label: 'Register',       onClick: () => navigate('signup') },
      { label: 'GPX Files',      onClick: () => navigate('gpx') },
    ]},
    { label: 'Favourites', items: [
      { label: '⭐ Add to Favourites...', onClick: () => {} },
      '-',
      { label: 'TrailBlaze Home', onClick: () => navigate('home') },
      { label: 'Race Calendar',   onClick: () => navigate('upcoming') },
    ]},
    { label: 'Help', items: [
      { label: "About TrailBlaze '98", onClick: () => {} },
      { label: 'Contact Webmaster',    onClick: () => {} },
    ]},
  ]

  const toolbar = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
      {(['◀', '▶', '⟳', '🏠', '⭐']).map((icon, i) => {
        const disabled = (icon === '◀' && !canBack) || (icon === '▶' && !canFwd)
        const acts = [goBack, goFwd, () => navigate(page), () => navigate('home'), () => {}]
        return (
          <button
            key={i}
            className="ie-btn"
            disabled={disabled}
            title={['Back', 'Forward', 'Refresh', 'Home', 'Favourites'][i]}
            style={{
              border: 'none', borderRadius: 0, background: 'transparent',
              width: 28, height: 22, fontSize: 13, cursor: 'default',
              color: disabled ? '#808080' : '#000',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: 'none',
            }}
            onClick={acts[i]}
          >
            {icon}
          </button>
        )
      })}
      <Sep vertical />
      <span style={{ fontSize: 11, fontFamily: 'var(--font)', marginRight: 4, flexShrink: 0 }}>Address</span>
      <div style={{ flex: 1, background: '#fff', boxShadow: BEVEL_SUNKEN, height: 20, display: 'flex', alignItems: 'center', padding: '0 6px', overflow: 'hidden' }}>
        <span style={{ fontSize: 11, fontFamily: 'var(--font)', color: '#000080', textDecoration: 'underline', whiteSpace: 'nowrap' }}>
          {PAGE_URLS[page] || PAGE_URLS.home}
        </span>
      </div>
      <Btn small style={{ minWidth: 36, marginLeft: 4 }}>Go</Btn>
    </div>
  )

  const statusBar = (
    <>
      <StatusCell flex={1}>
        {loading
          ? <span style={{ animation: 'pulse 0.5s steps(2) infinite' }}>🔄 {statusMsg}</span>
          : '✓ ' + statusMsg}
      </StatusCell>
      <StatusCell>Internet zone</StatusCell>
      <StatusCell>
        {loading
          ? <ProgressBar value={loadPct} max={100} style={{ width: 80, height: 12 }} />
          : '🔒'}
      </StatusCell>
    </>
  )

  const winW = Math.min(1060, (window.innerWidth || 1280) - 80)
  const winH = Math.min(700, (window.innerHeight || 800) - 60)

  const desktopIcons = [
    { icon: '🏃', label: 'Races',   action: () => { setMin(false); navigate('upcoming') } },
    { icon: '🏆', label: 'Results', action: () => { setMin(false); navigate('results') } },
    { icon: '📋', label: 'Sign Up', action: () => { setMin(false); navigate('signup') } },
    { icon: '🗺',  label: 'GPX',    action: () => { setMin(false); navigate('gpx') } },
    { icon: '🎨', label: 'Tweaks',  action: () => window.postMessage({ type: '__activate_edit_mode' }, '*') },
    { icon: '🔧', label: 'Admin',   action: () => setAdminOpen(o => !o) },
  ]

  return (
    <AppCtx.Provider value={ctx}>
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>

        {/* Desktop dot pattern */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)',
          backgroundSize: '4px 4px',
          pointerEvents: 'none',
          zIndex: 0,
        }} />

        {/* Desktop icons */}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 12, zIndex: 5 }}>
          {desktopIcons.map((item, i) => (
            <DesktopIcon key={i} icon={item.icon} label={item.label} onDoubleClick={item.action} />
          ))}
        </div>

        {/* Running figure */}
        <div style={{
          position: 'absolute', bottom: 36, left: 0, fontSize: 20,
          animation: `run ${ctx.runnerDuration}s linear infinite`,
          zIndex: 1, pointerEvents: 'none',
        }}>
          🏃
        </div>

        {/* Browser window */}
        {!minimized && (
          <Window
            title={`TrailBlaze '98 Running Series — ${PAGE_TITLES[page] || 'Home'} — Internet Explorer`}
            icon="🌐"
            width={winW}
            height={winH}
            x={50}
            y={8}
            onClose={() => setMin(true)}
            menuBar={menuBar}
            toolbar={toolbar}
            statusBar={statusBar}
            zIndex={10}
          >
            {loading && (
              <div style={{
                position: 'absolute', inset: 0, background: '#fff', zIndex: 100,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
              }}>
                <div style={{ fontSize: 28 }}>🌐</div>
                <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 9, color: ctx.from }}>Loading...</div>
                <div style={{ width: 240 }}><ProgressBar value={loadPct} max={100} /></div>
                <div style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#808080' }}>{statusMsg}</div>
              </div>
            )}
            <div style={{ height: '100%', overflow: 'auto' }}>
              {page === 'home'     && <HomePage       onNavigate={navigate} />}
              {page === 'upcoming' && <UpcomingPage   onNavigate={navigate} />}
              {page === 'detail'   && <RaceDetailPage raceId={raceId} onNavigate={navigate} />}
              {page === 'results'  && <ResultsPage    onNavigate={navigate} />}
              {page === 'signup'   && <SignUpPage      defaultRaceId={raceId} onNavigate={navigate} />}
              {page === 'gpx'      && <GPXPage         defaultRaceId={raceId} />}
            </div>
          </Window>
        )}

        {/* Admin panel */}
        {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}

        {/* Taskbar */}
        <Taskbar
          windows={[
            { id: 'browser', icon: '🌐', title: `TrailBlaze '98 — ${PAGE_TITLES[page] || 'Home'}` },
            ...(adminOpen ? [{ id: 'admin', icon: '🔧', title: 'Race Director — Admin' }] : []),
          ]}
          activeWindow={minimized ? null : 'browser'}
          onWindowClick={(id) => {
            if (id === 'browser') setMin(false)
            if (id === 'admin') setAdminOpen(o => !o)
          }}
          onStart={navigate}
        />

        {/* Tweaks panel */}
        <TweaksPanel title="🎨 Tweaks">
          <TweakSection label="Colour scheme" />
          <TweakRadio
            label="Theme"
            value={t.theme}
            options={[
              { label: 'Navy',    value: 'navy' },
              { label: 'Forest',  value: 'green' },
              { label: 'Crimson', value: 'crimson' },
              { label: 'Night',   value: 'night' },
            ]}
            onChange={v => setTweak('theme', v)}
          />
          <TweakSection label="Animations" />
          <TweakRadio
            label="Speed"
            value={t.speed}
            options={['slow', 'normal', 'turbo']}
            onChange={v => setTweak('speed', v)}
          />
        </TweaksPanel>

      </div>
    </AppCtx.Provider>
  )
}
