from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework.authtoken.models import Token

from .models import Agencia, AuditLog, Profile, Reserva, Viaje


class ProfileSerializer(serializers.ModelSerializer):
    role = serializers.CharField(read_only=True)

    class Meta:
        model = Profile
        fields = ["role", "phone", "company"]


class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "profile"]


class UserProfileSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer()

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "profile"]
        extra_kwargs = {
            "username": {"read_only": True},
        }

    def update(self, instance, validated_data):
        profile_data = validated_data.pop("profile", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if profile_data:
            profile = instance.profile
            for attr, value in profile_data.items():
                setattr(profile, attr, value)
            profile.save()

        return instance


class RegisterSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=Profile.ROLE_CHOICES, default=Profile.ROLE_CLIENTE)
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "first_name", "last_name", "role"]

    def create(self, validated_data):
        role = validated_data.pop("role", Profile.ROLE_CLIENTE)
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        profile = Profile.objects.create(user=user, role=role)
        if role == Profile.ROLE_AGENCIA:
            Agencia.objects.create(user=user, name=user.username)
        Token.objects.create(user=user)
        return user


class AuthTokenSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_new_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError("Password must be at least 8 characters.")
        return value


class AgenciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agencia
        fields = ["id", "name", "description"]


class ViajeSerializer(serializers.ModelSerializer):
    agencia = AgenciaSerializer(read_only=True)
    agencia_id = serializers.PrimaryKeyRelatedField(
        queryset=Agencia.objects.all(), write_only=True, source="agencia"
    )

    class Meta:
        model = Viaje
        fields = [
            "id",
            "title",
            "destination",
            "description",
            "start_date",
            "end_date",
            "price",
            "available_spots",
            "status",
            "agencia",
            "agencia_id",
        ]


class ReservaSerializer(serializers.ModelSerializer):
    cliente = UserSerializer(read_only=True)
    cliente_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), write_only=True, source="cliente"
    )
    viaje = ViajeSerializer(read_only=True)
    viaje_id = serializers.PrimaryKeyRelatedField(
        queryset=Viaje.objects.filter(status=Viaje.STATUS_OPEN),
        write_only=True,
        source="viaje",
    )

    class Meta:
        model = Reserva
        fields = [
            "id",
            "viaje",
            "viaje_id",
            "cliente",
            "cliente_id",
            "seats",
            "total_cost",
            "status",
            "created_at",
            "modified_at",
        ]
        read_only_fields = ["total_cost", "created_at", "modified_at", "viaje", "cliente"]

    def validate_seats(self, value):
        if value < 1:
            raise serializers.ValidationError("Seats must be at least 1.")
        return value

    def validate(self, attrs):
        viaje = attrs.get("viaje") or getattr(self.instance, "viaje", None)
        seats = attrs.get("seats", getattr(self.instance, "seats", None))
        if not viaje:
            raise serializers.ValidationError({"viaje": "A valid viaje is required."})
        if viaje.status != Viaje.STATUS_OPEN:
            raise serializers.ValidationError({"viaje": "Cannot reserve or update a closed viaje."})
        if seats is not None and seats > viaje.available_spots:
            raise serializers.ValidationError({"seats": "Cannot reserve more seats than are available."})
        return attrs

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data["cliente"] = user
        reserva = Reserva(**validated_data)
        reserva.save()
        return reserva

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class AuditLogSerializer(serializers.ModelSerializer):
    changed_by = UserSerializer(read_only=True)

    class Meta:
        model = AuditLog
        fields = ["id", "action", "model_name", "object_pk", "changes", "changed_by", "timestamp", "source"]
