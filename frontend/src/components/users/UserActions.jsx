import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ellipsis, Eye, Pencil, Trash2, UserCheck, UserX } from 'lucide-react'
import toast from 'react-hot-toast'
import * as Menu from '@/components/ui/shadcn/dropdown-menu'
import * as Dialog from '@/components/ui/shadcn/alert-dialog'
import { Button } from '@/components/ui/shadcn/button'
import { useUserMutation } from '@/hooks/useUsers'
import { useAuth } from '@/hooks/useAuth'
import { errorMessage } from '@/services/api'

export function UserActions({ user, admin, search, onDelete, onToggle }) {
  const trigger = useRef(null)
  const { user: session } = useAuth()
  return <Menu.DropdownMenu>
    <Menu.DropdownMenuTrigger ref={trigger} className="learner-more" aria-label={'Actions for ' + user.name}>
      <Ellipsis size={19} />
    </Menu.DropdownMenuTrigger>
    <Menu.DropdownMenuContent align="end">
      <Menu.DropdownMenuItem asChild><Link to={'/users/' + user._id + search}><Eye />View details</Link></Menu.DropdownMenuItem>
      {admin && <>
        <Menu.DropdownMenuItem asChild><Link to={'/users/' + user._id + '/edit' + search}><Pencil />Edit user</Link></Menu.DropdownMenuItem>
        {user._id !== session?.id && <>
          <Menu.DropdownMenuSeparator />
          <Menu.DropdownMenuItem onSelect={() => onToggle(user)}>
            {user.isActive ? <><UserX />Deactivate</> : <><UserCheck />Activate</>}
          </Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem variant="destructive" onSelect={() => onDelete(user)}>
            <Trash2 />Delete user
          </Menu.DropdownMenuItem>
        </>}
      </>}
    </Menu.DropdownMenuContent>
  </Menu.DropdownMenu>
}

export function DeleteUserDialog({ user, onClose, onDeleted }) {
  const { busy, submit, error } = useUserMutation()
  const navigate = useNavigate()
  function remove(event) {
    event.preventDefault()
    submit({ operation: 'delete', id: user._id }, {
      onSuccess: () => {
        toast.success('User deleted')
        onDeleted()
      },
      onError: failure => {
        if (failure.response?.status === 403) navigate('/403', { replace: true })
      },
    })
  }
  return <Dialog.AlertDialog open onOpenChange={open => { if (!open && !busy) onClose() }}>
    <Dialog.AlertDialogContent className="wrap-anywhere" onCloseAutoFocus={event => {
      event.preventDefault()
      const target = document.getElementById('workspace')
      target?.focus()
    }}>
      <Dialog.AlertDialogHeader>
        <Dialog.AlertDialogTitle>Delete {user.name}?</Dialog.AlertDialogTitle>
        <Dialog.AlertDialogDescription>
          This permanently deletes the user account for {user.email}. This action cannot be undone.
        </Dialog.AlertDialogDescription>
      </Dialog.AlertDialogHeader>
      {error && <p role="alert" className="text-destructive">{errorMessage(error)}</p>}
      <Dialog.AlertDialogFooter>
        <Dialog.AlertDialogCancel disabled={busy}>Cancel</Dialog.AlertDialogCancel>
        <Dialog.AlertDialogAction variant="destructive" disabled={busy} onClick={remove}>
          {busy ? 'Deleting…' : 'Delete user'}
        </Dialog.AlertDialogAction>
      </Dialog.AlertDialogFooter>
    </Dialog.AlertDialogContent>
  </Dialog.AlertDialog>
}

export function SetActiveDialog({ user, isActive, onClose, onChanged }) {
  const { busy, submit, error } = useUserMutation()
  const navigate = useNavigate()
  function save(event) {
    event.preventDefault()
    submit({ operation: 'setActive', id: user._id, values: { isActive } }, {
      onSuccess: () => {
        toast.success(isActive ? 'User activated' : 'User deactivated')
        onChanged()
      },
      onError: failure => {
        if (failure.response?.status === 403) navigate('/403', { replace: true })
      },
    })
  }
  return <Dialog.AlertDialog open onOpenChange={open => { if (!open && !busy) onClose() }}>
    <Dialog.AlertDialogContent className="wrap-anywhere" onCloseAutoFocus={event => {
      event.preventDefault()
      const target = document.getElementById('workspace')
      target?.focus()
    }}>
      <Dialog.AlertDialogHeader>
        <Dialog.AlertDialogTitle>{isActive ? 'Activate ' + user.name + '?' : 'Deactivate ' + user.name + '?'}</Dialog.AlertDialogTitle>
        <Dialog.AlertDialogDescription>
          {isActive
            ? 'Activating the account will restore sign-in access for ' + user.email + '.'
            : 'Deactivating ' + user.name + ' will revoke sign-in access for its sessions. ' +
              'The account will not be able to sign in until it is reactivated.'}
        </Dialog.AlertDialogDescription>
      </Dialog.AlertDialogHeader>
      {error && <p role="alert" className="text-destructive">{errorMessage(error)}</p>}
      <Dialog.AlertDialogFooter>
        <Dialog.AlertDialogCancel disabled={busy}>Cancel</Dialog.AlertDialogCancel>
        <Dialog.AlertDialogAction disabled={busy} onClick={save}>
          {busy ? (isActive ? 'Activating…' : 'Deactivating…') : (isActive ? 'Activate user' : 'Deactivate user')}
        </Dialog.AlertDialogAction>
      </Dialog.AlertDialogFooter>
    </Dialog.AlertDialogContent>
  </Dialog.AlertDialog>
}

export function DetailActions({ user, search }) {
  const { user: session } = useAuth()
  const [origin, setOrigin] = useState(null)
  const navigate = useNavigate()
  return <div className="cluster">
    {user._id !== session.id && <Button variant="outline" onClick={event => setOrigin(event.currentTarget)}><Trash2 />Delete</Button>}
    <Button asChild className="learner-primary"><Link to={'/users/' + user._id + '/edit' + search}><Pencil />Edit user</Link></Button>
    {origin && <DeleteUserDialog user={user} origin={origin} onClose={() => setOrigin(null)}
      onDeleted={() => navigate('/users' + search, { replace: true })} />}
  </div>
}
