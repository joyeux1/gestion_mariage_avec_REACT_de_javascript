"""
Serializers DRF pour tous les modèles de mariage.models (15 modèles).

Écriture : clés étrangères en ID (ex. commune=1, dossier=3).
Lecture  : champs *_detail en lecture seule avec objets imbriqués.
"""

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction

from rest_framework import serializers
from rest_framework.exceptions import ValidationError

from .models import (
    CaisseCommune,
    Commune,
    Divorce,
    Document,
    Dossier,
    EmpreinteDigitale,
    Epouse,
    Epoux,
    Mariage,
    MouvementCaisse,
    Paiement,
    Province,
    Temoin,
    Utilisateur,
    Ville,
)


# =============================================================================
# Serializers imbriqués (lecture seule, évite les références circulaires)
# =============================================================================

class ProvinceNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Province
        fields = ['id', 'nom']


class VilleNestedSerializer(serializers.ModelSerializer):
    province = ProvinceNestedSerializer(read_only=True)

    class Meta:
        model = Ville
        fields = ['id', 'nom', 'province']


class CommuneNestedSerializer(serializers.ModelSerializer):
    ville = VilleNestedSerializer(read_only=True)

    class Meta:
        model = Commune
        fields = ['id', 'nom', 'code_postal_de_la_commune', 'ville']


class UtilisateurNestedSerializer(serializers.ModelSerializer):
    commune = CommuneNestedSerializer(read_only=True)

    class Meta:
        model = Utilisateur
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'telephone',
            'role',
            'commune',
        ]


class EmpreinteDigitaleNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmpreinteDigitale
        fields = ['id', 'doigt', 'empreinte', 'date_enregistrement']


class EpouxNestedSerializer(serializers.ModelSerializer):
    commune_residence = CommuneNestedSerializer(read_only=True)

    class Meta:
        model = Epoux
        fields = ['id', 'nom', 'post_nom', 'prenom', 'numero_piece', 'commune_residence']


class EpouseNestedSerializer(serializers.ModelSerializer):
    commune_residence = CommuneNestedSerializer(read_only=True)

    class Meta:
        model = Epouse
        fields = ['id', 'nom', 'post_nom', 'prenom', 'numero_piece', 'commune_residence']


class DossierNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dossier
        fields = ['id', 'numero_dossier', 'statut', 'date_depot', 'objet']


class CaisseCommuneNestedSerializer(serializers.ModelSerializer):
    commune = CommuneNestedSerializer(read_only=True)

    class Meta:
        model = CaisseCommune
        fields = ['id', 'commune', 'solde_actuel', 'derniere_mise_a_jour']


class TemoinNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Temoin
        fields = ['id', 'nom', 'postnom', 'prenom', 'provenance', 'numero_piece']


class MariageNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Mariage
        fields = ['id', 'numero_acte', 'date_mariage', 'lieu_mariage', 'statut']


# =============================================================================
# 1. Province
# =============================================================================

class ProvinceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Province
        fields = '__all__'


# =============================================================================
# 2. Ville
# =============================================================================

class VilleSerializer(serializers.ModelSerializer):
    province_detail = ProvinceNestedSerializer(source='province', read_only=True)

    class Meta:
        model = Ville
        fields = '__all__'


# =============================================================================
# 3. Commune
# =============================================================================

class CommuneSerializer(serializers.ModelSerializer):
    ville_detail = VilleNestedSerializer(source='ville', read_only=True)

    class Meta:
        model = Commune
        fields = '__all__'


# =============================================================================
# 4. Utilisateur
# =============================================================================

class UtilisateurSerializer(serializers.ModelSerializer):
    commune_detail = CommuneNestedSerializer(source='commune', read_only=True)
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Utilisateur
        fields = [
            'id',
            'password',
            'last_login',
            'is_superuser',
            'username',
            'first_name',
            'last_name',
            'email',
            'is_staff',
            'is_active',
            'date_joined',
            'groups',
            'user_permissions',
            'telephone',
            'role',
            'commune',
            'commune_detail',
        ]
        read_only_fields = ['last_login', 'date_joined']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        groups = validated_data.pop('groups', [])
        permissions = validated_data.pop('user_permissions', [])
        user = Utilisateur(**validated_data)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save()
        user.groups.set(groups)
        user.user_permissions.set(permissions)
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        groups = validated_data.pop('groups', None)
        permissions = validated_data.pop('user_permissions', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        if groups is not None:
            instance.groups.set(groups)
        if permissions is not None:
            instance.user_permissions.set(permissions)
        return instance


# =============================================================================
# 5. EmpreinteDigitale
# =============================================================================

class EmpreinteDigitaleSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmpreinteDigitale
        fields = '__all__'


# =============================================================================
# 6. Epoux
# =============================================================================

class EpouxSerializer(serializers.ModelSerializer):
    commune_residence_detail = CommuneNestedSerializer(
        source='commune_residence',
        read_only=True,
    )
    empreinte_digitale_detail = EmpreinteDigitaleNestedSerializer(
        source='empreinte_digitale',
        read_only=True,
    )

    class Meta:
        model = Epoux
        fields = '__all__'


# =============================================================================
# 7. Epouse
# =============================================================================

class EpouseSerializer(serializers.ModelSerializer):
    commune_residence_detail = CommuneNestedSerializer(
        source='commune_residence',
        read_only=True,
    )
    empreinte_digitale_detail = EmpreinteDigitaleNestedSerializer(
        source='empreinte_digitale',
        read_only=True,
    )

    class Meta:
        model = Epouse
        fields = '__all__'


# =============================================================================
# 8. Dossier
# =============================================================================

class DossierSerializer(serializers.ModelSerializer):
    commune_enregistrement_detail = CommuneNestedSerializer(
        source='commune_enregistrement',
        read_only=True,
    )
    epoux_detail = EpouxNestedSerializer(source='epoux', read_only=True)
    epouse_detail = EpouseNestedSerializer(source='epouse', read_only=True)
    utilisateur_detail = UtilisateurNestedSerializer(source='utilisateur', read_only=True)

    class Meta:
        model = Dossier
        fields = '__all__'


# =============================================================================
# 9. Paiement
# =============================================================================

class PaiementSerializer(serializers.ModelSerializer):
    dossier_detail = DossierNestedSerializer(source='dossier', read_only=True)
    agent_recouvreur_detail = UtilisateurNestedSerializer(
        source='agent_recouvreur',
        read_only=True,
    )
    reste_a_payer = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = Paiement
        fields = [
            'id',
            'dossier',
            'dossier_detail',
            'montant_total_du',
            'montant_paye',
            'reste_a_payer',
            'type_paiement',
            'date_paiement',
            'preuve_paiement',
            'agent_recouvreur',
            'agent_recouvreur_detail',
        ]


# =============================================================================
# 10. CaisseCommune
# =============================================================================

class CaisseCommuneSerializer(serializers.ModelSerializer):
    commune_detail = CommuneNestedSerializer(source='commune', read_only=True)

    class Meta:
        model = CaisseCommune
        fields = '__all__'


# =============================================================================
# 11. MouvementCaisse
# =============================================================================

class MouvementCaisseSerializer(serializers.ModelSerializer):
    caisse_detail = CaisseCommuneNestedSerializer(source='caisse', read_only=True)
    dossier_detail = DossierNestedSerializer(source='dossier', read_only=True)
    agent_detail = UtilisateurNestedSerializer(source='agent', read_only=True)

    class Meta:
        model = MouvementCaisse
        fields = '__all__'


# =============================================================================
# 12. Document
# =============================================================================

class DocumentSerializer(serializers.ModelSerializer):
    dossier_detail = DossierNestedSerializer(source='dossier', read_only=True)

    class Meta:
        model = Document
        fields = '__all__'


# =============================================================================
# 13. Temoin
# =============================================================================

class TemoinSerializer(serializers.ModelSerializer):
    dossier_detail = DossierNestedSerializer(source='dossier', read_only=True)
    empreinte_digitale_detail = EmpreinteDigitaleNestedSerializer(
        source='empreinte_digitale',
        read_only=True,
    )

    class Meta:
        model = Temoin
        fields = '__all__'


# =============================================================================
# 14. Mariage
# =============================================================================

class DossierWriteSerializer(serializers.ModelSerializer):
    """Champs dossier acceptés à la soumission du formulaire de mariage."""

    class Meta:
        model = Dossier
        fields = [
            'numero_dossier',
            'commune_enregistrement',
            'date_depot',
            'objet',
            'statut',
        ]


class EpouxWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Epoux
        fields = '__all__'


class EpouseWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Epouse
        fields = '__all__'


class MariageNouveauSerializer(serializers.ModelSerializer):
    """Création atomique : époux, épouse, dossier et acte de mariage."""

    dossier = DossierWriteSerializer()
    epoux = EpouxWriteSerializer()
    epouse = EpouseWriteSerializer()
    temoins = serializers.PrimaryKeyRelatedField(
        queryset=Temoin.objects.all(),
        many=True,
        required=False,
    )

    class Meta:
        model = Mariage
        fields = [
            'numero_acte',
            'date_mariage',
            'lieu_mariage',
            'regime_matrimonial',
            'remarque',
            'dossier',
            'epoux',
            'epouse',
            'temoins',
        ]

    def create(self, validated_data):
        dossier_data = validated_data.pop('dossier')
        epoux_data = validated_data.pop('epoux')
        epouse_data = validated_data.pop('epouse')
        temoins = validated_data.pop('temoins', [])
        utilisateur = self.context['request'].user

        with transaction.atomic():
            epoux = Epoux(**epoux_data)
            epouse = Epouse(**epouse_data)
            dossier = Dossier(
                utilisateur=utilisateur,
                epoux=epoux,
                epouse=epouse,
                **dossier_data,
            )
            mariage = Mariage(
                dossier=dossier,
                epoux=epoux,
                epouse=epouse,
                agent=utilisateur,
                **validated_data,
            )

            for instance in (epoux, epouse, dossier, mariage):
                try:
                    instance.full_clean()
                except DjangoValidationError as exc:
                    raise ValidationError(exc.message_dict or exc.messages) from exc

            epoux.save()
            epouse.save()
            dossier.save()
            mariage.save()

            if temoins:
                mariage.temoins.set(temoins)
                Temoin.objects.filter(pk__in=[t.pk for t in temoins]).update(dossier=dossier)

        return mariage


class MariageSerializer(serializers.ModelSerializer):
    dossier_detail = DossierNestedSerializer(source='dossier', read_only=True)
    agent_detail = UtilisateurNestedSerializer(source='agent', read_only=True)
    epoux_detail = EpouxNestedSerializer(source='epoux', read_only=True)
    epouse_detail = EpouseNestedSerializer(source='epouse', read_only=True)
    temoins_detail = TemoinNestedSerializer(source='temoins', many=True, read_only=True)

    class Meta:
        model = Mariage
        fields = '__all__'


# =============================================================================
# 15. Divorce
# =============================================================================

class DivorceSerializer(serializers.ModelSerializer):
    mariage_detail = MariageNestedSerializer(source='mariage', read_only=True)
    agent_validation_detail = UtilisateurNestedSerializer(
        source='agent_validation',
        read_only=True,
    )

    class Meta:
        model = Divorce
        fields = '__all__'


__all__ = [
    'ProvinceSerializer',
    'VilleSerializer',
    'CommuneSerializer',
    'UtilisateurSerializer',
    'EmpreinteDigitaleSerializer',
    'EpouxSerializer',
    'EpouseSerializer',
    'DossierSerializer',
    'PaiementSerializer',
    'CaisseCommuneSerializer',
    'MouvementCaisseSerializer',
    'DocumentSerializer',
    'TemoinSerializer',
    'MariageNouveauSerializer',
    'MariageSerializer',
    'DivorceSerializer',
]
