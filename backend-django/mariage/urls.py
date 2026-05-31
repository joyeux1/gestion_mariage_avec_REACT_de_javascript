from django.urls import path

from .views import DossierListView, MariageDetailView, MariageNouveauCreateView

urlpatterns = [
    path('dossiers/', DossierListView.as_view(), name='dossier-list'),
    path('mariages/nouveau/', MariageNouveauCreateView.as_view(), name='mariage-nouveau'),
    path('mariages/<int:pk>/', MariageDetailView.as_view(), name='mariage-detail'),
]
