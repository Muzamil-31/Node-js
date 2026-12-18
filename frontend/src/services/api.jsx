import axios from 'axios'
import { API_BASE_URL } from '@/config/api'

export function createApi(adapter) {
  const client = axios.create({
    baseURL: API_BASE_URL, withCredentials: true, timeout: 15000,
    ...(adapter && { adapter }),
  })
  let refreshing
  let generation = 0
  let session = 0
  let expire = () => {}

  // Only explicitly protected operations participate in refresh. Public requests
  // and credential checks can return 401 for reasons unrelated to expiry.
  client.interceptors.request.use(config => {
    if (config.protected && !config.retried) {
      config.generation = generation
      config.session = session
    }
    return config
  })

  function invalidate() {
    session++
    expire()
  }

  client.interceptors.response.use(undefined, async error => {
    const request = error.config
    if (!request?.protected || error.response?.status !== 401 || request.session !== session) {
      throw error
    }
    if (request.retried) {
      invalidate()
      throw error
    }

    // A late 401 from the old access cookie can use the completed refresh.
    if (request.generation === generation) {
      refreshing ??= client.post('/auth/refresh').then(() => {
        generation++
      }).catch(failure => {
        if (failure.response?.status === 401 && request.session === session) invalidate()
        throw failure
      }).finally(() => { refreshing = undefined })
      await refreshing
    }
    if (request.session !== session) throw error
    return client.request({ ...request, retried: true })
  })

  return {
    client,
    onExpiry(handler) {
      expire = handler
      return () => { expire = () => {} }
    },
    async logout() {
      session++
      // Let an in-flight rotation finish before the server clears both cookies.
      await refreshing?.catch(() => {})
      await client.post('/auth/logout')
    },
  }
}

export const api = createApi()

export function errorMessage(error) {
  if (!error.response) return 'Unable to reach the server. Check your connection and try again.'
  const { status, data } = error.response
  if (status >= 500) return 'The service is temporarily unavailable. Please try again later.'
  return data?.message || 'The request could not be completed.'
}
