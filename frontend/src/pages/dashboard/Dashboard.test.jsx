import { afterEach, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { makeQueryClient } from '@/config/session'
import { AuthContext } from '@/hooks/useAuth'
import { ThemeContext } from '@/hooks/useTheme'
import { studentKeys } from '@/hooks/useStudents'
import { api } from '@/services/api'
import { getStudents } from '@/services/studentService'
import { getUserCount } from '@/services/userService'
import { dashboardMetrics, previewRows } from '@/utils/dashboardMetrics'
import Dashboard from './Dashboard'

const rows = [0, 1, 2, 3, 3.5, 4, null, undefined, -1, 5, NaN, '3'].map((gpa, i) => ({
  _id: String(i), age: 20, email: 'student' + i + '@example.org', name: 'Student ' + i, course: i % 2 ? ' Art ' : 'ART', gpa,
}))

afterEach(() => vi.restoreAllMocks())

it('groups courses and includes both endpoints of the GPA scale', () => {
  const metrics = dashboardMetrics(rows)
  expect(metrics).toMatchObject({ total: 12, recorded: 6, missing: 6, average: 2.25,
    courses: [{ label: 'ART', count: 12 }] })
  expect(metrics.bands.map(b => b.count)).toEqual([1, 1, 1, 1, 2])
})

it('distinguishes zero from unavailable averages', () => {
  expect(dashboardMetrics([]).average).toBeNull()
  expect(dashboardMetrics(rows.slice(6)).average).toBeNull()
  expect(dashboardMetrics([rows[0]]).average).toBe(0)
})

it('matches the selected chart grouping and limits the directory', () => {
  expect(previewRows(rows, { course: 'art' })).toEqual(rows.slice(0, 5))
  expect(previewRows(rows, { band: 0 })).toEqual([rows[0]])
  expect(previewRows(rows, { band: 4 })).toEqual(rows.slice(4, 6))
})

it('requests protected student data and shares concurrent fetches', async () => {
  const get = vi.spyOn(api.client, 'get').mockResolvedValue({ data: { success: true, data: rows } })
  const client = makeQueryClient()
  const fetch = () => client.fetchQuery({ queryKey: studentKeys.list, queryFn: getStudents })
  await Promise.all([fetch(), fetch()])
  expect(await fetch()).toEqual(rows)
  expect(get).toHaveBeenCalledExactlyOnceWith('/students', { protected: true, signal: expect.any(AbortSignal) })
})

it('aborts the Axios signal when the student query is cancelled', async () => {
  const response = Promise.withResolvers()
  const get = vi.spyOn(api.client, 'get').mockReturnValue(response.promise)
  const client = makeQueryClient()
  const pending = client.prefetchQuery({ queryKey: studentKeys.list, queryFn: getStudents })
  const { signal } = get.mock.calls[0][1]
  expect(signal.aborted).toBe(false)
  await client.cancelQueries({ queryKey: studentKeys.list })
  expect(signal.aborted).toBe(true)
  response.resolve({ data: { success: true, data: rows } })
  await pending
  expect(client.getQueryData(studentKeys.list)).toBeUndefined()
})

it.each([true, false])('uses server totals for activeOnly=%s', async active => {
  const get = vi.spyOn(api.client, 'get').mockResolvedValue({
    data: { success: true, data: [{}], pagination: { total: 71 } },
  })
  expect(await getUserCount(active)).toBe(71)
  expect(get).toHaveBeenCalledWith('/users', { protected: true,
    params: { select: '_id', page: 1, limit: 1, ...(active && { isActive: 'true' }) } })
})

it('does not report malformed responses as zero', async () => {
  vi.spyOn(api.client, 'get').mockResolvedValue({ data: { success: true } })
  await expect(getStudents()).rejects.toThrow()
  await expect(getUserCount()).rejects.toThrow()
})

function render(client, role = 'user') {
  return renderToStaticMarkup(<MemoryRouter><QueryClientProvider client={client}>
    <ThemeContext.Provider value={{ reducedMotion: true }}>
      <AuthContext.Provider value={{ user: { name: 'Test User', role } }}><Dashboard /></AuthContext.Provider>
    </ThemeContext.Provider>
  </QueryClientProvider></MemoryRouter>)
}

it('shows loading before student records arrive', () => {
  expect(render(makeQueryClient())).toContain('Loading student overview')
})

it('offers retry on request errors', async () => {
  const client = makeQueryClient()
  // Preserve the failed query for static rendering instead of retrying on mount.
  client.setQueryDefaults(studentKeys.list, { retryOnMount: false })
  await client.prefetchQuery({ queryKey: studentKeys.list, queryFn: async () => { throw Error('offline') } })
  expect(render(client)).toContain('Retry')
})

it.each(['admin', 'user'])('shows account data only to admins for %s', role => {
  const client = makeQueryClient()
  client.setQueryData(studentKeys.list, [])
  client.setQueryData(['users', 'count', false], 52)
  client.setQueryData(['users', 'count', true], 43)
  const html = render(client, role)
  expect(html).toContain('No students yet')
  expect(html.includes('Total users')).toBe(role === 'admin')
  expect(html.includes('Active users')).toBe(role === 'admin')
  expect(html.includes('href="/users"')).toBe(role === 'admin')
})
