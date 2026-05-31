import { Banknote, FolderOpen, Shield, Wallet } from 'lucide-react'

export default function TableauDeBordGestionCaisseUneCommune() {
  const cards = [
    {
      label: 'RECETTES TOTALES (CAISSE)',
      value: '70.00 $',
      icon: Banknote,
      className: 'bg-blue-600 text-white',
    },
    {
      label: 'DOSSIERS ENREGISTRÉS',
      value: '4',
      icon: FolderOpen,
      className: 'bg-emerald-600 text-white',
    },
    {
      label: 'STATUT SYSTÈME',
      value: 'Sécurisé',
      icon: Shield,
      className: 'bg-slate-800 text-amber-400',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Wallet className="h-8 w-8 text-amber-600" />
        <h1 className="text-2xl font-bold text-slate-800">
          Tableau de Bord : Commune de BULENGERA
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, className }) => (
          <div
            key={label}
            className={`flex items-center justify-between rounded-xl p-6 shadow-md ${className}`}
          >
            <div>
              <p className="text-xs font-semibold tracking-wide opacity-90">{label}</p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </div>
            <Icon className="h-12 w-12 opacity-80" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-blue-700">
          Évolution des Recettes (7 derniers jours)
        </h2>
        <p className="mb-4 text-sm text-slate-500">Recettes journalières ($)</p>
        <div className="flex h-48 items-end justify-center gap-3 rounded-lg bg-slate-50 p-4">
          {[30, 45, 40, 55, 50, 65, 70].map((v, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className="w-10 rounded-t bg-blue-500"
                style={{ height: `${(v / 70) * 140}px` }}
              />
              <span className="text-xs text-slate-400">J{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
