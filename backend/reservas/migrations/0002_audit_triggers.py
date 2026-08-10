from django.db import migrations


TRIGGER_SQL = """
CREATE TRIGGER after_reserva_insert
AFTER INSERT ON reservas_reserva
FOR EACH ROW
BEGIN
    INSERT INTO reservas_auditlog (action, model_name, object_pk, changes, changed_by_id, timestamp, source)
    VALUES ('created', 'Reserva', NEW.id, JSON_OBJECT('seats', NEW.seats, 'status', NEW.status, 'total_cost', NEW.total_cost), NEW.cliente_id, CURRENT_TIMESTAMP, 'trigger');
END;

CREATE TRIGGER after_reserva_update
AFTER UPDATE ON reservas_reserva
FOR EACH ROW
BEGIN
    INSERT INTO reservas_auditlog (action, model_name, object_pk, changes, changed_by_id, timestamp, source)
    VALUES ('updated', 'Reserva', NEW.id, JSON_OBJECT('seats', NEW.seats, 'status', NEW.status, 'total_cost', NEW.total_cost), NEW.cliente_id, CURRENT_TIMESTAMP, 'trigger');
END;

CREATE TRIGGER after_viaje_update
AFTER UPDATE ON reservas_viaje
FOR EACH ROW
BEGIN
    INSERT INTO reservas_auditlog (action, model_name, object_pk, changes, changed_by_id, timestamp, source)
    VALUES ('updated', 'Viaje', NEW.id, JSON_OBJECT('title', NEW.title, 'destination', NEW.destination, 'status', NEW.status), NULL, CURRENT_TIMESTAMP, 'trigger');
END;

CREATE TRIGGER after_viaje_delete
AFTER DELETE ON reservas_viaje
FOR EACH ROW
BEGIN
    INSERT INTO reservas_auditlog (action, model_name, object_pk, changes, changed_by_id, timestamp, source)
    VALUES ('deleted', 'Viaje', OLD.id, JSON_OBJECT('title', OLD.title, 'destination', OLD.destination), NULL, CURRENT_TIMESTAMP, 'trigger');
END;
"""

DROP_TRIGGERS_SQL = """
DROP TRIGGER IF EXISTS after_reserva_insert;
DROP TRIGGER IF EXISTS after_reserva_update;
DROP TRIGGER IF EXISTS after_viaje_update;
DROP TRIGGER IF EXISTS after_viaje_delete;
"""


class Migration(migrations.Migration):

    dependencies = [
        ("reservas", "0001_initial"),
    ]

    operations = [
        migrations.RunSQL(
            sql=TRIGGER_SQL,
            reverse_sql=DROP_TRIGGERS_SQL,
        ),
    ]
