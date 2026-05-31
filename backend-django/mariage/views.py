from rest_framework import generics, permissions, status
from rest_framework.response import Response

from .models import Dossier, Mariage
from .permissions import (
    CanCreateMariage,
    CanListDossiers,
    CanViewMariage,
    ScopedQuerysetMixin,
)
from .serializers import DossierSerializer, MariageNouveauSerializer, MariageSerializer


class DossierListView(ScopedQuerysetMixin, generics.ListAPIView):
    """GET /api/dossiers/ — liste filtrée selon le profil et le périmètre."""

    serializer_class = DossierSerializer
    permission_classes = [permissions.IsAuthenticated, CanListDossiers]
    scope_model = 'dossier'

    def get_queryset(self):
        return (
            super()
            .get_queryset()
            .select_related(
                'commune_enregistrement',
                'commune_enregistrement__ville',
                'commune_enregistrement__ville__province',
                'epoux',
                'epouse',
                'utilisateur',
            )
            .order_by('-date_creation')
        )


class MariageNouveauCreateView(generics.CreateAPIView):
    """POST /api/mariages/nouveau/ — soumission du formulaire de mariage."""

    serializer_class = MariageNouveauSerializer
    permission_classes = [permissions.IsAuthenticated, CanCreateMariage]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        mariage = serializer.save()
        return Response(
            MariageSerializer(mariage, context=self.get_serializer_context()).data,
            status=status.HTTP_201_CREATED,
        )


class MariageDetailView(ScopedQuerysetMixin, generics.RetrieveAPIView):
    """GET /api/mariages/<id>/ — détail d'un acte selon profil et périmètre."""

    serializer_class = MariageSerializer
    permission_classes = [permissions.IsAuthenticated, CanViewMariage]
    scope_model = 'mariage'

    def get_queryset(self):
        return (
            super()
            .get_queryset()
            .select_related(
                'dossier',
                'dossier__commune_enregistrement',
                'dossier__commune_enregistrement__ville',
                'dossier__commune_enregistrement__ville__province',
                'agent',
                'epoux',
                'epoux__commune_residence',
                'epouse',
                'epouse__commune_residence',
            )
            .prefetch_related('temoins')
        )
