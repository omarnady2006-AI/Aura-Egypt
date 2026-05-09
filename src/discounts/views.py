from rest_framework import generics, permissions
from .models import Discount
from .serializers import DiscountSerializer


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class DiscountListCreateView(generics.ListCreateAPIView):
    """List all discounts (authenticated) or create one (admin only)."""
    queryset = Discount.objects.all()
    serializer_class = DiscountSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]


class DiscountDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve (authenticated), update, or delete a discount (admin only)."""
    queryset = Discount.objects.all()
    serializer_class = DiscountSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]
