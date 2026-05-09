from rest_framework import serializers
from .models import Discount


class DiscountSerializer(serializers.ModelSerializer):
    is_valid = serializers.BooleanField(read_only=True)

    class Meta:
        model = Discount
        fields = ['id', 'code', 'percentage', 'valid_from', 'valid_to', 'is_active', 'is_valid']
        read_only_fields = ['id', 'is_valid']
