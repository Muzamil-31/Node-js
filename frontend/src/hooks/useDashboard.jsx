import { useMemo } from 'react'
import { useStudents } from './useStudents'
import { useUserCount } from './useUsers'
import { dashboardMetrics } from '@/utils/dashboardMetrics'

export function useDashboard() {
  const students = useStudents()
  const total = useUserCount()
  const active = useUserCount(true)
  const metrics = useMemo(() => students.data && dashboardMetrics(students.data), [students.data])
  return { students, metrics, total, active }
}
