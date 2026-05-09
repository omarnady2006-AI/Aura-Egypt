from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from hotels.models import Hotel


class Review(models.Model):
    """A user review for a hotel."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'hotel')  # one review per hotel per user
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} → {self.hotel.name} ({self.rating}★)"
