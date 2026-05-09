from rest_framework import serializers
from rest_framework.validators import UniqueTogetherValidator
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user', 'hotel', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']
        validators = [
            UniqueTogetherValidator(
                queryset=Review.objects.all(),
                fields=['user', 'hotel'],
                message='You have already reviewed this hotel.',
            )
        ]

    def validate(self, attrs):
        attrs['user'] = self.context['request'].user
        return super().validate(attrs)
