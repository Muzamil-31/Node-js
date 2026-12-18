import { useRef } from 'react'
import { useMutation, useQuery, useQueryClient, skipToken } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import { sessionKey } from '@/config/session'
import { getUserCount, getUsers, getUser, createUser, updateUser, deleteUser, setActive } from '@/services/userService'

export const userKeys = {
  list: params => ['users', 'list', params],
  detail: id => ['users', 'detail', id],
  count: key => ['users', 'count', key],
}

export function useUserCount(activeOnly = false) {
  const { user } = useAuth()
  return useQuery({
    queryKey: userKeys.count(activeOnly),
    queryFn: user?.role === 'admin' ? () => getUserCount(activeOnly) : skipToken,
  })
}

export function useUserStat(filters) {
  const { user } = useAuth()
  return useQuery({
    queryKey: userKeys.count(filters),
    queryFn: user?.role === 'admin' ? () => getUserCount(filters) : skipToken,
  })
}

export function useUsers(params) {
  const { user } = useAuth()
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: user?.role === 'admin' ? () => getUsers(params) : skipToken,
  })
}

export function useUser(id) {
  const { user } = useAuth()
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: user?.role === 'admin' ? () => getUser(id) : skipToken,
    enabled: Boolean(id),
  })
}

// Keep late responses from repopulating a signed-out or replaced session.
export async function writeUser(client, { operation, id, values }) {
  const session = client.getQueryData(sessionKey)
  if (!session || session.role !== 'admin') throw new Error('Administrator access required')
  if (operation === 'delete' && id === session.id) throw new Error('You cannot delete your own account')
  if (operation === 'setActive' && id === session.id && values?.isActive !== true) {
    throw new Error('You cannot deactivate your own account')
  }
  if (operation === 'update') {
    if (id === session.id && values?.role === 'user') throw new Error('You cannot demote your own account')
    if (values && ('role' in values || 'password' in values || 'avatar' in values)) {
      throw new Error('Unsupported field for this operation')
    }
  }
  let result
  if (operation === 'delete') await deleteUser(id)
  else if (operation === 'update') result = await updateUser(id, values)
  else if (operation === 'create') result = await createUser(values)
  else if (operation === 'setActive') result = await setActive(id, values.isActive)
  else throw new Error('Unknown user action')
  if (client.getQueryData(sessionKey) !== session) return
  const queryKey = userKeys.detail(id ?? result?._id)
  if (result) client.setQueryData(queryKey, result)
  else client.removeQueries({ queryKey })
  // Refresh list, detail and statistic queries (dashboard statistics share the count keys).
  await client.invalidateQueries({ queryKey: ['users'] })
  return result
}

export function useUserMutation() {
  const client = useQueryClient()
  const locked = useRef(false)
  const mutation = useMutation({ mutationFn: input => writeUser(client, input) })
  function submit(input, callbacks) {
    if (locked.current) return
    locked.current = true
    mutation.mutate(input, { ...callbacks, onSettled: () => { locked.current = false } })
  }
  return { submit, busy: mutation.isPending, error: mutation.error }
}
