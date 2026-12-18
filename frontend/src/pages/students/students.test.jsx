import { afterEach, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { makeQueryClient, sessionKey, replaceSession } from '@/config/session'
import { AuthContext } from '@/hooks/useAuth'
import { studentKeys, writeStudent } from '@/hooks/useStudents'
import { AdminRoute, ProtectedRoute } from '@/routes/Guards'
import { api } from '@/services/api'
import { getStudent, getStudents } from '@/services/studentService'
import { studentSchema } from '@/schemas/student'
import { directory, changeParams } from '@/utils/studentFilters'
import { dashboardMetrics } from '@/utils/dashboardMetrics'
import Students from './Students'
import StudentDetails from './StudentDetails'
import StudentEditor from './StudentEditor'

const values = { name: 'Ada Green', email: 'ada@example.org', age: 18, course: 'Fine Arts', gpa: 0 }
const id = 'a'.repeat(24)
const row = { ...values, _id: id }
const rows = [row,
  { ...row, _id: 'b'.repeat(24), name: 'Bea', email: 'box@example.org', age: 22, course: 'Design', gpa: null },
  { ...row, _id: 'c'.repeat(24), name: 'Zoe', age: 16, course: 'Fine  Arts', gpa: 3 },
]
const params = text => new URLSearchParams(text)
afterEach(() => vi.restoreAllMocks())

it.each([16, 100, '18'])('accepts age %s', age => {
  expect(studentSchema.parse({ ...values, age }).age).toBe(Number(age))
})
it.each([15, 101, 18.5, '', null])('rejects age %s', age => {
  expect(studentSchema.safeParse({ ...values, age }).success).toBe(false)
})
it.each([[0, 0], ['0', 0], [4, 4], ['3.75', 3.75], ['', null], [null, null], [undefined, undefined]])(
  'normalizes GPA %s', (gpa, expected) => {
    expect(studentSchema.parse({ ...values, gpa }).gpa).toBe(expected)
  })
it.each([{ gpa: -1 }, { gpa: 4.1 }, { gpa: 'invalid' }, { email: 'bad' }, { course: '  ' },
  { name: 'a'.repeat(51) }, { name: '' }, { role: 'admin' }])('rejects unsupported input %o', patch => {
  expect(studentSchema.safeParse({ ...values, ...patch }).success).toBe(false)
})
it('trims and lowercases email', () => {
  expect(studentSchema.parse({ ...values, email: ' ADA@Example.org ' })).toEqual(values)
})

it.each([['q=BOX', 'Bea'], ['q=green', 'Ada Green'], ['course=fine+arts&range=high', 'Zoe'],
  ['range=missing', 'Bea'], ['range=low', 'Ada Green'], ['sort=age', 'Zoe'],
  ['sort=course', 'Bea'], ['sort=gpa&dir=desc', 'Zoe'], ['sort=name&dir=desc', 'Zoe']])(
  'filters and sorts %s', (query, name) => {
    expect(directory(rows, params(query)).rows[0].name).toBe(name)
    expect(rows[0]).toBe(row)
  })
it('clamps invalid pages and ignores unknown options', () => {
  expect(directory(rows, params('size=0&page=-5&sort=constructor&range=x'))).toMatchObject({
    page: 1, size: 10, sort: 'name', range: '', total: 3,
  })
  expect(directory(Array(53).fill(row), params('page=90&size=25')).rows).toHaveLength(3)
})
it('preserves sort and removes the page after changing filters', () => {
  expect(changeParams(params('page=2&sort=gpa&range=low'), { q: 'a+b', range: '' }).toString())
    .toBe('sort=gpa&q=a%2Bb')
})

function setup(role = 'admin') {
  const client = makeQueryClient()
  client.setQueryData(sessionKey, { role })
  client.setQueryData(studentKeys.list, rows)
  client.setQueryData(studentKeys.detail(id), row)
  return client
}

it('uses the protected detail API and rejects malformed IDs locally', async () => {
  const get = vi.spyOn(api.client, 'get').mockResolvedValue({ data: { success: true, data: row } })
  expect(await getStudent(id)).toEqual(row)
  await expect(getStudent('..')).rejects.toThrow('Invalid student ID')
  expect(get).toHaveBeenCalledExactlyOnceWith('/students/' + id, { protected: true })
})

it.each([['create', 'post'], ['update', 'put']])('synchronizes %s with details and dashboard', async (operation, method) => {
  const client = setup()
  const changed = { ...values, gpa: 4 }
  const saved = { ...changed, _id: id }
  const write = vi.spyOn(api.client, method).mockResolvedValue({ data: { success: true, data: saved } })
  await writeStudent(client, { operation, id: operation === 'create' ? undefined : id, values: changed })
  expect(write).toHaveBeenCalledExactlyOnceWith(operation === 'create' ? '/students' : '/students/' + id,
    changed, { protected: true })
  expect(client.getQueryData(studentKeys.detail(id))).toEqual(saved)
  expect(dashboardMetrics(client.getQueryData(studentKeys.list)).average).toBe(3.5)
  expect(client.getQueryState(studentKeys.list).isInvalidated).toBe(true)
  vi.spyOn(api.client, 'get').mockResolvedValue({ data: { success: true, data: [saved] } })
  const refreshed = await client.fetchQuery({ queryKey: studentKeys.list, queryFn: getStudents })
  expect(dashboardMetrics(refreshed).average).toBe(4)
})
it('handles a 204 deletion without reading the body', async () => {
  const client = setup()
  const remove = vi.spyOn(api.client, 'delete').mockResolvedValue({ status: 204, get data() { throw Error('empty') } })
  await writeStudent(client, { operation: 'delete', id })
  expect(remove).toHaveBeenCalledExactlyOnceWith('/students/' + id, { protected: true })
  expect(client.getQueryData(studentKeys.detail(id))).toBeUndefined()
  expect(dashboardMetrics(client.getQueryData(studentKeys.list)).total).toBe(2)
  expect(client.getQueryState(studentKeys.list).isInvalidated).toBe(true)
})
it.each([['create', 'post', 409], ['update', 'put', 409], ['update', 'put', 403], ['delete', 'delete', 500]])(
  'preserves cached records on %s failure %s %s', async (operation, method, status) => {
    const client = setup()
    const error = { response: { status } }
    vi.spyOn(api.client, method).mockRejectedValue(error)
    await expect(writeStudent(client, { operation, id, values })).rejects.toBe(error)
    expect(client.getQueryData(studentKeys.detail(id))).toEqual(row)
    expect(client.getQueryState(studentKeys.list).isInvalidated).toBe(false)
  })
it('prevents non-admin writes before the API call', async () => {
  const write = vi.spyOn(api.client, 'post').mockRejectedValue(Error('unexpected'))
  await expect(writeStudent(setup('user'), { operation: 'create', values })).rejects.toThrow('Administrator')
  expect(write).not.toHaveBeenCalled()
})
it('does not restore a detail cache after logout during a write', async () => {
  const client = setup()
  vi.spyOn(api.client, 'put').mockResolvedValue({ data: { success: true, data: row } })
  const pending = writeStudent(client, { operation: 'update', id, values })
  replaceSession(client, null)
  await pending
  expect(client.getQueryData(studentKeys.detail(id))).toBeUndefined()
})

function render(path, role, client = setup(role)) {
  return renderToStaticMarkup(<QueryClientProvider client={client}>
    <MemoryRouter initialEntries={[path]}>
      <AuthContext.Provider value={{ user: { role } }}>
        <Routes><Route element={<ProtectedRoute />}>
          <Route path="/students" element={<Students />} />
          <Route path="/students/:id" element={<StudentDetails />} />
          <Route element={<AdminRoute />}>
            <Route path="/students/new" element={<StudentEditor />} />
            <Route path="/students/:id/edit" element={<StudentEditor />} />
          </Route>
        </Route></Routes>
      </AuthContext.Provider>
    </MemoryRouter>
  </QueryClientProvider>)
}
it.each(['admin', 'user'])('renders directory and details for %s', role => {
  const list = render('/students?q=green', role)
  expect(list).toContain('Ada Green')
  expect(list).not.toContain('Bea')
  expect(list).toContain('aria-sort="ascending"')
  expect(list).toContain('Actions for Ada Green')
  expect(list.includes('Add student')).toBe(role === 'admin')
  expect(list).toContain('/students/' + id + '?q=green')
  const details = render('/students/' + id, role)
  for (const text of [id, row.name, row.email, row.course, '0.00', '18']) expect(details).toContain(text)
  expect(details.includes('Delete')).toBe(role === 'admin')
  expect(details.includes('Edit student')).toBe(role === 'admin')
})
it.each(['/students/new', '/students/' + id + '/edit'])('guards direct access to %s', path => {
  expect(render(path, 'user')).not.toContain('<form')
  expect(render(path, 'admin')).toContain('name="gpa"')
})
it('shows loading, empty and no-match states', () => {
  const client = makeQueryClient()
  expect(render('/students', 'user', client)).toContain('Loading student records')
  client.setQueryData(studentKeys.list, [])
  expect(render('/students', 'user', client)).toContain('No students yet')
  expect(render('/students?q=unmatched', 'user')).toContain('No matching students')
})
