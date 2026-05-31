import { FolderPlus, Shield } from 'lucide-react'

import PageShell from '../components/PageShell'

export default function ListeDossier() {
  return (
    <PageShell
      icon={FolderPlus}
      title="Ouverture de Dossier Unique"
      subtitle="Guichet unique d'enregistrement de l'État Civil"
      action={
        <div className="text-right">
          <span className="inline-block rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow">
            Commune : BULENGERA
          </span>
          <p className="mt-1 text-xs text-slate-500">Saisie affectée automatiquement</p>
        </div>
      }
    >
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-amber-400">
          <Shield className="h-5 w-5" />
          <span className="font-semibold">Vérification anti-polygamie</span>
        </div>
        <div className="space-y-6 p-6">
          <p className="text-sm text-slate-600">
            Vérification permettant de s&apos;assurer que les deux prétendants ne sont pas
            engagés dans un autre mariage non dissous.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            {['Empreinte du Futur Époux', 'Empreinte de la Future Épouse'].map((label) => (
              <div key={label} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
                <input
                  type="file"
                  className="w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mx-auto flex items-center gap-2 rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white shadow-md transition-colors hover:bg-blue-700"
          >
            <Shield className="h-5 w-5" />
            Interroger le Système
          </button>
        </div>
      </div>
    </PageShell>
  )
}
