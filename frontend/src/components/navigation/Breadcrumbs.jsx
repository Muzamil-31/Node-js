import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { breadcrumbsFor } from '@/config/navigation'

export function Breadcrumbs() {
  const { pathname, search } = useLocation()
  const crumbs = breadcrumbsFor(pathname)
  return <nav aria-label="Breadcrumb" className="breadcrumbs">
    <ol>{crumbs.map(({ title, path }, index) => (
      <li key={path}>
        {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
        {index === crumbs.length - 1
          ? <span aria-current="page">{title}</span>
          : <Link to={path.startsWith('/students') ? path + search : path}>{title}</Link>}
      </li>
    ))}</ol>
  </nav>
}
