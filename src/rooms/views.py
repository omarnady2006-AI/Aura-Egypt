from rest_framework import generics
from .models import Room
from .serializers import RoomSerializer
from core.permissions import IsAdminOrReadOnly


class RoomListCreateView(generics.ListCreateAPIView):
    serializer_class = RoomSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = Room.objects.all()
        hotel_id = self.request.query_params.get('hotel')
        if hotel_id:
            try:
                qs = qs.filter(hotel_id=int(hotel_id))
            except (ValueError, TypeError):
                pass
        return qs


class RoomDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsAdminOrReadOnly]
