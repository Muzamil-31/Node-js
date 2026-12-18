import { useState } from 'react'
import {
  ArrowRight, Check, ChevronDown, CircleHelp, Copy, Eye, GraduationCap, Layers, ListFilter,
  LoaderCircle, LockKeyhole, Mail, MessageSquare, MousePointer2, Palette, Pause, Play, Plus,
  RefreshCw, RotateCcw, Sparkles, SquareMousePointer, TextCursorInput, Trash2,
} from 'lucide-react'
import { ThemeSwitch } from '@/components/common/ThemeSwitch'
import { AnimatedButton, Button } from '@/components/common/Button'
import { Field, PasswordField } from '@/components/common/Fields'
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton, Spinner } from '@/components/common/Feedback'
import { ActionsMenu, ConfirmDialog, Hint } from '@/components/common/Overlays'
import { StatCard } from '@/components/common/StatCard'
import { AuroraBackground } from '@/components/common/AuroraBackground'
import { preferences } from '@/config/theme'
import { useTheme } from '@/hooks/useTheme'

const variants = ['Primary', 'Secondary', 'Outline', 'Ghost', 'Destructive']
const statuses = [
  ['success', 'Active'], ['warning', 'Pending'], ['danger', 'Failed'],
  ['neutral', 'Inactive'], ['info', 'In review'],
]
const previews = ['Loading', 'Empty', 'Error']

function Section({ title, icon: Icon, children, action }) {
  return <section className="panel section">
    <header className="section-head">
      <span className="icon-tile"><Icon size={18} aria-hidden="true" /></span>
      <h2>{title}</h2>{action}
    </header>
    {children}
  </section>
}

function Artwork() {
  return <svg viewBox="0 0 350 220" className="artwork" aria-hidden="true">
    <defs>
      <linearGradient id="glass" x1="0" y1="0" x2=".92" y2="1">
        <stop stopColor="#fff" stopOpacity=".8" />
        <stop offset=".5" stopColor="#b5acff" stopOpacity=".52" />
        <stop offset="1" stopColor="#7868ff" stopOpacity=".42" />
      </linearGradient>
      <path id="tile" d="M85 74Q72 67 85 60L165 18Q175 13 185 18L265 60Q278 67 265 74L185 116Q175 121 165 116Z" />
    </defs>
    <g stroke="#e4e1ff" fill="url(#glass)" strokeWidth="1.3">
      <use href="#tile" y="80" opacity=".36" />
      <use href="#tile" y="42" opacity=".65" />
      <use href="#tile" y="6" />
    </g>
    <g transform="matrix(1.6 .84 -1.6 .84 175 34)" fill="white">
      <rect width="17" height="17" rx="3" />
      <rect x="21" width="17" height="17" rx="3" />
      <rect y="21" width="17" height="17" rx="3" />
      <rect x="21" y="21" width="17" height="17" rx="3" />
    </g>
    <path stroke="#fff" opacity=".65" strokeDasharray="3 5" d="M78 72v84M272 72v84M175 125v80" />
    <g fill="white">{[[43,100],[250,22],[306,129],[96,188],[132,35]].map(([x,y]) =>
      <path key={x} transform={`translate(${x} ${y})`} d="M0-6Q0 0 6 0Q0 0 0 6Q0 0-6 0Q0 0 0-6" />)}</g>
  </svg>
}

function ButtonsDemo({ paused }) {
  const [message, setMessage] = useState('')
  const [key, replay] = useState(0)
  return <Section title="Buttons" icon={MousePointer2}>
    <div className="cluster">
      {variants.map(label => label === 'Destructive'
        ? <ConfirmDialog key={label} title="Reset this example?" description="This clears the button preview only. No account or student data is involved."
          confirmLabel="Reset preview" onConfirm={() => setMessage('Preview reset')}
          trigger={<Button variant="destructive"><Trash2 />Destructive</Button>} />
        : <Button key={label} variant={label.toLowerCase()} onClick={() => setMessage(label + ' selected')}>
          {label === 'Primary' && <Plus />}{label}
        </Button>)}
    </div>
    <div className="rule" />
    <div className="cluster">
      <AnimatedButton paused={paused} onClick={() => setMessage('Moving border selected')}>
        <Sparkles size={16} />Moving border
      </AnimatedButton>
      <AnimatedButton replayKey={key} paused={paused} effect="shimmer" onClick={() => { replay(key + 1); setMessage('Shimmer selected') }}>Shimmer</AnimatedButton>
      <Button disabled variant="secondary">Disabled</Button>
    </div>
    <p className="note" role="status">{message || 'Select a button to preview its interaction.'}</p>
  </Section>
}

function FieldsDemo() {
  const [email, setEmail] = useState('')
  const [checked, setChecked] = useState(false)
  return <Section title="Form fields" icon={TextCursorInput}>
    <div className="grid gap-4">
      <Field type="email" label="Email address" icon={Mail} placeholder="name@school.edu"
        autoComplete="off" value={email} onChange={event => setEmail(event.target.value)}
        onBlur={() => setChecked(true)} error={checked && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.' : ''} />
      <PasswordField label="Password" icon={LockKeyhole} placeholder="Enter a sample password"
        autoComplete="new-password" hint="Preview only. Use a sample value." />
    </div>
  </Section>
}

function StatesDemo() {
  const [state, setState] = useState('Loading')
  return <Section title="Content states" icon={LoaderCircle}>
    <div role="group" aria-label="Content state" className="cluster">
      {previews.map(name => <Button key={name} size="sm" variant={name === state ? 'secondary' : 'outline'}
        aria-pressed={state === name} onClick={() => setState(name)}>{name}</Button>)}
    </div>
    <div className="preview">
      {state === 'Loading' && <div className="grid gap-3 w-full">
        <Spinner label="Loading preview" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" />
      </div>}
      {state === 'Empty' && <EmptyState title="No matches" description="Try a different filter."
        action={<Button size="sm" variant="outline" onClick={() => setState('Loading')}>Clear filters</Button>} />}
      {state === 'Error' && <ErrorState title="Preview unavailable" description="This is an example error."
        action={<Button size="sm" variant="outline" onClick={() => setState('Loading')}><RefreshCw />Retry</Button>} />}
    </div>
  </Section>
}

function OverlaysDemo() {
  const [choice, setChoice] = useState('')
  return <Section title="Menus & dialogs" icon={MessageSquare}>
    <div className="cluster">
      <ActionsMenu label="Preview actions" trigger={<Button variant="outline">Actions <ChevronDown /></Button>}
        items={[{ icon: Eye, label: 'View details', onSelect: () => setChoice('Details selected') },
          { icon: Copy, label: 'Duplicate', onSelect: () => setChoice('Duplicate selected') }]} />
      <ConfirmDialog title="Discard changes?" description="This is a sample confirmation. Only the selection in this preview will reset."
        confirmLabel="Discard changes" onConfirm={() => setChoice('Selection discarded')}
        trigger={<Button variant="secondary">Open dialog <ArrowRight /></Button>} />
      <Hint text="Hover or focus to see this tooltip">
        <Button size="icon" variant="ghost" aria-label="Tooltip example"><CircleHelp /></Button>
      </Hint>
    </div>
    <p role="status" className="note">{choice || 'Try the menu, confirmation dialog, or help icon.'}</p>
    <div className="rule" />
    <h3>Status badges</h3>
    <div className="cluster">{statuses.map(([tone, label]) => <Badge key={tone} tone={tone}>{label}</Badge>)}</div>
  </Section>
}

export default function App() {
  const { reducedMotion } = useTheme()
  const [paused, setPaused] = useState(false)
  const [iteration, setIteration] = useState(0)
  const still = paused || reducedMotion
  return <div className="showcase" data-paused={still}>
    <header className="mast"><div className="wrap">
      <div className="brand"><span><GraduationCap size={23} /></span>EduManage</div>
      <span className="crumb">Design system</span>
      <ThemeSwitch />
    </div></header>
    <main className="wrap stack">
      <section className="hero">
        <AuroraBackground paused={still} />
        <Artwork />
        <div className="hero-copy">
          <div className="eyebrow"><Layers size={15} /> UI foundations</div>
          <PageHeader title="Component showcase" description="Explore the building blocks of EduManage." />
        </div>
        {!reducedMotion && <button type="button" className="pause" aria-label={paused ? 'Play animations' : 'Pause animations'}
          onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
      </section>
      <div className="duo">
        <ButtonsDemo paused={still} />
        <FieldsDemo />
      </div>
      <section aria-label="Statistics card examples">
        <div className="row-title">
          <h2>Showcase metrics</h2>
          <Button variant="ghost" size="sm" disabled={still} onClick={() => setIteration(i => i + 1)}>
            <RotateCcw />Replay counters
          </Button>
        </div>
        <div className="metrics" key={iteration}>
          <StatCard label="Button variants" value={variants.length} icon={SquareMousePointer} paused={still} />
          <StatCard label="Theme options" value={preferences.length} icon={Palette} paused={still} />
          <StatCard label="Badge styles" value={statuses.length} icon={Check} paused={still} />
          <StatCard label="Content states" value={previews.length} icon={ListFilter} paused={still} />
        </div>
      </section>
      <div className="duo">
        <OverlaysDemo />
        <StatesDemo />
      </div>
    </main>
  </div>
}
