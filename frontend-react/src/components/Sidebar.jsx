import { NavLink } from 'react-router-dom'
import {
  Gauge,
  FolderOpen,
  Heart,
  HeartCrack,
  Settings2,
  Wallet,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: Gauge, end: true },
  { to: '/dossiers', label: 'Dossiers', icon: FolderOpen },
  { to: '/mariages', label: 'Mariage', icon: Heart },
  { to: '/divorces', label: 'Divorce', icon: HeartCrack },
  {
    to: '/caisse',
    label: 'Caisse de la commune pour les frais du mariage',
    icon: Wallet,
    accent: 'text-amber-600 hover:bg-amber-50',
    active: 'bg-amber-50 text-amber-700',
  },
  {
    to: '/autres',
    label: 'Autres',
    icon: Settings2,
    accent: 'text-red-600 hover:bg-red-50',
    active: 'bg-red-50 text-red-700',
  },
]

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-slate-200 bg-white lg:block">
      <nav className="p-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, accent, active }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? active ?? 'bg-blue-50 text-blue-700'
                      : `text-slate-700 hover:bg-slate-50 ${accent ?? ''}`,
                  ].join(' ')
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="leading-snug">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
