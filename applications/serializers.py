
from rest_framework import serializers
from .models import Application, Notification
from accounts.models import StudentProfile


class StudentProfileSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = [
            'course',
            'institution',
            'year_of_study',
            'phone_number',
            'bio',
            'skills',
        ]


class ApplicationSerializer(serializers.ModelSerializer):
    opportunity_title = serializers.CharField(
        source='opportunity.title',
        read_only=True
    )

    student_username = serializers.CharField(
        source='student.username',
        read_only=True
    )

    student_profile = StudentProfileSummarySerializer(
        source='student.student_profile',
        read_only=True
    )

    class Meta:
        model = Application
        fields = [
            'id',
            'student',
            'student_username',
            'student_profile',
            'opportunity',
            'opportunity_title',
            'cover_letter',
            'status',
            'applied_at',
        ]

        read_only_fields = [
            'id',
            'student',
            'student_username',
            'student_profile',
            'status',
            'applied_at',
            'opportunity_title',
        ]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id',
            'student',
            'message',
            'is_read',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'student',
            'message',
            'created_at',
        ]
