import { expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import { AuthContext } from '@/hooks/useAuth'
import { AdminRoute, ProtectedRoute, PublicRoute } from './Guards'

function render(Guard, role, state) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: role ? { role } : null, ...state }}>
        <Routes><Route element={<Guard />}><Route index element={<p>Allowed</p>} /></Route></Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

it.each([
  [PublicRoute, null, true], [PublicRoute, 'user', false],
  [ProtectedRoute, null, false], [ProtectedRoute, 'user', true],
  [AdminRoute, null, false], [AdminRoute, 'user', false], [AdminRoute, 'admin', true],
])('checks guard access for %s and %s', (Guard, role, allowed) => {
  expect(render(Guard, role).includes('Allowed')).toBe(allowed)
})

it('hides private content during restore or network failures', () => {
  expect(render(ProtectedRoute, null, { restoring: true })).toContain('Checking session')
  expect(render(ProtectedRoute, null, { error: new Error() })).toContain('Try again')
})
