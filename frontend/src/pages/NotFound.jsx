import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'
import { Brand } from '@/components/common/Brand'
import { ThemeSwitch } from '@/components/common/ThemeSwitch'

export default function NotFound() {
  return <main className="session-center">
    <title>Page not found · EduManage</title>
    <section className="panel session-card">
      <header><Brand /><ThemeSwitch /></header>
      <FileQuestion size={32} className="text-secondary-foreground" aria-hidden="true" />
      <h1>Page not found</h1>
      <p>404 · Check the address or return to your workspace.</p>
      <Link className="auth-link" to="/dashboard">Go to overview</Link>
    </section>
  </main>
}
