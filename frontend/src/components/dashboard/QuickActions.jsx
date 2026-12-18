import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { navigationFor } from '@/config/navigation'

export function QuickActions({ role }) {
  return <nav className="panel analytics-panel shortcuts" aria-label="Quick actions">
    <h2>Quick actions</h2>
    {navigationFor(role).filter(item => item.path !== '/dashboard').map(({ path, icon: Icon, title }) =>
      <Link key={path} to={path}><Icon size={17} />{title}<ArrowUpRight size={16} /></Link>)}
  </nav>
}
