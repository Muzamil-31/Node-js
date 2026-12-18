import { describe, expect, it } from 'vitest'
import { resolveApiBaseUrl } from '@/config/api.js'

describe('public API configuration', () => {
  it('defaults to the local Express API', () => {
    expect(resolveApiBaseUrl()).toBe('http://localhost:5000/api')
  })

  it('supports an HTTPS Render backend without duplicate slashes', () => {
    expect(resolveApiBaseUrl(' https://example.onrender.com/api/ ')).toBe(
      'https://example.onrender.com/api',
    )
  })

  it.each([
    'http://example.onrender.com/api',
    'https://example@example.org/api',
    'https://example.org/api?param=value',
    'https://example.org/api#fragment',
    'invalid',
  ])('rejects an invalid public base URL (%s)', (input) => {
    expect(() => resolveApiBaseUrl(input)).toThrow()
  })
})
