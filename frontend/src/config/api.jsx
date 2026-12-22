const localApi = 'http://localhost:5000/api'

export function resolveApiBaseUrl(value) {
  if (value?.trim() === '/api') return '/api'

  const url = new URL(value?.trim() || localApi)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new Error('VITE_API_BASE_URL must use HTTPS outside local development')
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('Use a public API URL without credentials, query or fragment')
  }
  return url.href.replace(/\/+$/, '')
}

export const apiBaseUrl = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL)
