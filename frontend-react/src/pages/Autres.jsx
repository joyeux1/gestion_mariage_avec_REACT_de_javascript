import { Settings2 } from 'lucide-react'

import PageShell from '../components/PageShell'

export default function Autres() {
  return (
    <PageShell
      icon={Settings2}
      title="Autres services"
      subtitle="Paramètres et fonctionnalités complémentaires de l'État Civil"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          'Paramètres du compte',
          'Gestion des utilisateurs',
          'Rapports et exports',
          'Aide et documentation',
        ].map((item) => (
          <button
            key={item}
            type="button"
            className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-left text-sm font-medium text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            {item}
          </button>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-slate-400">
        Espace réservé aux options avancées — Phase 3
      </p>
    </PageShell>
  )
}
