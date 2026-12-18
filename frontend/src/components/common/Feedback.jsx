import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

export function Spinner({ label, className }) {
  return <span className={cn('inline-flex items-center gap-2', className)} role={label ? 'status' : undefined}>
    <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />{label}
  </span>
}

export function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('rounded-md bg-muted motion-safe:animate-pulse', className)} />
}

export function Badge({ tone = 'neutral', children }) {
  return <span className="badge" data-tone={tone}>{children}</span>
}

export function EmptyState({ title, description, action, icon: Icon = Inbox }) {
  return <div className="state">
    <Icon size={24} aria-hidden="true" />
    <strong>{title}</strong><p>{description}</p>{action}
  </div>
}

export function ErrorState({ title, description, action }) {
  return <div role="alert" className="error-state">
    <EmptyState title={title} description={description} action={action} icon={AlertCircle} />
  </div>
}

export function PageHeader({ title, description, actions }) {
  return <header className="page-header">
    <div><h1>{title}</h1><p>{description}</p></div>{actions}
  </header>
}
