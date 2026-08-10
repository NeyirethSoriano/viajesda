from django.db.models.signals import post_save, pre_delete
from django.dispatch import receiver

from .models import Agencia, AuditLog, Profile, Reserva, Viaje


def capture_changes(instance, created=False):
    if created:
        return {"created": True}
    return {}


@receiver(post_save, sender=Profile)
def profile_changed(sender, instance, created, **kwargs):
    AuditLog.objects.create(
        action="created" if created else "updated",
        model_name="Profile",
        object_pk=str(instance.pk),
        changes=capture_changes(instance, created),
        source="app",
    )


@receiver(post_save, sender=Agencia)
def agencia_changed(sender, instance, created, **kwargs):
    AuditLog.objects.create(
        action="created" if created else "updated",
        model_name="Agencia",
        object_pk=str(instance.pk),
        changes=capture_changes(instance, created),
        source="app",
    )


@receiver(post_save, sender=Viaje)
def viaje_changed(sender, instance, created, **kwargs):
    AuditLog.objects.create(
        action="created" if created else "updated",
        model_name="Viaje",
        object_pk=str(instance.pk),
        changes=capture_changes(instance, created),
        source="app",
    )


@receiver(post_save, sender=Reserva)
def reserva_changed(sender, instance, created, **kwargs):
    AuditLog.objects.create(
        action="created" if created else "updated",
        model_name="Reserva",
        object_pk=str(instance.pk),
        changes=capture_changes(instance, created),
        source="app",
    )


@receiver(pre_delete, sender=Viaje)
def viaje_deleted(sender, instance, **kwargs):
    AuditLog.objects.create(
        action="deleted",
        model_name="Viaje",
        object_pk=str(instance.pk),
        changes={"title": instance.title, "destination": instance.destination},
        source="app",
    )
