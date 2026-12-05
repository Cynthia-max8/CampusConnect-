from django.db import models
from django.conf import settings


class Opportunity(models.Model):

    CATEGORY_CHOICES = [
        ('INTERNSHIP', 'Internship'),
        ('ATTACHMENT', 'Attachment'),
        ('SCHOLARSHIP', 'Scholarship'),
        ('VOLUNTEERING', 'Volunteering'),
        ('JOB', 'Entry-Level Job'),
    ]

    organization = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='opportunities'
    )

    title = models.CharField(max_length=200)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES
    )

    description = models.TextField()

    location = models.CharField(max_length=150)

    deadline = models.DateField()

    created_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title