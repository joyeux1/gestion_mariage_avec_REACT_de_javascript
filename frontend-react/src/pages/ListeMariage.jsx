import { Heart, Inbox, Plus } from 'lucide-react'

import PageShell from '../components/PageShell'

const columns = [
  'N° Acte',
  'Photos des Époux',
  'Nom Complet de l\'Époux',
  'Nom Complet de l\'Épouse',
  'Lieu d\'Enregistrement',
  'Actions',
]

export default function ListeMariage() {
  return (
    <PageShell
      icon={Heart}
      title="Registre Centralisé des Mariages"
      subtitle="Affichage des 20 derniers enregistrements (Toutes Provinces Confondues)"
      action={
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Nouveau Mariage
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
                <Inbox className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                <p className="text-slate-500">Aucun mariage enregistré dans le système.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PageShell>
  )
}
