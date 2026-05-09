from datetime import date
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
        instance = self.instance

        room = attrs.get('room', instance.room if instance else None)
        check_in = attrs.get('check_in', instance.check_in if instance else None)
        check_out = attrs.get('check_out', instance.check_out if instance else None)

        if not self.partial:
            errors = {}
            if room is None:
                errors['room'] = 'This field is required.'
            if check_in is None:
                errors['check_in'] = 'This field is required.'
            if check_out is None:
                errors['check_out'] = 'This field is required.'
            if errors:
                raise serializers.ValidationError(errors)

        if room is None or check_in is None or check_out is None:
            return attrs

        today = date.today()

        # Fix 4: allow same-day check-in — only reject dates strictly before today
        if check_in < today:
            raise serializers.ValidationError(
                {'check_in': 'Check-in date cannot be in the past.'}
            )

        if check_out <= check_in:
            raise serializers.ValidationError(
                {'check_out': 'Check-out must be after check-in.'}
            )

        # Fix 2: overlap safety — only run after room/check_in/check_out are confirmed non-None
        booking_id = self.instance.pk if self.instance else None
        overlapping = Booking.objects.filter(
            room=room,
            status__in=['pending', 'confirmed'],
            check_in__lt=check_out,
            check_out__gt=check_in,
        )
        if booking_id:
            overlapping = overlapping.exclude(pk=booking_id)
        if overlapping.exists():
            raise serializers.ValidationError(
                {'non_field_errors': 'This room is already booked for the selected dates.'}
            )

        return attrs
