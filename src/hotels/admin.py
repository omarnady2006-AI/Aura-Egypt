from django.contrib import admin
from .models import Hotel


@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'stars', 'created_at']
    list_filter = ['city', 'stars']
    search_fields = ['name', 'city']
