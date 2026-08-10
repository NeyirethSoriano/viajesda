import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','reservasdayana.settings')
import django
django.setup()
from django.db import connection
with connection.cursor() as cur:
    triggers = ['after_reserva_insert','after_reserva_update','after_viaje_update','after_viaje_delete']
    for t in triggers:
        try:
            cur.execute(f"DROP TRIGGER IF EXISTS {t};")
            print('dropped', t)
        except Exception as e:
            print('error dropping', t, e)
print('done')
