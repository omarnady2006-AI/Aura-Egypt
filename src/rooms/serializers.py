from rest_framework import serializers
from .models import Room


class RoomSerializer(serializers.ModelSerializer):
    hotel_name = serializers.CharField(source='hotel.name', read_only=True)

    class Meta:
        model = Room
        fields = ['id', 'hotel', 'hotel_name', 'room_type', 'price_per_night', 'capacity', 'is_available']
        read_only_fields = ['id']
