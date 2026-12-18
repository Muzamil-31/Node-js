import { QueryClient } from '@tanstack/react-query'

export const sessionKey = ['session']
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, staleTime: 60000, networkMode: 'always' },
      mutations: { retry: false, gcTime: 0, networkMode: 'always' },
    },
  })
}

export function replaceSession(client, user) {
  client.cancelQueries()
  client.removeQueries({ predicate: query => query.queryKey[0] !== sessionKey[0] })
  client.getMutationCache().clear()
  client.setQueryData(sessionKey, user)
}
