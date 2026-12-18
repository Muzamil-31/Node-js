import { Button as Base } from '@/components/ui/shadcn/button'
import ShimmerButton from '@/components/ui/21st/ShimmerButton'
import { MovingBorderButton } from '@/components/ui/aceternity/MovingBorder'
import { useTheme } from '@/hooks/useTheme'
import { Spinner } from './Feedback'

export function Button({ variant = 'primary', loading, disabled, children, type = 'button', ...props }) {
  return (
    <Base type={type} variant={variant === 'primary' ? 'default' : variant}
      aria-busy={loading || undefined} disabled={disabled || loading} {...props}>
      {loading && <Spinner />}
      {children}
    </Base>
  )
}

export function AnimatedButton({ effect, children, paused, replayKey, ...props }) {
  const { reducedMotion } = useTheme()
  if (reducedMotion || paused) return <Button variant="outline" {...props}>{children}</Button>
  if (effect === 'shimmer') return <ShimmerButton text={children} replayKey={replayKey} {...props} />
  return <MovingBorderButton {...props}>{children}</MovingBorderButton>
}
