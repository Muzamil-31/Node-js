import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { useMedia, useTheme } from '@/hooks/useTheme'
import { Sidebar } from '@/components/navigation/Sidebar'
import { Navbar } from '@/components/navigation/Navbar'
import { DashboardSkeleton } from '@/components/navigation/DashboardSkeleton'
import * as Dialog from '@/components/ui/shadcn/alert-dialog'
import { errorMessage } from '@/services/api'
import './dashboard.css'

const preference = 'edumanage.sidebar'

function initialOpen() {
  try { return localStorage.getItem(preference) !== 'collapsed' }
  catch { return true }
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const { reducedMotion } = useTheme()
  const mobile = useMedia('(max-width: 820px)')
  const [open, setOpen] = useState(initialOpen)
  const [confirm, setConfirm] = useState(false)
  const origin = useRef(null)
  const exit = useMutation({ mutationFn: logout })
  const { pathname } = useLocation()
  const content = useRef(null)

  useEffect(() => {
    content.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  function toggle() {
    setOpen(!open)
    try { localStorage.setItem(preference, open ? 'collapsed' : 'expanded') }
    catch { /* Keep the current in-memory choice when storage is blocked. */ }
  }

  function requestLogout(element) {
    origin.current = element
    exit.reset()
    setConfirm(true)
  }

  return <div className="workspace-shell">
    <a className="skip-link" href="#workspace">Skip to content</a>
    {!mobile && <Sidebar open={open} setOpen={setOpen} role={user.role}
      onLogout={requestLogout} reducedMotion={reducedMotion} />}
    <div className="workspace-column">
      <Navbar mobile={mobile} user={user} open={open} onToggle={toggle} onLogout={requestLogout} />
      <main id="workspace" tabIndex={-1} ref={content}>
        <Suspense fallback={<DashboardSkeleton />}>
          <div className="workspace-page" key={pathname}><Outlet context={{ requestLogout }} /></div>
        </Suspense>
      </main>
    </div>
    <Dialog.AlertDialog open={confirm} onOpenChange={next => { if (!exit.isPending) setConfirm(next) }}>
      <Dialog.AlertDialogContent onCloseAutoFocus={event => {
        event.preventDefault()
        const target = origin.current?.isConnected ? origin.current : content.current
        target?.focus()
      }}>
        <Dialog.AlertDialogHeader>
          <Dialog.AlertDialogTitle>Sign out of EduManage?</Dialog.AlertDialogTitle>
          <Dialog.AlertDialogDescription>This will end your session on this device.</Dialog.AlertDialogDescription>
        </Dialog.AlertDialogHeader>
        {exit.error && <p role="alert" className="text-destructive">Sign out failed. {errorMessage(exit.error)}</p>}
        <Dialog.AlertDialogFooter>
          <Dialog.AlertDialogCancel disabled={exit.isPending}>Cancel</Dialog.AlertDialogCancel>
          <Dialog.AlertDialogAction variant="destructive" disabled={exit.isPending}
            onClick={event => { event.preventDefault(); exit.mutate() }}>
            {exit.isPending ? 'Signing out…' : 'Sign out'}
          </Dialog.AlertDialogAction>
        </Dialog.AlertDialogFooter>
      </Dialog.AlertDialogContent>
    </Dialog.AlertDialog>
  </div>
}
