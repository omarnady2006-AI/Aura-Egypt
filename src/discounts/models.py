from django.db import models
from django.utils import timezone
from django.core.validators import MaxValueValidator, MinValueValidator


class Discount(models.Model):
    """A promotional discount code."""

    code = models.CharField(max_length=30, unique=True)
    percentage = models.PositiveSmallIntegerField(
        help_text="Discount percentage (1-100)",
        validators=[MinValueValidator(1), MaxValueValidator(100)],
    )
    valid_from = models.DateField()
    valid_to = models.DateField()
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.code} ({self.percentage}%)"

    @property
    def is_valid(self):
        """Check if the discount is currently usable."""
        today = timezone.now().date()
        return self.is_active and self.valid_from <= today <= self.valid_to
