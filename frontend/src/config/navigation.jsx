import { matchPath } from 'react-router-dom'
import { LayoutDashboard, GraduationCap, UsersRound, CircleUserRound, Settings, LockKeyhole, UserPlus, Pencil } from 'lucide-react'

export const sections = [
  { path: '/dashboard', title: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { path: '/students', title: 'Students', icon: GraduationCap, group: 'Workspace', description: 'Browse the student directory and individual records.' },
  { path: '/users', title: 'Users', icon: UsersRound, group: 'Workspace', admin: true, description: 'Manage user accounts and access permissions.' },
  { path: '/profile', title: 'Profile', icon: CircleUserRound, group: 'Account', description: 'View and update your personal details and avatar.' },
  { path: '/settings', title: 'Settings', icon: Settings, group: 'Account', description: 'Manage your account preferences and security.' },
]

// Match static routes before IDs when building breadcrumbs.
export const pages = [
  ...sections,
  { path: '/students/new', title: 'Add student', parent: '/students', admin: true, icon: UserPlus },
  { path: '/students/:id', title: 'Student details', parent: '/students', icon: GraduationCap },
  { path: '/students/:id/edit', title: 'Edit student', parent: '/students/:id', admin: true, icon: Pencil },
  { path: '/users/new', title: 'Add user', parent: '/users', admin: true, icon: UserPlus },
  { path: '/users/:id', title: 'User details', parent: '/users', admin: true, icon: CircleUserRound },
  { path: '/users/:id/edit', title: 'Edit user', parent: '/users/:id', admin: true, icon: Pencil },
  { path: '/settings/password', title: 'Change password', parent: '/settings', icon: LockKeyhole },
]

export function navigationFor(role) {
  return sections.filter(item => !item.admin || role === 'admin')
}

export function breadcrumbsFor(pathname) {
  const match = pages.find(page => matchPath(page.path, pathname))
  if (!match) return []
  const crumbs = []
  const { params } = matchPath(match.path, pathname)
  for (let page = match; page; page = pages.find(item => item.path === page.parent)) {
    crumbs.unshift({ title: page.title, path: page.path.replace(':id', encodeURIComponent(params.id)) })
  }
  if (match.path !== '/dashboard') crumbs.unshift({ title: 'Overview', path: '/dashboard' })
  return crumbs
}
