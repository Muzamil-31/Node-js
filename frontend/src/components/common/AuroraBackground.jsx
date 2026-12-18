import Aurora from '@/components/ui/reactbits/Aurora'
import { useTheme } from '@/hooks/useTheme'

export function AuroraBackground({ paused }) {
  const { reducedMotion } = useTheme()
  return <div className="aurora" aria-hidden="true">
    {!reducedMotion && <Aurora colorStops={['#26226f', '#5441f5', '#a479ff', '#6554fa']}
      amplitude={0.85} layers={2} height={0.48} speed={0.32} mouseInteraction={false}
      paused={paused} intro={false} dpr={1.4} />}
  </div>
}
