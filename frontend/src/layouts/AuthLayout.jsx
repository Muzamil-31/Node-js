import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Pause, Play } from 'lucide-react'
import { Brand } from '@/components/common/Brand'
import { ThemeSwitch } from '@/components/common/ThemeSwitch'
import { AuroraBackground } from '@/components/common/AuroraBackground'
import { useMedia, useTheme } from '@/hooks/useTheme'
import Campus from '@/components/auth/Campus'

export default function AuthLayout() {
  const { pathname } = useLocation()
  const { reducedMotion } = useTheme()
  const desktop = useMedia('(min-width: 821px)')
  const [paused, setPaused] = useState(false)
  return <main className="auth-shell">
    <aside className="campus">
      {desktop && <AuroraBackground paused={paused} />}
      <Brand />
      <div className="campus-message">
        <p>Your campus,<br /><span>in one place.</span></p>
        <div>Student records and academic insights, together in one workspace.</div>
      </div>
      <Campus />
      {!reducedMotion && <button className="pause" type="button" aria-label={paused ? 'Play background' : 'Pause background'}
        onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
    </aside>
    <div className="auth-pane">
      <header><Brand /><ThemeSwitch /></header>
      <div className="auth-body" key={pathname}><Outlet /></div>
    </div>
  </main>
}
