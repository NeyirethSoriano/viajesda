from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from reservas.models import Agencia, Viaje, Reserva, Profile
from django.utils import timezone
import random


class Command(BaseCommand):
    help = "Popula la base de datos con datos de ejemplo (agencias, viajes, usuarios, reservas)"

    def handle(self, *args, **options):
        User = get_user_model()

        # Crear usuarios de ejemplo
        if not User.objects.filter(username='admin').exists():
            admin = User.objects.create_superuser('admin', email='admin@example.com', password='adminpass')
            Profile.objects.create(user=admin, role=Profile.ROLE_ADMIN)

        if not User.objects.filter(username='agencia1').exists():
            agencia_user = User.objects.create_user('agencia1', email='agencia1@example.com', password='agenciapass')
            Profile.objects.create(user=agencia_user, role=Profile.ROLE_AGENCIA)
        else:
            agencia_user = User.objects.get(username='agencia1')

        # Crear agencia
        agencia_obj, _ = Agencia.objects.get_or_create(user=agencia_user, defaults={'name': 'Viajes Dayana', 'description': 'Agencia experta en vuelos y paquetes premium.'})

        # Crear clientes
        clientes = []
        for i in range(1, 4):
            uname = f'cliente{i}'
            if not User.objects.filter(username=uname).exists():
                u = User.objects.create_user(uname, email=f'{uname}@example.com', password='clientpass')
                Profile.objects.create(user=u, role=Profile.ROLE_CLIENTE)
            else:
                u = User.objects.get(username=uname)
            clientes.append(u)

        # Crear viajes de ejemplo
        sample_trips = [
            {
                'title': 'Escapada a Cancún',
                'destination': 'Cancún, México',
                'description': 'Paquete todo incluido con playas de arena blanca y actividades acuáticas.',
                'start_date': timezone.now().date(),
                'end_date': (timezone.now() + timezone.timedelta(days=7)).date(),
                'price': 899.00,
                'available_spots': 20,
            },
            {
                'title': 'Ruta por Europa',
                'destination': 'París, Roma, Barcelona',
                'description': 'Tour de 10 días por las capitales europeas más icónicas.',
                'start_date': (timezone.now() + timezone.timedelta(days=30)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=40)).date(),
                'price': 2499.00,
                'available_spots': 12,
            },
            {
                'title': 'Aventura en Cusco',
                'destination': 'Cusco, Perú',
                'description': 'Trekking al Camino Inca y visita a Machu Picchu.',
                'start_date': (timezone.now() + timezone.timedelta(days=15)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=20)).date(),
                'price': 1299.00,
                'available_spots': 10,
            },
            {
                'title': 'Fin de semana en Nueva York',
                'destination': 'Nueva York, USA',
                'description': 'Escapada urbana con tours, teatro y gastronomía.',
                'start_date': (timezone.now() + timezone.timedelta(days=10)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=13)).date(),
                'price': 599.00,
                'available_spots': 30,
            },
            {
                'title': 'Tokio y cultura japonesa',
                'destination': 'Tokio, Japón',
                'description': 'Experiencia de 7 días entre tradición y tecnología.',
                'start_date': (timezone.now() + timezone.timedelta(days=60)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=67)).date(),
                'price': 1899.00,
                'available_spots': 16,
            },
            {
                'title': 'Paraíso en Maldivas',
                'destination': 'Atolón, Maldivas',
                'description': 'Bungalows sobre el agua y playas privadas.',
                'start_date': (timezone.now() + timezone.timedelta(days=20)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=27)).date(),
                'price': 3299.00,
                'available_spots': 8,
            },
            {
                'title': 'Safari en Kenia',
                'destination': 'Masai Mara, Kenia',
                'description': 'Safaris guiados para ver la gran migración y vida salvaje.',
                'start_date': (timezone.now() + timezone.timedelta(days=45)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=52)).date(),
                'price': 2199.00,
                'available_spots': 12,
            },
            {
                'title': 'Aventura tropical en Costa Rica',
                'destination': 'Costa Rica',
                'description': 'Bosques lluviosos, canopy y playas en un solo paquete.',
                'start_date': (timezone.now() + timezone.timedelta(days=12)).date(),
                'end_date': (timezone.now() + timezone.timedelta(days=19)).date(),
                'price': 1099.00,
                'available_spots': 18,
            },
        ]

        created_viajes = []
        for t in sample_trips:
            viaje, created = Viaje.objects.get_or_create(
                agencia=agencia_obj,
                title=t['title'],
                defaults={
                    'destination': t['destination'],
                    'description': t['description'],
                    'start_date': t['start_date'],
                    'end_date': t['end_date'],
                    'price': t['price'],
                    'available_spots': t['available_spots'],
                },
            )
            created_viajes.append(viaje)

        # Crear algunas reservas de ejemplo
        for cliente in clientes:
            viaje = random.choice(created_viajes)
            if viaje.available_spots <= 0:
                continue
            # solo generar una reserva por cliente si no existe
            if not Reserva.objects.filter(viaje=viaje, cliente=cliente).exists():
                Reserva.objects.create(viaje=viaje, cliente=cliente, seats=2)

        self.stdout.write(self.style.SUCCESS('Datos de ejemplo creados/actualizados correctamente.'))
