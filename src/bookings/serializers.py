from datetime import date
from django.utils import timezone
from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    discount_code = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'room', 'check_in', 'check_out',
            'total_price', 'status', 'created_at', 'discount_code',
        ]
        read_only_fields = ['id', 'total_price', 'status', 'created_at']

    def validate(self, attrs):
        instance = getattr(self, 'instance', None)

        room = attrs.get('room') if 'room' in attrs else getattr(instance, 'room', None)
        check_in = attrs.get('check_in') if 'check_in' in attrs else getattr(instance, 'check_in', None)
        check_out = attrs.get('check_out') if 'check_out' in attrs else getattr(instance, 'check_out', None)

        if not self.partial:
            if room is None:
                raise serializers.ValidationError({"room": "This field is required."})
            if check_in is None:
                raise serializers.ValidationError({"check_in": "This field is required."})
            if check_out is None:
                raise serializers.ValidationError({"check_out": "This field is required."})

        if check_in and check_out:
            if check_in >= check_out:
                raise serializers.ValidationError("check_in must be before check_out")

        if check_in:
            today = timezone.now().date()
            if check_in < today:
                raise serializers.ValidationError("check_in cannot be in the past")

        if room and check_in and check_out:
            overlap_qs = Booking.objects.filter(
                room=room,
                check_in__lt=check_out,
                check_out__gt=check_in
            )
            if instance:
                overlap_qs = overlap_qs.exclude(pk=instance.pk)

            if overlap_qs.exists():
                raise serializers.ValidationError("Room is already booked for these dates")

        return attrs
