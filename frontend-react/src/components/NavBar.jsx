import { useMemo, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Building2,
  FileCheck,
  Gauge,
  FolderOpen,
  Heart,
  HeartCrack,
  Menu,
  Plus,
  Search,
  Settings2,
  Wallet,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: Gauge, end: true },
  { to: '/dossiers', label: 'Dossiers', icon: FolderOpen },
  { to: '/mariages', label: 'Mariage', icon: Heart },
  { to: '/divorces', label: 'Divorce', icon: HeartCrack },
  {
    to: '/caisse',
    label: 'Caisse de la commune',
    icon: Wallet,
    accent: 'text-amber-600',
  },
  { to: '/autres', label: 'Autres', icon: Settings2, accent: 'text-red-600' },
]

import { AUTH_USER_KEY, clearAuthSession } from '../api'
import {
  canCreateMariage,
  canValidateActe,
  getProfilLabel,
} from '../utils/authRoles'

function getDisplayName() {
  try {
    const stored = localStorage.getItem(AUTH_USER_KEY)
    if (stored) {
      const user = JSON.parse(stored)
      return user.first_name || user.username || 'Utilisateur'
    }
  } catch {
    /* ignore */
  }
  return 'Utilisateur'
}

export default function NavBar() {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const adminName = useMemo(() => getDisplayName(), [])
  const profilLabel = useMemo(() => getProfilLabel(), [])
  const showNouveauMariage = canCreateMariage()
  const showValidation = canValidateActe()

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-50 h-16 border-b border-slate-800 bg-slate-900 text-white shadow-md">
        <div className="flex h-full items-center justify-between gap-4 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 hover:bg-slate-800 lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label="Menu de navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2 font-bold tracking-wide">
              <Building2 className="h-7 w-7 text-blue-400" />
              <span className="hidden text-lg sm:inline">ÉTAT CIVIL</span>
            </Link>
          </div>

          <div className="hidden flex-1 items-center justify-center px-4 xl:flex">
            <nav className="flex flex-wrap items-center justify-center gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end, accent }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-blue-600 text-white'
                        : `text-slate-300 hover:bg-slate-800 hover:text-white ${accent ?? ''}`,
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden 2xl:inline">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {showNouveauMariage && (
              <Link
                to="/mariages"
                className="hidden items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white shadow transition-colors hover:bg-blue-500 md:flex"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden lg:inline">Nouveau Mariage</span>
              </Link>
            )}
            {showValidation && (
              <Link
                to="/dossiers"
                className="hidden items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-600/90 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 md:flex"
              >
                <FileCheck className="h-4 w-4" />
                <span className="hidden lg:inline">Validation / Signature</span>
              </Link>
            )}
            <div className="hidden items-center sm:flex">
              <div className="flex overflow-hidden rounded-lg bg-white">
                <input
                  type="search"
                  placeholder="Rechercher N° Acte..."
                  className="w-36 border-0 px-3 py-2 text-sm text-slate-800 outline-none md:w-52"
                />
                <button
                  type="button"
                  className="bg-slate-700 px-3 py-2 text-white hover:bg-slate-600"
                  aria-label="Rechercher"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="hidden text-sm text-slate-300 md:block">
              Bienvenue, <span className="font-semibold text-white">{adminName}</span>
              <span className="mt-0.5 block text-xs text-blue-300">{profilLabel}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                clearAuthSession()
                navigate('/login')
              }}
              className="rounded-lg border border-white/40 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/10"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <nav
            className="w-72 max-w-[85vw] border-r border-slate-200 bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Accès rapide
            </p>
            {(showNouveauMariage || showValidation) && (
              <div className="mb-4 space-y-2 border-b border-slate-200 pb-4">
                {showNouveauMariage && (
                  <Link
                    to="/mariages"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Nouveau Mariage
                  </Link>
                )}
                {showValidation && (
                  <Link
                    to="/dossiers"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    <FileCheck className="h-4 w-4" />
                    Validation / Signature de l&apos;acte
                  </Link>
                )}
              </div>
            )}
            <ul className="space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end, accent }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      [
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : `text-slate-700 hover:bg-slate-50 ${accent ?? ''}`,
                      ].join(' ')
                    }
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </>
  )
}
