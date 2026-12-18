import { CalendarDays } from 'lucide-react'
import { PageHeader } from '@/components/common/Feedback'

export function DashboardHeader({ name }) {
  const date = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  return <PageHeader title={'Welcome back, ' + name.trim().split(/\s+/)[0]}
    description="Student and course overview"
    actions={<span className="today"><CalendarDays size={16} />{date}</span>} />
}
