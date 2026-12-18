import { SidebarLink } from '@/components/ui/aceternity/Sidebar'
import { Hint } from '@/components/common/Overlays'

export function SidebarItem({ item, compact, onNavigate }) {
  const Icon = item.icon
  const link = <SidebarLink onClick={onNavigate} link={{
    href: item.path, label: item.title, icon: <Icon size={19} aria-hidden="true" />,
  }} />
  return compact ? <Hint text={item.title} side="right">{link}</Hint> : link
}
