import * as Dialog from '@/components/ui/shadcn/alert-dialog'
import * as Menu from '@/components/ui/shadcn/dropdown-menu'
import * as Tip from '@/components/ui/shadcn/tooltip'

export function Hint({ children, text, side = 'top' }) {
  return <Tip.Tooltip>
    <Tip.TooltipTrigger asChild>{children}</Tip.TooltipTrigger>
    <Tip.TooltipContent side={side} sideOffset={6}>{text}</Tip.TooltipContent>
  </Tip.Tooltip>
}

export function ConfirmDialog({ trigger, title, description, confirmLabel, onConfirm }) {
  return <Dialog.AlertDialog>
    <Dialog.AlertDialogTrigger asChild>{trigger}</Dialog.AlertDialogTrigger>
    <Dialog.AlertDialogContent>
      <Dialog.AlertDialogHeader>
        <Dialog.AlertDialogTitle>{title}</Dialog.AlertDialogTitle>
        <Dialog.AlertDialogDescription>{description}</Dialog.AlertDialogDescription>
      </Dialog.AlertDialogHeader>
      <Dialog.AlertDialogFooter>
        <Dialog.AlertDialogCancel>Cancel</Dialog.AlertDialogCancel>
        <Dialog.AlertDialogAction variant="destructive" onClick={onConfirm}>{confirmLabel}</Dialog.AlertDialogAction>
      </Dialog.AlertDialogFooter>
    </Dialog.AlertDialogContent>
  </Dialog.AlertDialog>
}

export function ActionsMenu({ trigger, label, items }) {
  return <Menu.DropdownMenu>
    <Menu.DropdownMenuTrigger asChild>{trigger}</Menu.DropdownMenuTrigger>
    <Menu.DropdownMenuContent align="start" sideOffset={6} className="min-w-48">
      <Menu.DropdownMenuLabel>{label}</Menu.DropdownMenuLabel>
      <Menu.DropdownMenuSeparator />
      {items.map(({ label, icon: Icon, onSelect, disabled }) =>
        <Menu.DropdownMenuItem key={label} onSelect={onSelect} disabled={disabled}>
          {Icon && <Icon aria-hidden="true" />}{label}
        </Menu.DropdownMenuItem>)}
    </Menu.DropdownMenuContent>
  </Menu.DropdownMenu>
}
