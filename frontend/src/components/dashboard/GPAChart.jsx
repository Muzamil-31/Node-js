import { Hint } from '@/components/common/Overlays'
import { EmptyState } from '@/components/common/Feedback'

export default function GPAChart({ metrics: { bands, recorded }, filter, select }) {
  const max = Math.max(...bands.map(band => band.count))
  return <section className="panel analytics-panel">
    <h2>GPA distribution</h2>
    {recorded ? <>
      <p>{recorded} recorded · Select a range to filter.</p>
      <div className="grade-bars">
        {bands.map(({ label, count }, band) => <Hint key={label}
          text={'GPA ' + label + ' · ' + count + ' of ' + recorded + ' (' + (100 * count / recorded).toFixed(1) + '%)'}>
          <button aria-label={'GPA ' + label + ', ' + count + ' students'} aria-pressed={filter?.band === band}
            aria-disabled={!count} onClick={() => count && select({ band, count, label: 'GPA ' + label })}>
            <span><b>{count}</b><i style={{ height: 148 * count / max + 'px' }} /></span>{label}
          </button>
        </Hint>)}
      </div>
    </> : <EmptyState title="No recorded GPA" description="A distribution needs at least one valid GPA." />}
  </section>
}
