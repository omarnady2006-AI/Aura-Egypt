from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """Allow read access to any authenticated user; write access to admins only."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True          # public read access
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )
