import { afterEach, expect, it, vi } from 'vitest'
import { persistTheme, readTheme, resolveTheme, storageKey } from './theme'

afterEach(() => vi.unstubAllGlobals())

it.each([
  ['system', true, 'dark'], ['system', false, 'light'],
  ['dark', false, 'dark'], ['light', true, 'light'], ['invalid', true, 'dark'],
])('resolves %s when system dark is %s', (value, dark, expected) => {
  expect(resolveTheme(value, dark)).toBe(expected)
})

it('restores a stored preference and handles invalid values', () => {
  const values = new Map()
  vi.stubGlobal('window', { localStorage: {
    getItem: key => values.get(key), setItem: (key, value) => values.set(key, value),
  } })
  expect(readTheme()).toBe('system')
  persistTheme('dark')
  expect(readTheme()).toBe('dark')
  values.set(storageKey, 'other')
  expect(readTheme()).toBe('system')
})

it('keeps working when storage is blocked', () => {
  vi.stubGlobal('window', { get localStorage() { throw Error('blocked') } })
  expect(readTheme()).toBe('system')
  expect(() => persistTheme('light')).not.toThrow()
})
