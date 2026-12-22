import { useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { sessionKey } from '@/config/session'
import { getStudents, getStudent, createStudent, updateStudent, deleteStudent } from '@/services/studentService'

export const studentKeys = {
  list: ['students', 'list'],
  detail: id => ['students', 'detail', id],
}

export function useStudents() {
  return useQuery({ queryKey: studentKeys.list, queryFn: getStudents })
}

export function useStudent(id) {
  return useQuery({ queryKey: studentKeys.detail(id), queryFn: ({ signal }) => getStudent(id, signal), enabled: Boolean(id) })
}

// Keep late responses from repopulating a signed-out or replaced session.
export async function writeStudent(client, { operation, id, values }) {
  const session = client.getQueryData(sessionKey)
  if (session?.role !== 'admin') throw new Error('Administrator access required')
  let result
  if (operation === 'delete') await deleteStudent(id)
  else if (operation === 'update') result = await updateStudent(id, values)
  else if (operation === 'create') result = await createStudent(values)
  else throw new Error('Unknown student action')
  if (client.getQueryData(sessionKey) !== session) return
  const queryKey = studentKeys.detail(id ?? result._id)
  await Promise.all([
    client.cancelQueries({ queryKey }),
    client.cancelQueries({ queryKey: studentKeys.list }),
  ])
  if (client.getQueryData(sessionKey) !== session) return
  if (result) client.setQueryData(queryKey, result)
  else client.removeQueries({ queryKey })
  // Update existing snapshots immediately, then reconcile with the server.
  client.setQueryData(studentKeys.list, rows => {
    if (!rows) return undefined
    if (!result) return rows.filter(row => row._id !== id)
    if (!rows.some(row => row._id === result._id)) return [...rows, result]
    return rows.map(row => row._id === result._id ? result : row)
  })
  await client.invalidateQueries({ queryKey: studentKeys.list })
  return result
}

export function useStudentMutation() {
  const client = useQueryClient()
  const locked = useRef(false)
  const mutation = useMutation({ mutationFn: input => writeStudent(client, input) })
  function submit(input, callbacks) {
    if (locked.current) return
    locked.current = true
    mutation.mutate(input, { ...callbacks, onSettled: () => { locked.current = false } })
  }
  return { submit, busy: mutation.isPending, error: mutation.error }
}
