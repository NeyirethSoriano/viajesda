from django.conf import settings
from django.db import models, transaction
from django.utils import timezone


class Profile(models.Model):
    ROLE_ADMIN = "admin"
    ROLE_AGENCIA = "agencia"
    ROLE_CLIENTE = "cliente"
    ROLE_CHOICES = [
        (ROLE_ADMIN, "Administrator"),
        (ROLE_AGENCIA, "Travel Agency"),
        (ROLE_CLIENTE, "Client"),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_CLIENTE)
    phone = models.CharField(max_length=32, blank=True)
    company = models.CharField(max_length=128, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"

    @property
    def is_admin(self):
        return self.role == self.ROLE_ADMIN

    @property
    def is_agencia(self):
        return self.role == self.ROLE_AGENCIA

    @property
    def is_cliente(self):
        return self.role == self.ROLE_CLIENTE


class Agencia(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="agencia")
    name = models.CharField(max_length=128)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Viaje(models.Model):
    STATUS_OPEN = "open"
    STATUS_CLOSED = "closed"
    STATUS_CHOICES = [
        (STATUS_OPEN, "Open"),
        (STATUS_CLOSED, "Closed"),
    ]

    agencia = models.ForeignKey(Agencia, on_delete=models.CASCADE, related_name="viajes")
    title = models.CharField(max_length=200)
    destination = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    available_spots = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.destination}"


class Reserva(models.Model):
    STATUS_PENDING = "pending"
    STATUS_CONFIRMED = "confirmed"
    STATUS_CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    viaje = models.ForeignKey(Viaje, on_delete=models.PROTECT, related_name="reservas")
    cliente = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="reservas")
    seats = models.PositiveIntegerField(default=1)
    total_cost = models.DecimalField(max_digits=12, decimal_places=2, editable=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    modified_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def update_available_spots(self, delta):
        self.viaje.available_spots = models.F('available_spots') + delta
        self.viaje.save(update_fields=['available_spots'])
        self.viaje.refresh_from_db(fields=['available_spots'])

    def save(self, *args, **kwargs):
        self.total_cost = self.viaje.price * self.seats
        is_new = self._state.adding
        if not is_new:
            old_instance = Reserva.objects.select_related('viaje').get(pk=self.pk)
            seat_delta = self.seats - old_instance.seats
            status_delta = 0
            if old_instance.status == self.STATUS_CANCELLED and self.status != self.STATUS_CANCELLED:
                status_delta = -self.seats
            elif self.status == self.STATUS_CANCELLED and old_instance.status != self.STATUS_CANCELLED:
                status_delta = old_instance.seats
            with transaction.atomic():
                if seat_delta != 0 and old_instance.status != self.STATUS_CANCELLED and self.status != self.STATUS_CANCELLED:
                    self.viaje.available_spots = models.F('available_spots') - seat_delta
                    self.viaje.save(update_fields=['available_spots'])
                    self.viaje.refresh_from_db(fields=['available_spots'])
                elif status_delta != 0:
                    self.viaje.available_spots = models.F('available_spots') + status_delta
                    self.viaje.save(update_fields=['available_spots'])
                    self.viaje.refresh_from_db(fields=['available_spots'])
                super().save(*args, **kwargs)
        else:
            with transaction.atomic():
                self.viaje.available_spots = models.F('available_spots') - self.seats
                self.viaje.save(update_fields=['available_spots'])
                self.viaje.refresh_from_db(fields=['available_spots'])
                super().save(*args, **kwargs)

    def __str__(self):
        return f"Reserva {self.id} - {self.cliente.username} -> {self.viaje.title}"


class AuditLog(models.Model):
    action = models.CharField(max_length=20)
    model_name = models.CharField(max_length=64)
    object_pk = models.CharField(max_length=255)
    changes = models.JSONField(blank=True, null=True)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="audit_entries",
    )
    timestamp = models.DateTimeField(default=timezone.now)
    source = models.CharField(max_length=20, default="app")

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        return f"{self.action} {self.model_name} {self.object_pk}"
