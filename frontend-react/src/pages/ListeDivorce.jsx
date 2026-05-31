import { HeartCrack, Plus } from 'lucide-react'

import PageShell from '../components/PageShell'

const columns = [
  'Code Rupture',
  'Ancien Époux',
  'Ancienne Épouse',
  'Acte de Mariage Dissout',
  'Date d\'Enregistrement',
  'Tribunal Jugement',
]

export default function ListeDivorce() {
  return (
    <PageShell
      icon={HeartCrack}
      title="Registre National des Divorces"
      subtitle="Historique des 20 dernières ruptures d'unions enregistrées (Toutes Provinces)"
      action={
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          Nouveau Divorce
        </button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 font-semibold text-slate-600">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length} className="px-4 py-16 text-center">
                <HeartCrack className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                <p className="text-slate-500">Aucun divorce enregistré dans le système.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PageShell>
  )
}
