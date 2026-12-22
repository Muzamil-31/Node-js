import { afterEach, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { makeQueryClient, sessionKey } from '@/config/session'
import { AuthContext } from '@/hooks/useAuth'
import { userKeys, writeUser } from '@/hooks/useUsers'
import Users from '@/pages/users/Users'
import { PasswordField } from '@/components/common/Fields'
import { api, errorMessage } from './api'
import { normalizeUser } from './authService'
import { getStudents, getStudent } from './studentService'
import { getUsers, getUser } from './userService'

const id = 'a'.repeat(24)
const admin = { id, name: 'Admin', email: 'admin@example.org', role: 'admin' }
const member = { _id: 'b'.repeat(24), name: 'Member', email: 'member@example.org', role: 'user', isActive: true }

afterEach(() => vi.restoreAllMocks())

function directory(client) {
  return renderToStaticMarkup(<QueryClientProvider client={client}>
    <MemoryRouter initialEntries={['/users?page=2']}>
      <AuthContext.Provider value={{ user: admin }}><Users /></AuthContext.Provider>
    </MemoryRouter>
  </QueryClientProvider>)
}

it('keeps a pending second page mounted until pagination arrives', () => {
  const client = makeQueryClient()
  expect(directory(client)).toContain('Loading user records')
  client.setQueryData(userKeys.list({ page: '2', limit: '10', sort: 'name' }), {
    data: [member], pagination: { page: 2, pages: 2, total: 11 },
  })
  expect(directory(client)).toContain('11–11 of 11')
})

it('does not redirect away from a failed second page', async () => {
  const client = makeQueryClient()
  client.setQueryDefaults(['users'], { retryOnMount: false })
  await client.prefetchQuery({ queryKey: userKeys.list({ page: '2', limit: '10', sort: 'name' }),
    queryFn: async () => { throw Error('offline') } })
  expect(directory(client)).toContain('Retry')
})

it('rejects incomplete session data before rendering the account menu', () => {
  expect(() => normalizeUser({ data: { id, role: 'user' } })).toThrow()
})

it('never renders an object as an error message', () => {
  expect(typeof errorMessage({ response: { status: 400, data: { message: { nested: true } } } })).toBe('string')
})

it.each([
  ['student details', () => getStudent(id), { _id: id }],
  ['user details', () => getUser(id), { _id: id }],
  ['student search', () => getStudents(), [{ _id: id, name: 'Name', course: 'Art' }]],
  ['user directory', () => getUsers({}), [null]],
  ['pagination', () => getUsers({}), [member]],
])('rejects malformed %s responses', async (_, read, data) => {
  vi.spyOn(api.client, 'get').mockResolvedValue({ data: { success: true, data, pagination: { total: 1 } } })
  await expect(read()).rejects.toThrow()
})

it('distinguishes password visibility controls by field name', () => {
  const html = renderToStaticMarkup(<PasswordField label="Current password" />)
  expect(html).toContain('aria-label="Show current password"')
})

it('creates, edits and deletes a user through protected operations and evicts the detail', async () => {
  const client = makeQueryClient()
  client.setQueryData(sessionKey, admin)
  const created = { data: { success: true, data: member } }
  const post = vi.spyOn(api.client, 'post').mockResolvedValue(created)
  const put = vi.spyOn(api.client, 'put').mockResolvedValue({ data: { success: true, data: { ...member, name: 'Updated' } } })
  const remove = vi.spyOn(api.client, 'delete').mockResolvedValue({ data: { success: true, data: {} } })
  const values = { name: member.name, email: member.email, password: 'fixture-only', role: 'user', isActive: true }
  await writeUser(client, { operation: 'create', values })
  expect(post).toHaveBeenCalledExactlyOnceWith('/users', values, { protected: true })
  const edit = { name: 'Updated', email: member.email }
  await writeUser(client, { operation: 'update', id: member._id, values: edit })
  expect(put).toHaveBeenCalledExactlyOnceWith('/users/' + member._id, edit, { protected: true })
  expect(client.getQueryData(userKeys.detail(member._id)).name).toBe('Updated')
  await writeUser(client, { operation: 'delete', id: member._id })
  expect(remove).toHaveBeenCalledExactlyOnceWith('/users/' + member._id, { protected: true })
  expect(client.getQueryData(userKeys.detail(member._id))).toBeUndefined()
})

it('blocks non-admin mutations and rejects invalid IDs before dispatch', async () => {
  const client = makeQueryClient()
  client.setQueryData(sessionKey, { ...admin, role: 'user' })
  const get = vi.spyOn(api.client, 'get').mockRejectedValue(Error('unexpected'))
  const put = vi.spyOn(api.client, 'put').mockRejectedValue(Error('unexpected'))
  await expect(writeUser(client, { operation: 'setActive', id, values: { isActive: false } })).rejects.toThrow()
  await expect(getUser('invalid')).rejects.toThrow()
  expect(put).not.toHaveBeenCalled()
  expect(get).not.toHaveBeenCalled()
})
