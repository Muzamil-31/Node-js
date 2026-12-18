import { useRef, useState } from 'react'
import { Dialog } from 'radix-ui'
import { Menu, X } from 'lucide-react'
import { SidebarProvider } from '@/components/ui/aceternity/Sidebar'
import { Navigation } from './Sidebar'

export function MobileSidebar({ role, onLogout }) {
  const [open, setOpen] = useState(false)
  const navigated = useRef(false)
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="shell-control" aria-label="Open navigation"><Menu size={20} /></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="drawer-shade" />
      <Dialog.Content className="mobile-rail" aria-describedby={undefined} onCloseAutoFocus={event => {
        if (navigated.current) {
          event.preventDefault()
          document.getElementById('workspace')?.focus()
          navigated.current = false
        }
      }}>
        <Dialog.Title className="sr-only">Workspace navigation</Dialog.Title>
        <Dialog.Close className="shell-control drawer-close" aria-label="Close navigation"><X size={19} /></Dialog.Close>
        <SidebarProvider open>
          <Navigation role={role} onLogout={onLogout} onNavigate={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            navigated.current = true
            setOpen(false)
          }} />
        </SidebarProvider>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
