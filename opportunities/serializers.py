from rest_framework import serializers
from .models import Opportunity


class OpportunitySerializer(serializers.ModelSerializer):

    class Meta:
        model = Opportunity
        fields = [
            'id',
            'organization',
            'title',
            'category',
            'description',
            'location',
            'deadline',
            'created_at',
            'is_active',
        ]
        read_only_fields = ['id', 'organization', 'created_at']