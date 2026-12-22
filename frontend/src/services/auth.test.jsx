import { describe, expect, it, vi } from 'vitest'
import { createApi, errorMessage } from './api'
import { authService } from './authService'
import { schemas } from '@/schemas/auth'
import { makeQueryClient, replaceSession, sessionKey } from '@/config/session'

const account = { id: 'example', name: 'Test', role: 'user', email: 'test@example.org' }
const login = { email: account.email, password: 'sample-value' }
const registration = { ...login, name: 'Test', confirmPassword: login.password }

function mock(handler) {
  const calls = []
  const api = createApi(async config => {
    const { url, method, data, withCredentials } = config
    calls.push({ url, method, body: data && JSON.parse(data), withCredentials })
    const [status, body] = await handler(config)
    if (status === 0) throw Object.assign(new Error('offline'), { config })
    const response = { status, data: body, config }
    if (status >= 400) throw Object.assign(new Error('request failed'), { response, config })
    return response
  })
  return { calls, api, service: authService(api) }
}

describe('auth contracts', () => {
  it('signs in with credentials, returns a normalized user and ignores the token', async () => {
    const { service, calls } = mock(() => [200, { user: account, token: 'ignored' }])
    expect(await service.login(login)).toEqual(account)
    expect(calls).toEqual([{ method: 'post', url: '/auth/login', body: login, withCredentials: true }])
  })
  it('normalizes a restored profile', async () => {
    const { service } = mock(() => [200, { data: { ...account, id: undefined, _id: account.id } }])
    expect(await service.restore()).toEqual(account)
  })
  it('does not refresh invalid credentials', async () => {
    const { service, calls } = mock(() => [401, { message: 'Invalid credentials' }])
    expect(await service.login(login).catch(errorMessage)).toBe('Invalid credentials')
    expect(calls).toHaveLength(1)
  })
  it('enforces role exclusion, confirmation and UTF-8 byte limits', () => {
    expect(schemas.register.safeParse(registration).success).toBe(true)
    for (const extra of [{ role: 'admin' }, { confirmPassword: 'wrong' }, { name: ' ' }, { email: 'bad' }]) {
      expect(schemas.register.safeParse({ ...registration, ...extra }).success).toBe(false)
    }
    expect(schemas.login.safeParse({ ...login, password: 'é'.repeat(37) }).success).toBe(false)
    expect(schemas.forgot.parse({ email: ' TEST@EXAMPLE.ORG ' }).email).toBe(login.email)
    expect(schemas.reset.safeParse({ password: login.password, confirmPassword: login.password, code: 'short' }).success).toBe(false)
  })
  it('sends only permitted fields on registration and exposes duplicate email errors', async () => {
    const { service, calls } = mock(() => [400, { message: 'Email already registered' }])
    expect(await service.register({ ...registration, role: 'admin' }).catch(errorMessage)).toBe('Email already registered')
    expect(calls[0].body).toEqual({ ...login, name: 'Test' })
  })
  it.each([502, 503])('propagates SMTP failure %i', async status => {
    const { service, calls } = mock(() => [status])
    await expect(service.forgot(login)).rejects.toMatchObject({ response: { status } })
    expect(calls[0].body).toEqual({ email: account.email })
  })
  it('sends only a password to the reset URL and normalizes the resulting session', async () => {
    const { service, calls } = mock(() => [200, { user: account }])
    const request = schemas.reset.parse({ code: 'a'.repeat(64), password: login.password, confirmPassword: login.password })
    expect(await service.reset(request)).toEqual(account)
    expect(calls[0]).toMatchObject({ url: '/auth/resetpassword/' + request.code, method: 'put', body: { password: login.password } })
  })
})

describe('session lifecycle', () => {
  it('cancels one read without cancelling shared refresh or retrying the abandoned read', async () => {
    const started = Promise.withResolvers()
    const release = Promise.withResolvers()
    const controller = new AbortController()
    const { service, calls } = mock(async config => {
      if (config.url === '/auth/refresh') {
        started.resolve(config.signal)
        await release.promise
        return [200]
      }
      return config.retried ? [200, { data: account }] : [401]
    })
    const abandoned = service.restore({ signal: controller.signal })
    const active = service.restore()
    expect(await started.promise).toBeUndefined()
    controller.abort()
    release.resolve()
    await expect(abandoned).rejects.toMatchObject({ code: 'ERR_CANCELED' })
    expect(await active).toEqual(account)
    expect(calls.map(c => c.url)).toEqual(['/auth/me', '/auth/me', '/auth/refresh', '/auth/me'])
  })
  it('keeps the session when refresh is throttled', async () => {
    const { service, api, calls } = mock(c => [c.url === '/auth/refresh' ? 429 : 401])
    const expire = vi.fn()
    api.onExpiry(expire)
    await expect(service.restore()).rejects.toMatchObject({ response: { status: 429 } })
    expect(expire).not.toHaveBeenCalled()
    expect(calls).toHaveLength(2)
  })
  it('shares one refresh for concurrent failures, including a delayed stale 401', async () => {
    let release
    const late = new Promise(resolve => { release = resolve })
    const { service, calls } = mock(async config => {
      if (config.url === '/auth/refresh') return [200]
      if (config.retried) return [200, { data: account }]
      if (calls.length === 3) await late
      return [401]
    })
    const [first, second, third] = [service.restore(), service.restore(), service.restore()]
    expect(await Promise.all([first, second])).toEqual([account, account])
    release()
    expect(await third).toEqual(account)
    expect(calls.filter(c => c.url === '/auth/refresh')).toHaveLength(1)
  })
  it.each([200, 401])('terminates repeated 401s after refresh status %i', async status => {
    const expire = vi.fn()
    const { service, calls, api } = mock(c => [c.url === '/auth/refresh' ? status : 401])
    api.onExpiry(expire)
    expect(await service.restore()).toBeNull()
    expect(calls).toHaveLength(status === 401 ? 2 : 3)
    expect(expire).toHaveBeenCalledOnce()
  })
  it.each([0, 500, 503])('preserves network and server errors (%i)', async status => {
    const { service, api } = mock(c => [c.url === '/auth/refresh' ? status : 401])
    const expire = vi.fn()
    api.onExpiry(expire)
    await expect(service.restore()).rejects.toThrow()
    expect(expire).not.toHaveBeenCalled()
  })
  it('logs out and removes private cached queries and mutations', async () => {
    const client = makeQueryClient()
    client.setQueryData(sessionKey, account)
    client.setQueryData(['private'], [1])
    client.getMutationCache().build(client, {})
    const { service, calls } = mock(() => [200])
    await service.logout()
    replaceSession(client, null)
    expect(calls[0].url).toBe('/auth/logout')
    expect(client.getQueryData(sessionKey)).toBeNull()
    expect(client.getQueryData(['private'])).toBeUndefined()
    expect(client.getMutationCache().getAll()).toHaveLength(0)
    client.clear()
  })
  it('does not retry a pending protected request after logout starts', async () => {
    let release
    const held = new Promise(resolve => { release = resolve })
    const { service, calls } = mock(async config => {
      if (config.url === '/auth/refresh') await held
      return [config.url === '/auth/me' ? 401 : 200]
    })
    const restoring = service.restore()
    await vi.waitFor(() => expect(calls).toHaveLength(2))
    const leaving = service.logout()
    release()
    await leaving
    expect(await restoring).toBeNull()
    expect(calls.map(c => c.url)).toEqual(['/auth/me', '/auth/refresh', '/auth/logout'])
  })
})
