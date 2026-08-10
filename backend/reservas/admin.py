from django.contrib import admin
from .models import Agencia, AuditLog, Profile, Reserva, Viaje


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "role", "phone", "company", "created_at"]
    list_filter = ["role"]
    search_fields = ["user__username", "user__email", "company"]


@admin.register(Agencia)
class AgenciaAdmin(admin.ModelAdmin):
    list_display = ["name", "user", "created_at"]
    search_fields = ["name", "user__username"]


@admin.register(Viaje)
class ViajeAdmin(admin.ModelAdmin):
    list_display = ["title", "destination", "agencia", "start_date", "end_date", "status", "available_spots"]
    list_filter = ["status", "start_date", "end_date"]
    search_fields = ["title", "destination", "agencia__name"]


@admin.register(Reserva)
class ReservaAdmin(admin.ModelAdmin):
    list_display = ["id", "viaje", "cliente", "seats", "status", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["viaje__title", "cliente__username"]


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ["action", "model_name", "object_pk", "changed_by", "timestamp", "source"]
    search_fields = ["model_name", "object_pk", "changes", "source"]
    readonly_fields = ["action", "model_name", "object_pk", "changes", "changed_by", "timestamp", "source"]
    ordering = ["-timestamp"]
