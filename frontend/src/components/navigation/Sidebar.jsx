import { LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { navigationFor } from '@/config/navigation'
import { Brand } from '@/components/common/Brand'
import { Hint } from '@/components/common/Overlays'
import { DesktopSidebar, SidebarProvider } from '@/components/ui/aceternity/Sidebar'
import { SidebarItem } from './SidebarItem'

export function Navigation({ role, compact = false, onNavigate, onLogout }) {
  const items = navigationFor(role)
  const logout = <button type="button" className="rail-item" aria-label="Sign out"
    onClick={event => onLogout(event.currentTarget)}>
    <LogOut size={19} aria-hidden="true" /><span className="rail-label">Sign out</span>
  </button>
  return <>
    <div className="rail-head">
      <Link to="/dashboard" aria-label="EduManage overview" onClick={onNavigate}><Brand /></Link>
    </div>
    <nav className="rail-navigation" aria-label="Main navigation">
      {['Workspace', 'Account'].map(group => <div key={group} className="rail-group">
        <h2>{group}</h2>
        {items.filter(item => item.group === group).map(item =>
          <SidebarItem key={item.path} item={item} compact={compact} onNavigate={onNavigate} />)}
      </div>)}
    </nav>
    <footer className="rail-footer">
      {compact ? <Hint text="Sign out" side="right">{logout}</Hint> : logout}
    </footer>
  </>
}

export function Sidebar({ open, setOpen, role, onLogout, reducedMotion }) {
  return <SidebarProvider open={open} setOpen={setOpen} animate={!reducedMotion}>
    <DesktopSidebar id="desktop-navigation">
      <Navigation role={role} compact={!open} onLogout={onLogout} />
    </DesktopSidebar>
  </SidebarProvider>
}
