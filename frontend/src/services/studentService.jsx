import { api } from './api'

function record({ data }) {
  if (!data?.success || !data.data?._id) throw new Error('Invalid student response')
  return data.data
}

function path(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new Error('Invalid student ID')
  return '/students/' + id
}

export async function getStudent(id) {
  return record(await api.client.get(path(id), { protected: true }))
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

export async function getStudents() {
  const { data } = await api.client.get('/students', { protected: true })
  if (!data.success || !Array.isArray(data.data) || data.data.some(row =>
    !row?._id || typeof row.name !== 'string' || typeof row.course !== 'string' || !row.course.trim()
  )) throw new Error('Invalid student records')
  return data.data
}
