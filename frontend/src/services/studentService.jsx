import { api, InvalidResponse } from './api'

function validStudent(row) {
  return typeof row?._id === 'string' && Boolean(row._id) &&
    [row.name, row.email, row.course].every(value => typeof value === 'string' && value.trim()) &&
    Number.isInteger(row.age)
}

function record({ data }) {
  if (!data?.success || !validStudent(data.data)) throw new InvalidResponse('Invalid student response')
  return data.data
}

function path(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new Error('Invalid student ID')
  return '/students/' + id
}

export async function getStudent(id, signal) {
  return record(await api.client.get(path(id), { protected: true, signal }))
}

export async function createStudent(values) {
  return record(await api.client.post('/students', values, { protected: true }))
}

export async function updateStudent(id, values) {
  return record(await api.client.put(path(id), values, { protected: true }))
}

export async function deleteStudent(id) {
  await api.client.delete(path(id), { protected: true })
}

export async function getStudents({ signal } = {}) {
  const { data } = await api.client.get('/students', { protected: true, signal })
  if (!data?.success || !Array.isArray(data.data) || !data.data.every(validStudent)) {
    throw new InvalidResponse('Invalid student records')
  }
  return data.data
}
