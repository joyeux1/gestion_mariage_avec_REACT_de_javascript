import { AUTH_USER_KEY, USER_PROFIL_KEY, USER_ROLE_KEY } from '../api'

export function getAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Profil applicatif (operateur, officier, superadmin, …) */
export function getUserProfil() {
  return localStorage.getItem(USER_PROFIL_KEY) || getAuthUser()?.profil || ''
}

/** Rôle en base de données */
export function getUserRole() {
  return localStorage.getItem(USER_ROLE_KEY) || getAuthUser()?.role || ''
}

export function getProfilLabel() {
  const user = getAuthUser()
  return user?.profil_label || user?.role_label || getUserProfil() || 'Utilisateur'
}

export function isOperateur() {
  const profil = getUserProfil()
  const role = getUserRole()
  return profil === 'operateur' || role === 'operateur'
}

export function isSuperadmin() {
  const profil = getUserProfil()
  const user = getAuthUser()
  return profil === 'superadmin' || user?.is_superuser === true
}

export function isOfficier() {
  const profil = getUserProfil()
  const role = getUserRole()
  return profil === 'officier' || role === 'officier'
}

/** Opérateur ou superadmin : création de mariage */
export function canCreateMariage() {
  return isOperateur() || isSuperadmin()
}

/** Officier ou superadmin : validation / signature d'acte */
export function canValidateActe() {
  return isOfficier() || isSuperadmin()
}
