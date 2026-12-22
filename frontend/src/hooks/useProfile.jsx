import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import { sessionKey } from '@/config/session'
import { auth } from '@/services/authService'

export const profileKey = id => ['profile', id]

export function useProfile() {
  const { user } = useAuth()
  const client = useQueryClient()
  return useQuery({
    queryKey: profileKey(user.id),
    queryFn: async ({ signal }) => {
      const profile = await auth.getProfile(signal)
      if (profile.id !== user.id) throw new Error('Session changed')
      if (!signal.aborted && client.getQueryData(sessionKey) === user) {
        client.setQueryData(sessionKey, profile)
      }
      return profile
    },
  })
}

// Profile, avatar and password endpoints return different subsets of the account.
export async function saveAccount(client, request) {
  const session = client.getQueryData(sessionKey)
  if (!session) return
  const changes = await request()
  if (changes.id && changes.id !== session.id) throw new Error('Session changed')
  const queryKey = profileKey(session.id)
  await client.cancelQueries({ queryKey })
  if (client.getQueryData(sessionKey) !== session) return
  const updated = { ...session, ...client.getQueryData(queryKey), ...changes }
  if (client.getQueryData(queryKey) || typeof changes.isActive === 'boolean') {
    client.setQueryData(queryKey, updated)
  }
  client.setQueryData(sessionKey, updated)
  await client.invalidateQueries({ queryKey: ['users'] })
  return updated
}
