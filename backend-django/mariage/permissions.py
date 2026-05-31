"""
Permissions DRF alignées sur les profils et le périmètre territorial (auth.py).
"""

from django.db.models import Q

from rest_framework import permissions

from .auth import BASE_PERMISSIONS, resolve_profil
from .models import Commune, Dossier, Mariage


def get_user_business_permissions(user):
    if not user.is_authenticated:
        return set()
    if user.is_superuser:
        all_perms = set()
        for perms in BASE_PERMISSIONS.values():
            all_perms.update(perms)
        return all_perms
    profil = resolve_profil(user)
    return set(BASE_PERMISSIONS.get(profil, []))


def user_has_business_permission(user, codename):
    return codename in get_user_business_permissions(user)


def user_is_party_to_mariage(user, mariage):
    """Lie un conjoint à son acte via le numéro de téléphone enregistré."""
    if not user.telephone:
        return False
    telephone = user.telephone.strip()
    return (
        mariage.epoux.telephone == telephone
        or mariage.epouse.telephone == telephone
    )


def _commune_context(user):
    if not user.commune_id:
        return None
    return Commune.objects.select_related('ville__province').filter(pk=user.commune_id).first()


def filter_dossiers_by_scope(queryset, user, request=None):
    profil = resolve_profil(user)

    if profil == 'superadmin':
        return queryset

    if profil in ('conjoint', 'autres'):
        return queryset.filter(utilisateur=user)

    commune = _commune_context(user)

    if profil in ('operateur', 'officier', 'bourgmestre'):
        if commune:
            return queryset.filter(commune_enregistrement_id=commune.pk)
        return queryset.none()

    if profil == 'maire':
        if commune:
            return queryset.filter(commune_enregistrement__ville_id=commune.ville_id)
        return queryset.none()

    if profil == 'hierarchie':
        qs = queryset
        if request is not None:
            commune_id = request.query_params.get('commune_id')
            ville_id = request.query_params.get('ville_id')
            province_id = request.query_params.get('province_id')
            if commune_id:
                return qs.filter(commune_enregistrement_id=commune_id)
            if ville_id:
                return qs.filter(commune_enregistrement__ville_id=ville_id)
            if province_id:
                return qs.filter(commune_enregistrement__ville__province_id=province_id)
        if commune:
            return qs.filter(
                commune_enregistrement__ville__province_id=commune.ville.province_id
            )
        return queryset.none()

    return queryset.none()


def filter_mariages_by_scope(queryset, user, request=None):
    profil = resolve_profil(user)

    if profil == 'superadmin':
        return queryset

    if profil == 'conjoint':
        if user.telephone:
            return queryset.filter(
                Q(epoux__telephone=user.telephone) | Q(epouse__telephone=user.telephone)
            )
        return queryset.none()

    if profil == 'autres':
        return queryset.filter(dossier__utilisateur=user)

    dossiers_visibles = filter_dossiers_by_scope(Dossier.objects.all(), user, request)
    return queryset.filter(dossier__in=dossiers_visibles)


def mariage_in_user_scope(user, mariage, request=None):
    return filter_mariages_by_scope(
        Mariage.objects.filter(pk=mariage.pk),
        user,
        request,
    ).exists()


class HasBusinessPermission(permissions.BasePermission):
    """Vérifie une permission métier déclarée sur la vue (attribut required_permission)."""

    message = "Vous n'avez pas la permission d'effectuer cette action."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        required = getattr(view, 'required_permission', None)
        if required is None:
            return True
        return user_has_business_permission(request.user, required)


class CanListDossiers(permissions.BasePermission):
    message = "Vous n'avez pas accès à la liste des dossiers."

    def has_permission(self, request, view):
        return request.user.is_authenticated and user_has_business_permission(
            request.user, 'dossiers.list'
        )


class CanCreateMariage(permissions.BasePermission):
    message = "Seuls les profils autorisés peuvent créer un acte de mariage."

    def has_permission(self, request, view):
        return request.user.is_authenticated and user_has_business_permission(
            request.user, 'mariages.create'
        )


class CanViewMariage(permissions.BasePermission):
    message = "Vous n'avez pas accès à cet acte de mariage."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return (
            user_has_business_permission(request.user, 'mariages.view')
            or user_has_business_permission(request.user, 'mariages.view_own')
        )

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user_has_business_permission(user, 'mariages.view'):
            return mariage_in_user_scope(user, obj, request)
        if user_has_business_permission(user, 'mariages.view_own'):
            return user_is_party_to_mariage(user, obj) or obj.dossier.utilisateur_id == user.pk
        return False


class ScopedQuerysetMixin:
    """Applique le filtrage territorial / personnel sur le queryset de la vue."""

    scope_model = None  # 'dossier' | 'mariage'

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.scope_model == 'dossier':
            return filter_dossiers_by_scope(queryset, self.request.user, self.request)
        if self.scope_model == 'mariage':
            return filter_mariages_by_scope(queryset, self.request.user, self.request)
        return queryset
