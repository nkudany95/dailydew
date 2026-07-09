from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Only logged-in staff/admin users can use the dashboard API."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
