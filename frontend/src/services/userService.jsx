import { api, InvalidResponse } from './api'

export function userPath(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new Error('Invalid user ID')
  return '/users/' + id
}

function validUser(row) {
  return typeof row?._id === 'string' && Boolean(row._id) &&
    [row.name, row.email].every(value => typeof value === 'string' && value.trim()) &&
    ['admin', 'user'].includes(row.role) && typeof row.isActive === 'boolean'
}

function record({ data }) {
  if (!data?.success || !validUser(data.data)) throw new InvalidResponse('Invalid user response')
  return data.data
}

export async function getUsers(params, signal) {
  const { data } = await api.client.get('/users', { protected: true, params, signal })
  const { page, limit, pages, total } = data?.pagination ?? {}
  if (!data?.success || !Array.isArray(data.data) || !data.data.every(validUser) ||
      ![page, limit, pages, total].every(Number.isSafeInteger) || page < 1 || limit < 1 ||
      total < 0 || pages !== Math.ceil(total / limit)) {
    throw new InvalidResponse('Invalid user records')
  }
  return data
}

export async function getUser(id, signal) {
  return record(await api.client.get(userPath(id), { protected: true, signal }))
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

export async function getUserCount(activeOnly, signal) {
  const filters = activeOnly && typeof activeOnly === 'object'
    ? activeOnly
    : activeOnly ? { isActive: 'true' } : {}
  const params = { page: 1, limit: 1, select: '_id', ...filters }
  const { data } = await api.client.get('/users', { protected: true, params, signal })
  const total = data?.pagination?.total
  if (!data?.success || !Number.isSafeInteger(total) || total < 0) throw new InvalidResponse('Invalid account count')
  return total
}
