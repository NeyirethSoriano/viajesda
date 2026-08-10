from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.urls import path
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from rest_framework import mixins, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter
from rest_framework.views import APIView

from reservasdayana import settings
from .models import AuditLog, Reserva, Viaje
from .permissions import IsAdmin, IsAgencyOrAdmin, IsOwnerOrAgencyOrAdmin, IsCliente
from .serializers import (
    AuditLogSerializer,
    AuthTokenSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RegisterSerializer,
    ReservaSerializer,
    UserProfileSerializer,
    UserSerializer,
    ViajeSerializer,
)

User = get_user_model()


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = Token.objects.get(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AuthTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            username=serializer.validated_data["username"],
            password=serializer.validated_data["password"],
        )
        if not user:
            return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data})


class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        users = User.objects.filter(email__iexact=email)
        frontend_url = settings.FRONTEND_URL
        for user in users:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_url = f"{frontend_url}/reset-password?uid={uid}&token={token}"
            subject = 'Password reset for Viajes Dayana'
            message = f'Use the following link to reset your password:\n\n{reset_url}\n\nIf you did not request this, ignore this email.'
            send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=True)
        return Response({'detail': 'If that email exists, password reset instructions have been sent.'})


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uid = serializer.validated_data['uid']
        token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']
        try:
            uid_decoded = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=uid_decoded)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({'detail': 'Invalid reset link.'}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({'detail': 'Invalid or expired reset token.'}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({'detail': 'Password has been reset successfully.'})


class ViajeViewSet(viewsets.ModelViewSet):
    queryset = Viaje.objects.select_related("agencia").all()
    serializer_class = ViajeSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsAgencyOrAdmin()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        if hasattr(self.request.user, "agencia"):
            serializer.save(agencia=self.request.user.agencia)
        else:
            serializer.save()

    def get_queryset(self):
        queryset = super().get_queryset()
        if hasattr(self.request.user, "profile") and self.request.user.profile.is_agencia:
            return queryset.filter(agencia__user=self.request.user)
        return queryset


class ReservaViewSet(viewsets.ModelViewSet):
    queryset = Reserva.objects.select_related("viaje", "cliente").all()
    serializer_class = ReservaSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAgencyOrAdmin]

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, "profile") and user.profile.is_agencia:
            return self.queryset.filter(viaje__agencia__user=user)
        if hasattr(user, "profile") and user.profile.is_cliente:
            return self.queryset.filter(cliente=user)
        return self.queryset

    def perform_create(self, serializer):
        serializer.save(cliente=self.request.user)


class AuditLogViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdmin]


router = DefaultRouter()
router.register(r"viajes", ViajeViewSet, basename="viaje")
router.register(r"reservas", ReservaViewSet, basename="reserva")
router.register(r"audit-logs", AuditLogViewSet, basename="auditlog")


urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("password-reset/", PasswordResetRequestView.as_view(), name="password_reset"),
    path("password-reset-confirm/", PasswordResetConfirmView.as_view(), name="password_reset_confirm"),
    path("profile/", UserProfileView.as_view(), name="profile"),
]

urlpatterns += router.urls
