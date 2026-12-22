import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { breadcrumbsFor, navigationFor, pages } from '@/config/navigation'
import { normalizeUser } from '@/services/authService'
import { Sidebar } from './Sidebar'
import { Breadcrumbs } from './Breadcrumbs'

describe('workspace navigation', () => {
  it.each(['user', 'admin'])('renders authorized links and current section for %s', role => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/students/example']}>
        <Sidebar open role={role} />
      </MemoryRouter>,
    )
    expect(html.includes('href="/users"')).toBe(role === 'admin')
    expect(html).toMatch(/aria-current="page"[^>]*href="\/students"|href="\/students"[^>]*aria-current="page"/)
    expect(html).toContain('Sign out')
    expect(html).toContain('href="/settings"')
  })

  it('restricts management operations even when opened directly', () => {
    expect(pages.filter(p => p.admin).map(p => p.path).sort()).toEqual(
      ['/students/new', '/students/:id/edit', '/users', '/users/:id', '/users/new', '/users/:id/edit'].sort(),
    )
    expect(navigationFor(undefined).some(p => p.admin)).toBe(false)
  })

  it.each([
    ['/dashboard', ['Overview']],
    ['/students/new', ['Overview', 'Students', 'Add student']],
    ['/users/123', ['Overview', 'Users', 'User details']],
    ['/settings/password', ['Overview', 'Settings', 'Change password']],
    ['/unknown', []],
  ])('labels %s', (url, titles) => {
    expect(breadcrumbsFor(url).map(item => item.title)).toEqual(titles)
  })

  it('links an edit breadcrumb to the actual student detail path', () => {
    const html = renderToStaticMarkup(<MemoryRouter initialEntries={['/students/123/edit']}>
      <Breadcrumbs />
    </MemoryRouter>)
    expect(html).toContain('href="/students/123"')
    expect(html).toContain('aria-current="page">Edit student')
  })

  it('preserves the profile avatar and excludes session data', () => {
    const data = { _id: '1', name: 'Sample', role: 'user', email: 'sample@example.org', avatar: '/example.png' }
    const user = normalizeUser({ data, token: 'ignored' })
    expect(user.avatar).toBe(data.avatar)
    expect(user).not.toHaveProperty('token')
  })
})
