import { useQuery, skipToken } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import { getUserCount } from '@/services/userService'

export function useUserCount(activeOnly = false) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['users', 'count', activeOnly],
    queryFn: user?.role === 'admin' ? () => getUserCount(activeOnly) : skipToken,
  })
}
