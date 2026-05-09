from rest_framework import generics, permissions
from .models import Hotel
from .serializers import HotelSerializer
from core.permissions import IsAdminOrReadOnly


class HotelListCreateView(generics.ListCreateAPIView):
    serializer_class = HotelSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Hotel.objects.all()

        # Fix 8: treat empty string as None — only filter when an actual value is present
        min_price = self.request.query_params.get('min_price') or None
        max_price = self.request.query_params.get('max_price') or None

        if min_price is not None:
            try:
                queryset = queryset.filter(rooms__price_per_night__gte=float(min_price))
            except ValueError:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({'min_price': 'Must be a valid number.'})

        if max_price is not None:
            try:
                queryset = queryset.filter(rooms__price_per_night__lte=float(max_price))
            except ValueError:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({'max_price': 'Must be a valid number.'})

        city = self.request.query_params.get('city')
        if city:
            queryset = queryset.filter(city__iexact=city)

        return queryset.distinct()


class HotelDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Hotel.objects.all()
    serializer_class = HotelSerializer
    permission_classes = [IsAdminOrReadOnly]
