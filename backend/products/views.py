from rest_framework import viewsets, permissions

from .models import Product
from .serializers import ProductSerializer


class ProductViewSet(viewsets.ModelViewSet):
    """
    Full CRUD for products, scoped to the logged-in user.

    GET    /api/products/       -> list
    POST   /api/products/       -> create
    GET    /api/products/{id}/  -> retrieve
    PATCH  /api/products/{id}/  -> partial update
    PUT    /api/products/{id}/  -> update
    DELETE /api/products/{id}/  -> delete
    """

    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Only ever return the requesting user's own products.
        return Product.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
