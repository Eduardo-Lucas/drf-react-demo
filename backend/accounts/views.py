from rest_framework import generics, permissions

from .serializers import RegisterSerializer


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/  -> creates a user.

    Left open (AllowAny) on purpose, this is how new accounts get created.
    Token issuing itself is handled by SimpleJWT's own views
    (see config/urls.py: /api/auth/login/ and /api/auth/refresh/).
    """
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
