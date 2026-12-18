import SpotlightCard from '@/components/ui/reactbits/SpotlightCard'
import CountUp from '@/components/ui/reactbits/CountUp'
import { useTheme } from '@/hooks/useTheme'

export function StatCard({ label, value, icon: Icon, paused, decimals }) {
  const { resolvedTheme, reducedMotion } = useTheme()
  const display = value == null ? '—' : decimals == null ? value : value.toFixed(decimals)
  const content = <>
    <span className="icon-tile"><Icon size={20} aria-hidden="true" /></span>
    <div><p>{label}</p><strong>
      {value == null || paused || reducedMotion ? display : <>
        <span className="sr-only">{display}</span>
        <span aria-hidden="true"><CountUp to={value} decimals={decimals} duration={0.75} /></span>
      </>}
    </strong></div>
  </>
  if (reducedMotion || paused) return <div className="panel stat">{content}</div>
  return <SpotlightCard className="stat" theme={resolvedTheme} spotlightColor="#8671ff"
    intensity={0.42} proximity={0} flare={false} style={{
      '--spotlight-card-surface': 'var(--card)', '--spotlight-card-border': 'var(--border)',
      '--spotlight-card-shadow': 'var(--shadow)',
    }}>{content}</SpotlightCard>
}
