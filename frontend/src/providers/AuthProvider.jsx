import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AuthContext } from '@/hooks/useAuth'
import { api } from '@/services/api'
import { auth } from '@/services/authService'
import { sessionKey, replaceSession } from '@/config/session'

export default function AuthProvider({ children }) {
  const client = useQueryClient()
  const session = useQuery({ queryKey: sessionKey, queryFn: auth.restore })
  useEffect(() => api.onExpiry(() => {
    if (client.getQueryData(sessionKey)) replaceSession(client, null)
  }), [client])

  function accept(user) {
    replaceSession(client, user)
  }

  async function logout() {
    await auth.logout()
    accept(null)
  }

  return <AuthContext.Provider value={{
    user: session.data, restoring: session.isPending,
    error: session.error, retry: session.refetch, retrying: session.isFetching,
    accept, logout,
  }}>{children}</AuthContext.Provider>
}
