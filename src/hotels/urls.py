from django.urls import path
from . import views

urlpatterns = [
    path('', views.HotelListCreateView.as_view(), name='hotel-list'),
    path('<int:pk>/', views.HotelDetailView.as_view(), name='hotel-detail'),
]
