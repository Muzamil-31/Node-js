import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from 'radix-ui'
import { ChevronDown, LogOut } from 'lucide-react'
import * as Menu from '@/components/ui/shadcn/dropdown-menu'
import { sections } from '@/config/navigation'

export function UserMenu({ user, onLogout }) {
  const trigger = useRef(null)
  const selectingLogout = useRef(false)
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase()
  const role = user.role === 'admin' ? 'Administrator' : 'User'
  return <Menu.DropdownMenu>
    <Menu.DropdownMenuTrigger ref={trigger} className="account-toggle" aria-label={'Account menu for ' + user.name}>
      <Avatar.Root className="account-avatar">
        {user.avatar && <Avatar.Image src={user.avatar} alt="" referrerPolicy="no-referrer" />}
        <Avatar.Fallback>{initials}</Avatar.Fallback>
      </Avatar.Root>
      <span className="account-lines"><strong>{user.name}</strong><small>{role}</small></span>
      <ChevronDown size={16} aria-hidden="true" />
    </Menu.DropdownMenuTrigger>
    <Menu.DropdownMenuContent align="end" className="account-dropdown" sideOffset={9}
      onCloseAutoFocus={event => {
        if (selectingLogout.current) {
          event.preventDefault()
          selectingLogout.current = false
        }
      }}>
      <Menu.DropdownMenuLabel>
        <strong>{user.name}</strong>
        <span>{user.email}</span>
        <span>{role}</span>
      </Menu.DropdownMenuLabel>
      <Menu.DropdownMenuSeparator />
      {sections.filter(item => item.group === 'Account').map(({ icon: Icon, title, path }) =>
        <Menu.DropdownMenuItem key={path} asChild>
          <Link to={path}><Icon aria-hidden="true" />{title}</Link>
        </Menu.DropdownMenuItem>)}
      <Menu.DropdownMenuSeparator />
      <Menu.DropdownMenuItem variant="destructive" onSelect={() => {
        selectingLogout.current = true
        onLogout(trigger.current)
      }}><LogOut aria-hidden="true" />Sign out</Menu.DropdownMenuItem>
    </Menu.DropdownMenuContent>
  </Menu.DropdownMenu>
}
