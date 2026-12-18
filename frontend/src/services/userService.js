import { api } from './api'

export async function getUserCount(activeOnly) {
  const params = { page: 1, limit: 1, select: '_id', ...(activeOnly && { isActive: 'true' }) }
  const { data } = await api.client.get('/users', { protected: true, params })
  const total = data.pagination?.total
  if (!data.success || !Number.isSafeInteger(total) || total < 0) throw new Error('Invalid account count')
  return total
}
