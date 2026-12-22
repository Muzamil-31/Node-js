import { afterEach, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { AuthContext } from '@/hooks/useAuth'
import { ThemeContext } from '@/hooks/useTheme'
import { makeQueryClient, sessionKey, replaceSession } from '@/config/session'
import { profileKey, saveAccount } from '@/hooks/useProfile'
import { userKeys, writeUser } from '@/hooks/useUsers'
import { api, createApi } from '@/services/api'
import { authService } from '@/services/authService'
import { schemas, avatarError } from '@/schemas/auth'
import { userCreateSchema, userEditSchema } from '@/schemas/user'
import { parseFilters, changeParams, toListParams } from '@/utils/userFilters'
import { AdminRoute, ProtectedRoute } from '@/routes/Guards'
import Profile from './Profile'
import Settings from './Settings'
import Users from './users/Users'
import UserEditor from './users/UserEditor'

const id = 'a'.repeat(24)
const other = 'b'.repeat(24)
const account = { id, name: 'Test Name', role: 'admin', email: 'user@example.org', isActive: true }
const profile = { ...account, avatar: 'https://example.org/avatar.jpg' }
const password = { currentPassword: 'example-one', newPassword: 'example-two' }
const payload = { name: account.name, email: account.email }

afterEach(() => vi.restoreAllMocks())

function setup(user = account) {
  const client = makeQueryClient()
  client.setQueryData(sessionKey, user)
  return client
}

function render(path, client = setup()) {
  const user = client.getQueryData(sessionKey)
  return renderToStaticMarkup(<QueryClientProvider client={client}>
    <AuthContext.Provider value={{ user }}>
      <ThemeContext.Provider value={{ theme: 'system', setTheme: vi.fn() }}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route element={<Outlet context={{ requestLogout: vi.fn() }} />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings page={{ path }} />} />
                <Route path="/settings/password" element={<Settings page={{ path }} />} />
                <Route element={<AdminRoute />}>
                  <Route path="/users" element={<Users />} />
                  <Route path="/users/new" element={<UserEditor />} />
                  <Route path="/users/:id/edit" element={<UserEditor />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeContext.Provider>
    </AuthContext.Provider>
  </QueryClientProvider>)
}

it.each(['user', 'admin'])('renders protected profile and settings for %s', role => {
  const client = setup({ ...account, role })
  expect(render('/profile', client)).toContain('Loading profile')
  client.setQueryData(profileKey(id), { ...profile, role })
  const html = render('/profile', client)
  for (const text of [account.name, account.email, 'Active', 'Choose avatar', 'Save changes', 'image/webp']) {
    expect(html).toContain(text)
  }
  expect(html.includes('Administrator')).toBe(role === 'admin')
  const settings = render('/settings', client)
  expect(settings).toContain('aria-pressed="true"')
  expect(settings).toContain('href="/settings/password"')
  expect(render('/settings/password', client).match(/type="password"/g)).toHaveLength(3)
})

it.each(['/profile', '/settings', '/settings/password'])('blocks signed out access to %s', path => {
  expect(render(path, setup(null))).toBe('')
})

it('validates the account payload and password confirmation', () => {
  expect(schemas.profile.parse({ name: ' Test Name ', email: ' USER@EXAMPLE.ORG ' })).toEqual(payload)
  for (const patch of [{ name: ' ' }, { name: 'x'.repeat(51) }, { email: 'bad' }, { role: 'admin' }]) {
    expect(schemas.profile.safeParse({ ...payload, ...patch }).success).toBe(false)
  }
  const valid = { ...password, confirmPassword: password.newPassword }
  expect(schemas.changePassword.safeParse(valid).success).toBe(true)
  for (const patch of [{ confirmPassword: 'no' }, { currentPassword: 'short' }, { currentPassword: 'é'.repeat(37) }]) {
    expect(schemas.changePassword.safeParse({ ...valid, ...patch }).success).toBe(false)
  }
})

it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s at the size boundary', type => {
  expect(avatarError({ type, size: 2097152 })).toBe('')
  expect(avatarError({ type, size: 2097153 })).toBeTruthy()
  expect(avatarError({ type: 'image/svg+xml', size: 80 })).toBeTruthy()
  expect(avatarError({ type, size: 0 })).toBeTruthy()
})

it('uses the own-profile endpoints and only sends supported fields', async () => {
  const result = { data: { success: true, data: { ...profile, sessions: [], tokenVersion: 10 } } }
  const client = { get: vi.fn().mockResolvedValue(result), put: vi.fn().mockResolvedValue(result) }
  const service = authService({ client })
  expect(await service.getProfile()).toEqual(profile)
  expect(client.get).toHaveBeenCalledWith('/users/profile/me', { protected: true })
  expect(await service.updateProfile(profile)).toEqual(profile)
  expect(client.put).toHaveBeenCalledWith('/users/profile/me', payload, { protected: true })
})

it('uploads one multipart avatar and accepts the partial response', async () => {
  const put = vi.fn().mockResolvedValue({ data: { success: true, data: { avatar: profile.avatar } } })
  const file = new File(['mock'], 'photo.png', { type: 'image/png' })
  expect(await authService({ client: { put } }).uploadAvatar(file)).toEqual({ avatar: profile.avatar })
  const [url, body, config] = put.mock.calls[0]
  expect(url).toBe('/users/avatar')
  expect(config.protected).toBe(true)
  expect([...body.keys()]).toEqual(['avatar'])
  expect(body.get('avatar').name).toBe('photo.png')
})

it.each([false, true])('does not expire the session for incorrect password after refresh=%s', async expired => {
  const calls = []
  const mock = createApi(async config => {
    calls.push(config.url)
    if (config.url === '/auth/refresh') return { status: 200, data: {}, config }
    const message = expired && !config.retried ? 'Authentication required' : 'Password is incorrect'
    throw Object.assign(new Error('rejected'), { config, response: { status: 401, data: { message } } })
  })
  const expire = vi.fn()
  mock.onExpiry(expire)
  await expect(authService(mock).updatePassword(password)).rejects.toThrow()
  expect(expire).not.toHaveBeenCalled()
  expect(calls).toHaveLength(expired ? 3 : 1)
})

it('preserves the avatar on password change and invalidates account queries', async () => {
  const client = setup(profile)
  client.setQueryData(profileKey(id), profile)
  client.setQueryData(userKeys.detail(id), profile)
  const put = vi.fn().mockResolvedValue({ data: { user: { id, ...payload, role: 'admin' } } })
  const service = authService({ client: { put } })
  await saveAccount(client, () => service.updatePassword({ ...password, confirmPassword: password.newPassword }))
  expect(put).toHaveBeenCalledWith('/auth/updatepassword', password, { protected: true })
  expect(client.getQueryData(sessionKey)).toEqual(profile)
  expect(client.getQueryState(userKeys.detail(id)).isInvalidated).toBe(true)
  await saveAccount(client, async () => ({ avatar: 'updated' }))
  expect(client.getQueryData(profileKey(id)).avatar).toBe('updated')
  expect(client.getQueryData(sessionKey).avatar).toBe('updated')
})

it('does not restore a session after logout or cache a rejected update', async () => {
  const client = setup()
  await expect(saveAccount(client, async () => { throw Error('conflict') })).rejects.toThrow('conflict')
  expect(client.getQueryData(sessionKey)).toEqual(account)
  const pending = saveAccount(client, async () => profile)
  replaceSession(client, null)
  await pending
  expect(client.getQueryData(sessionKey)).toBeNull()
  expect(client.getQueryData(profileKey(id))).toBeUndefined()
})

it('exposes the Radix switch on create and limits edit submissions to details', () => {
  const client = setup()
  client.setQueryData(userKeys.detail(id), { ...account, _id: id })
  expect(render('/users/new', client)).toContain('role="switch"')
  expect(render('/users/' + id + '/edit', client)).not.toContain('name="password"')
  expect(userCreateSchema.safeParse({ ...payload, password: 'example', isActive: false }).success).toBe(true)
  expect(userEditSchema.safeParse(payload).success).toBe(true)
  expect(userEditSchema.safeParse({ ...payload, role: 'admin' }).success).toBe(false)
  expect(render('/users/new', setup({ ...account, role: 'user' }))).toBe('')
})

it('renders account statuses with the current administrator switch disabled', () => {
  const client = setup()
  const params = toListParams(parseFilters(new URLSearchParams()))
  client.setQueryData(userKeys.list(params), {
    data: [{ ...account, _id: id }, { ...account, name: 'Other', _id: other, isActive: false }],
    pagination: { page: 1, total: 2, pages: 1 },
  })
  client.setQueryData(userKeys.count({ role: 'admin' }), 2)
  const html = render('/users', client)
  expect(html.match(/role="switch"/g)).toHaveLength(2)
  expect(html).toMatch(/<button(?=[^>]*disabled)(?=[^>]*Active account for Test Name)/)
  expect(html).toContain('aria-checked="false"')
  expect(html).toContain('Administrators</p><strong>2')
})

it.each([true, false])('sends boolean status %s and invalidates counts, lists and details', async isActive => {
  const client = setup()
  const keys = [userKeys.count(true), userKeys.count(false), userKeys.count({ role: 'admin' }), userKeys.list({})]
  for (const key of keys) client.setQueryData(key, 1)
  const put = vi.spyOn(api.client, 'put').mockResolvedValue({ data: { success: true, data: { ...payload, role: 'user', _id: other, isActive } } })
  await writeUser(client, { operation: 'setActive', id: other, values: { isActive } })
  expect(put).toHaveBeenCalledExactlyOnceWith('/users/' + other, { isActive }, { protected: true })
  for (const key of [...keys, userKeys.detail(other)]) expect(client.getQueryState(key).isInvalidated).toBe(true)
})

it.each([['setActive', { isActive: false }], ['update', { isActive: false }], ['update', { role: 'user' }], ['delete', {}]])(
  'rejects unsafe own account action %s %j', async (operation, values) => {
    const put = vi.spyOn(api.client, 'put').mockRejectedValue(Error('unexpected'))
    const remove = vi.spyOn(api.client, 'delete').mockRejectedValue(Error('unexpected'))
    await expect(writeUser(setup(), { operation, values, id: id.toUpperCase() })).rejects.toThrow(/own account/)
    expect(put).not.toHaveBeenCalled()
    expect(remove).not.toHaveBeenCalled()
  })

it('keeps UI pagination separate from API filters', () => {
  const params = changeParams(new URLSearchParams('page=3&sort=name'), { size: 25, dir: 'desc', isActive: 'false' })
  expect(toListParams(parseFilters(params))).toEqual({ page: '1', limit: '25', sort: '-name', isActive: 'false' })
})
