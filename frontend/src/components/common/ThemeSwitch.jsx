import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { Hint } from './Overlays'

const modes = [['light', Sun], ['dark', Moon], ['system', Monitor]]

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme()
  return <div className="theme-switch" role="group" aria-label="Theme">
    {modes.map(([value, Icon]) => (
      <Hint key={value} text={value === 'system' ? 'Use system theme' : 'Use ' + value + ' theme'}>
        <button type="button" aria-label={value + ' theme'} aria-pressed={theme === value}
          onClick={() => setTheme(value)}><Icon size={17} aria-hidden="true" /></button>
      </Hint>
    ))}
  </div>
}
