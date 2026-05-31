"""
Authentification JWT (SimpleJWT) avec rôle, profil, périmètre territorial et permissions.
"""

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import Commune, Utilisateur

# Correspondance rôle BDD → profil exposé au frontend
ROLE_TO_PROFIL = {
    'operateur': 'operateur',
    'officier': 'officier',
    'bourgmestre': 'bourgmestre',
    'maire': 'maire',
    'hierarchie': 'hierarchie',
    'conjoint': 'conjoint',
    'citoyen': 'autres',
}

# Libellés affichés côté client (Phase 3)
PROFIL_LABELS = {
    'superadmin': 'Superadmin',
    'operateur': 'Opérateur',
    'officier': 'Officier',
    'bourgmestre': 'Bourgmestre de la commune',
    'maire': 'Maire de la ville',
    'hierarchie': 'Hiérarchie',
    'conjoint': 'Conjoint',
    'autres': 'Autre demandeur',
}

# Permissions métier de base par profil
BASE_PERMISSIONS = {
    'superadmin': [
        'auth.login',
        'users.manage',
        'dossiers.list',
        'dossiers.create',
        'dossiers.update',
        'mariages.create',
        'mariages.view',
        'mariages.validate',
        'divorces.manage',
        'caisse.manage',
        'reports.view',
    ],
    'operateur': [
        'auth.login',
        'dossiers.list',
        'dossiers.create',
        'dossiers.update',
        'mariages.create',
        'mariages.view',
        'documents.upload',
    ],
    'officier': [
        'auth.login',
        'dossiers.list',
        'dossiers.view',
        'mariages.view',
        'mariages.validate',
        'divorces.view',
        'documents.view',
    ],
    'bourgmestre': [
        'auth.login',
        'dossiers.list',
        'dossiers.view',
        'mariages.view',
        'mariages.validate',
        'divorces.view',
        'reports.view',
        'scope.commune',
    ],
    'maire': [
        'auth.login',
        'dossiers.list',
        'mariages.view',
        'divorces.view',
        'reports.view',
        'scope.ville',
    ],
    'hierarchie': [
        'auth.login',
        'dossiers.list',
        'mariages.view',
        'divorces.view',
        'reports.view',
        'reports.aggregate',
        'scope.multi_communes',
        'scope.multi_villes',
        'scope.multi_provinces',
    ],
    'conjoint': [
        'auth.login',
        'mariages.view_own',
        'documents.view_own',
        'profil.view_own',
    ],
    'autres': [
        'auth.login',
        'profil.view_own',
        'demandes_mariage.submit',
        'demandes_mariage.view_own',
        'documents.upload_own',
    ],
}


def resolve_profil(user):
    """Détermine le profil applicatif prioritaire pour l'interface."""
    if user.is_superuser or user.is_staff:
        return 'superadmin'
    return ROLE_TO_PROFIL.get(user.role, user.role)


def _get_commune_context(user):
    if not user.commune_id:
        return None
    return (
        Commune.objects.select_related('ville__province')
        .filter(pk=user.commune_id)
        .first()
    )


def build_scope(user, profil):
    """
    Périmètre territorial ou personnel selon le profil.
    La hiérarchie pourra être affinée (listes de communes/villes assignées) en Phase 3+.
    """
    commune = _get_commune_context(user)
    base = {
        'type': 'none',
        'commune_id': None,
        'commune_nom': None,
        'ville_id': None,
        'ville_nom': None,
        'province_id': None,
        'province_nom': None,
    }

    if commune:
        base.update({
            'commune_id': commune.pk,
            'commune_nom': commune.nom,
            'ville_id': commune.ville_id,
            'ville_nom': commune.ville.nom,
            'province_id': commune.ville.province_id,
            'province_nom': commune.ville.province.nom,
        })

    if profil == 'bourgmestre':
        return {**base, 'type': 'commune', 'description': 'Données de la commune rattachée'}
    if profil == 'maire':
        return {
            **base,
            'type': 'ville',
            'description': 'Données de toutes les communes de la ville',
        }
    if profil == 'hierarchie':
        return {
            **base,
            'type': 'multi_territoires',
            'description': (
                'Consultation des données sur plusieurs communes, '
                'villes ou provinces (périmètre étendu)'
            ),
            'can_filter_by': ['commune', 'ville', 'province'],
        }
    if profil == 'conjoint':
        return {
            'type': 'personnel',
            'description': 'Accès au mariage et aux documents personnels',
            'commune_id': base['commune_id'],
        }
    if profil == 'autres':
        return {
            'type': 'demandeur',
            'description': (
                'Soumission future de demandes de mariage via l’application mobile'
            ),
            'commune_id': base['commune_id'],
        }
    if profil == 'officier':
        return {**base, 'type': 'commune', 'description': 'État civil de la commune'}
    if profil == 'operateur':
        return {**base, 'type': 'commune', 'description': 'Saisie des dossiers de la commune'}
    if profil == 'superadmin':
        return {'type': 'national', 'description': 'Accès complet'}

    return base


def build_user_auth_payload(user):
    profil = resolve_profil(user)
    role_labels = dict(Utilisateur.ROLE_CHOICES)
    scope = build_scope(user, profil)

    return {
        'id': user.pk,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'role': user.role,
        'role_label': role_labels.get(user.role, user.role),
        'profil': profil,
        'profil_label': PROFIL_LABELS.get(profil, role_labels.get(user.role, user.role)),
        'is_superuser': user.is_superuser,
        'is_staff': user.is_staff,
        'commune_id': user.commune_id,
        'scope': scope,
        'permissions': BASE_PERMISSIONS.get(profil, ['auth.login']),
        'django_permissions': sorted(user.get_all_permissions()),
    }


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Ajoute rôle, profil, périmètre et permissions dans la réponse et dans le JWT."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        profil = resolve_profil(user)
        scope = build_scope(user, profil)

        token['role'] = user.role
        token['profil'] = profil
        token['username'] = user.username
        token['is_superuser'] = user.is_superuser
        token['scope_type'] = scope.get('type')
        if scope.get('commune_id'):
            token['commune_id'] = scope['commune_id']
        if scope.get('ville_id'):
            token['ville_id'] = scope['ville_id']
        if scope.get('province_id'):
            token['province_id'] = scope['province_id']
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = build_user_auth_payload(self.user)
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class CustomTokenRefreshView(TokenRefreshView):
    """Renouvellement du jeton d'accès."""

    pass
