// Adapted from Manu Arora's Aceternity UI Sidebar. See THIRD_PARTY_NOTICES.md.
import { createContext, useContext, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'

const SidebarContext = createContext(undefined)

function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) throw new Error('useSidebar must be used within a SidebarProvider')
  return context
}

export function SidebarProvider({ children, open: openProp, setOpen: setOpenProp, animate = true }) {
  const [openState, setOpenState] = useState(false)
  const open = openProp ?? openState
  const setOpen = setOpenProp ?? setOpenState
  return <SidebarContext.Provider value={{ open, setOpen, animate }}>
    {children}
  </SidebarContext.Provider>
}

export function DesktopSidebar({ className, children, ...props }) {
  const { open, animate } = useSidebar()
  return <aside className={cn('desktop-rail flex flex-col shrink-0', className)}
    data-expanded={open} data-animate={animate} {...props}>
    {children}
  </aside>
}

export function SidebarLink({ link, className, ...props }) {
  const { open } = useSidebar()
  return <NavLink to={link.href} aria-label={link.label}
    className={cn('rail-item flex items-center justify-start group/sidebar', className)} {...props}>
    {link.icon}
    <span className="rail-label whitespace-nowrap" data-visible={open}>{link.label}</span>
  </NavLink>
}
