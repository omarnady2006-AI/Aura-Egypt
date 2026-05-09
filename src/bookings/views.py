from decimal import Decimal
from rest_framework import generics, permissions
from .models import Booking
from .serializers import BookingSerializer
from discounts.models import Discount


class BookingListCreateView(generics.ListCreateAPIView):
    """List the current user's bookings or create a new booking."""
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Booking.objects.all()
        return Booking.objects.filter(user=user)

    def perform_create(self, serializer):
        room = serializer.validated_data['room']
        check_in = serializer.validated_data['check_in']
        check_out = serializer.validated_data['check_out']
        nights = (check_out - check_in).days
        total = Decimal(nights) * room.price_per_night

        discount_code = serializer.validated_data.pop('discount_code', None)
        if discount_code:
            try:
                discount = Discount.objects.get(code=discount_code)
                if discount.is_valid:
                    total = total * (1 - Decimal(discount.percentage) / 100)
            except Discount.DoesNotExist:
                pass

        serializer.save(user=self.request.user, total_price=total)


class BookingDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or cancel a booking."""
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Booking.objects.all()
        return Booking.objects.filter(user=user)

    def patch(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    def perform_update(self, serializer):
        instance = serializer.instance
        room = serializer.validated_data.get('room', instance.room)
        check_in = serializer.validated_data.get('check_in', instance.check_in)
        check_out = serializer.validated_data.get('check_out', instance.check_out)

        nights = (check_out - check_in).days
        total = nights * room.price_per_night

        serializer.save(total_price=total)
