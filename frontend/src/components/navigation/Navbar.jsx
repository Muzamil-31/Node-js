import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Hint } from '@/components/common/Overlays'
import { ThemeSwitch } from '@/components/common/ThemeSwitch'
import { Breadcrumbs } from './Breadcrumbs'
import { MobileSidebar } from './MobileSidebar'
import { UserMenu } from './UserMenu'

export function Navbar({ mobile, user, open, onToggle, onLogout }) {
  const label = open ? 'Collapse sidebar' : 'Expand sidebar'
  return <header className="workspace-bar">
    {mobile ? <MobileSidebar role={user.role} onLogout={onLogout} /> :
      <Hint text={label}>
        <button type="button" className="shell-control" aria-label={label}
          aria-expanded={open} aria-controls="desktop-navigation" onClick={onToggle}>
          {open ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
        </button>
      </Hint>}
    <Breadcrumbs />
    <div className="workspace-tools">
      <ThemeSwitch />
      <UserMenu user={user} onLogout={onLogout} />
    </div>
  </header>
}
