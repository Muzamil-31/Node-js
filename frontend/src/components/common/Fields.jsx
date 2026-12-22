import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/shadcn/input'
import { cn } from '@/utils/cn'

export function Field({ label, error, hint, icon: Icon, trailing, id, className, ...props }) {
  const generated = useId()
  const inputId = id || generated
  return <div className="field">
    <label htmlFor={inputId}>{label}</label>
    <div className="relative">
      {Icon && <Icon className="field-icon" size={17} aria-hidden="true" />}
      <Input {...props} id={inputId} className={cn(Icon && 'pl-10', trailing && 'pr-11', className)}
        aria-invalid={Boolean(error)} aria-describedby={error || hint ? inputId + '-note' : undefined} />
      {trailing}
    </div>
    {(error || hint) && <p id={inputId + '-note'} className={error ? 'text-destructive' : 'text-muted-foreground'}>{error || hint}</p>}
  </div>
}

export function PasswordField(props) {
  const [visible, setVisible] = useState(false)
  return <Field {...props} type={visible ? 'text' : 'password'}
    trailing={<button type="button" className="field-end" disabled={props.disabled}
      aria-label={(visible ? 'Hide ' : 'Show ') + props.label.toLowerCase()} onClick={() => setVisible(!visible)}>
      {visible ? <EyeOff size={17} /> : <Eye size={17} />}
    </button>} />
}
