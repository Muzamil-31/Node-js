import { api } from './api'

export function userPath(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new Error('Invalid user ID')
  return '/users/' + id
}

function record({ data }) {
  if (!data?.success || !data.data?._id) throw new Error('Invalid user response')
  return data.data
}

export async function getUsers(params) {
  const { data } = await api.client.get('/users', { protected: true, params })
  if (!data.success || !Array.isArray(data.data) || !Number.isSafeInteger(data.pagination?.total)) {
    throw new Error('Invalid user records')
  }
  return data
}

export async function getUser(id) {
  return record(await api.client.get(userPath(id), { protected: true }))
}

export async function createUser(values) {
  return record(await api.client.post('/users', values, { protected: true }))
}

export async function updateUser(id, values) {
  return record(await api.client.put(userPath(id), values, { protected: true }))
}

export async function deleteUser(id) {
  await api.client.delete(userPath(id), { protected: true })
}

export async function setActive(id, active) {
  return record(await api.client.put(userPath(id), { isActive: active }, { protected: true }))
}

export async function getUserCount(activeOnly) {
  const filters = activeOnly && typeof activeOnly === 'object'
    ? activeOnly
    : activeOnly ? { isActive: 'true' } : {}
  const params = { page: 1, limit: 1, select: '_id', ...filters }
  const { data } = await api.client.get('/users', { protected: true, params })
  const total = data.pagination?.total
  if (!data.success || !Number.isSafeInteger(total) || total < 0) throw new Error('Invalid account count')
  return total
}
