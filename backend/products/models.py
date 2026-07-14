from django.conf import settings
from django.db import models


class Product(models.Model):
    """A simple product record, owned by the user who created it.

    The `owner` field is what makes this multi-tenant-friendly: the
    queryset in views.py filters by `owner=request.user`, so each
    authenticated user only ever sees their own data.
    """

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="products",
    )
    name = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name
