import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ellipsis, Eye, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import * as Menu from '@/components/ui/shadcn/dropdown-menu'
import * as Dialog from '@/components/ui/shadcn/alert-dialog'
import { Button } from '@/components/ui/shadcn/button'
import { useStudentMutation } from '@/hooks/useStudents'
import { errorMessage } from '@/services/api'

export function StudentActions({ student, admin, search, onDelete }) {
  const trigger = useRef(null)
  const deleting = useRef(false)
  const base = '/students/' + student._id
  return <Menu.DropdownMenu>
    <Menu.DropdownMenuTrigger ref={trigger} className="learner-more" aria-label={'Actions for ' + student.name}>
      <Ellipsis size={19} />
    </Menu.DropdownMenuTrigger>
    <Menu.DropdownMenuContent align="end" onCloseAutoFocus={event => {
      if (deleting.current) {
        event.preventDefault()
        deleting.current = false
      }
    }}>
      <Menu.DropdownMenuItem asChild><Link to={base + search}><Eye />View details</Link></Menu.DropdownMenuItem>
      {admin && <>
        <Menu.DropdownMenuItem asChild><Link to={base + '/edit' + search}><Pencil />Edit student</Link></Menu.DropdownMenuItem>
        <Menu.DropdownMenuSeparator />
        <Menu.DropdownMenuItem variant="destructive" onSelect={() => {
          deleting.current = true
          onDelete(student, trigger.current)
        }}><Trash2 />Delete student</Menu.DropdownMenuItem>
      </>}
    </Menu.DropdownMenuContent>
  </Menu.DropdownMenu>
}

export function DeleteStudent({ student, onClose, onDeleted, origin }) {
  const { busy, submit, error } = useStudentMutation()
  const navigate = useNavigate()
  function remove(event) {
    event.preventDefault()
    submit({ operation: 'delete', id: student._id }, {
      onSuccess: () => {
        toast.success('Student deleted')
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
      const target = origin?.isConnected ? origin : document.getElementById('workspace')
      target?.focus()
    }}>
      <Dialog.AlertDialogHeader>
        <Dialog.AlertDialogTitle>Delete {student.name}?</Dialog.AlertDialogTitle>
        <Dialog.AlertDialogDescription>
          This permanently deletes the student record for {student.email}. This action cannot be undone.
        </Dialog.AlertDialogDescription>
      </Dialog.AlertDialogHeader>
      {error && <p role="alert" className="text-destructive">{errorMessage(error)}</p>}
      <Dialog.AlertDialogFooter>
        <Dialog.AlertDialogCancel disabled={busy}>Cancel</Dialog.AlertDialogCancel>
        <Dialog.AlertDialogAction variant="destructive" disabled={busy} onClick={remove}>
          {busy ? 'Deleting…' : 'Delete student'}
        </Dialog.AlertDialogAction>
      </Dialog.AlertDialogFooter>
    </Dialog.AlertDialogContent>
  </Dialog.AlertDialog>
}

export function DetailActions({ student, search }) {
  const [origin, setOrigin] = useState(null)
  const navigate = useNavigate()
  return <div className="cluster">
    <Button variant="outline" onClick={event => setOrigin(event.currentTarget)}><Trash2 />Delete</Button>
    <Button asChild className="learner-primary"><Link to={'/students/' + student._id + '/edit' + search}><Pencil />Edit student</Link></Button>
    {origin && <DeleteStudent student={student} origin={origin} onClose={() => setOrigin(null)}
      onDeleted={() => navigate('/students' + search, { replace: true })} />}
  </div>
}
