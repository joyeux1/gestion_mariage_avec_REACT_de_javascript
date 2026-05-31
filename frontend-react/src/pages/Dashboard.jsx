import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileCheck, Gauge, Inbox, Loader2, Plus, TrendingUp } from 'lucide-react'

import api from '../api'
import {
  canCreateMariage,
  canValidateActe,
  getProfilLabel,
} from '../utils/authRoles'

const STATUT_LABELS = {
  en_attente: 'En attente',
  en_cours: 'En cours',
  valide: 'Validé',
  rejete: 'Rejeté',
  divorce: 'Divorcé',
  actif: 'Actif',
}

const STATUT_BADGE_CLASSES = {
  valide: 'bg-emerald-100 text-emerald-800 ring-emerald-600/20',
  en_attente: 'bg-orange-100 text-orange-800 ring-orange-600/20',
  en_cours: 'bg-amber-100 text-amber-800 ring-amber-600/20',
  rejete: 'bg-red-100 text-red-800 ring-red-600/20',
  divorce: 'bg-red-100 text-red-800 ring-red-600/20',
  actif: 'bg-emerald-100 text-emerald-800 ring-emerald-600/20',
}

function formatNom(person) {
  if (!person) return '—'
  return [person.nom, person.post_nom, person.prenom].filter(Boolean).join(' ')
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function StatutBadge({ statut }) {
  const classes =
    STATUT_BADGE_CLASSES[statut] ?? 'bg-slate-100 text-slate-700 ring-slate-600/20'
  const label = STATUT_LABELS[statut] ?? statut

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${classes}`}
    >
      {label}
    </span>
  )
}

export default function Dashboard() {
  const [dossiers, setDossiers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchDossiers() {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get('dossiers/')
        if (!cancelled) {
          setDossiers(Array.isArray(data) ? data : data.results ?? [])
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err.response?.data?.detail
            ?? 'Impossible de charger les dossiers. Vérifiez votre connexion ou vos droits d\'accès.'
          setError(typeof message === 'string' ? message : 'Erreur de chargement.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchDossiers()
    return () => {
      cancelled = true
    }
  }, [])

  const kpis = useMemo(() => {
    const total = dossiers.length
    const enCours = dossiers.filter((d) =>
      ['en_attente', 'en_cours'].includes(d.statut),
    ).length
    const valides = dossiers.filter((d) => d.statut === 'valide').length
    const citoyens = dossiers.reduce((acc, d) => {
      if (d.epoux) acc += 1
      if (d.epouse) acc += 1
      return acc
    }, 0)
    const tauxSucces = total > 0 ? Math.round((valides / total) * 100) : 0

    return [
      {
        label: 'TOTAL DOSSIERS',
        value: String(total),
        hint: 'Enregistrements dans le système',
        hintClass: 'text-slate-500',
        border: 'border-l-blue-500',
      },
      {
        label: 'DOSSIERS EN COURS',
        value: String(enCours),
        hint: 'En attente ou en cours de traitement',
        hintClass: 'text-amber-600',
        border: 'border-l-amber-400',
      },
      {
        label: 'CITOYENS ENREGISTRÉS',
        value: String(citoyens),
        hint: 'Époux et épouses liés',
        hintClass: 'text-slate-500',
        border: 'border-l-sky-400',
      },
      {
        label: 'TAUX DE SUCCÈS',
        value: `${tauxSucces}%`,
        hint: 'Dossiers validés',
        hintClass: 'text-emerald-600',
        border: 'border-l-emerald-500',
      },
    ]
  }, [dossiers])

  const activitesRecentes = useMemo(
    () =>
      [...dossiers]
        .sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation))
        .slice(0, 5),
    [dossiers],
  )

  const showNouveauMariage = canCreateMariage()
  const showValidation = canValidateActe()
  const profilLabel = getProfilLabel()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Gauge className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Tableau de Bord</h1>
            <p className="text-sm text-slate-500">
              Connecté en tant que <span className="font-medium text-blue-600">{profilLabel}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {showNouveauMariage && (
            <Link
              to="/mariages"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Nouveau Mariage
            </Link>
          )}
          {showValidation && (
            <Link
              to="/dossiers"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700"
            >
              <FileCheck className="h-4 w-4" />
              Validation / Signature de l&apos;acte
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-xl border border-slate-200 border-l-4 bg-white p-5 shadow-sm ${kpi.border}`}
          >
            <p className="text-xs font-semibold tracking-wide text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {loading ? '…' : kpi.value}
            </p>
            <p className={`mt-1 text-sm ${kpi.hintClass}`}>{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-blue-700">Dossiers récents</h2>
          <p className="text-sm text-slate-500">
            Numéro de dossier, conjoints, date de dépôt et statut
          </p>
        </div>

        {error && (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto p-6 pt-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              Chargement des dossiers…
            </div>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 font-semibold text-slate-600">N° Dossier</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Époux</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Épouse</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Date de dépôt</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Statut</th>
                  {showValidation && (
                    <th className="px-4 py-3 font-semibold text-slate-600">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {dossiers.length === 0 ? (
                  <tr>
                    <td colSpan={showValidation ? 6 : 5} className="px-4 py-16 text-center">
                      <Inbox className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                      <p className="text-slate-500">Aucun dossier enregistré dans le système.</p>
                    </td>
                  </tr>
                ) : (
                  dossiers.map((dossier) => (
                    <tr
                      key={dossier.id}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {dossier.numero_dossier}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatNom(dossier.epoux_detail ?? dossier.epoux)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatNom(dossier.epouse_detail ?? dossier.epouse)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(dossier.date_depot ?? dossier.date_creation)}
                      </td>
                      <td className="px-4 py-3">
                        <StatutBadge statut={dossier.statut} />
                      </td>
                      {showValidation && (
                        <td className="px-4 py-3">
                          {['en_attente', 'en_cours'].includes(dossier.statut) ? (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <FileCheck className="h-3.5 w-3.5" />
                              Valider l&apos;acte
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-blue-700">
            Évolution mensuelle des mariages
          </h2>
          <div className="flex h-56 items-center justify-center rounded-lg bg-gradient-to-b from-blue-50 to-white">
            <div className="flex items-end gap-2">
              {[20, 35, 28, 45, 38, 52, 48].map((h, i) => (
                <div
                  key={i}
                  className="w-8 rounded-t bg-blue-500/80"
                  style={{ height: `${h * 2}px` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-blue-700">Activités récentes</h2>
          <ul className="space-y-3 text-sm text-slate-600">
            {activitesRecentes.length === 0 ? (
              <li className="text-slate-400">Aucune activité récente.</li>
            ) : (
              activitesRecentes.map((d) => (
                <li key={d.id} className="flex items-start gap-2">
                  <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>
                    Dossier <strong>{d.numero_dossier}</strong>
                    {' — '}
                    <StatutBadge statut={d.statut} />
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}
