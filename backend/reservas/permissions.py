from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, "profile") and request.user.profile.is_admin)


class IsAgencia(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, "profile") and request.user.profile.is_agencia)


class IsCliente(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, "profile") and request.user.profile.is_cliente)


class IsAgencyOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return IsAdmin().has_permission(request, view) or IsAgencia().has_permission(request, view)


class IsOwnerOrAgencyOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        # Allow CREATE for any authenticated user (they're creating a reservation for themselves)
        if request.method == 'POST':
            return bool(request.user and request.user.is_authenticated)
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if IsAdmin().has_permission(request, view):
            return True
        if hasattr(request.user, "profile") and request.user.profile.is_agencia:
            return getattr(obj, "viaje", None) and getattr(obj.viaje, "agencia", None) and obj.viaje.agencia.user == request.user
        return getattr(obj, "cliente", None) == request.user
