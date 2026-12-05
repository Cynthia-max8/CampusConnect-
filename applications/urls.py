from django.urls import path
from . import views

urlpatterns = [
    path(
        'apply/<int:opportunity_id>/',
        views.apply_opportunity,
        name='apply_opportunity'
    ),
    path('organization/', views.organization_applications, name='organization_applications'),
    path('update-status/<int:application_id>/', views.update_application_status, name='update_application_status'),
    path('my-applications/', views.my_applications, name='my_applications'),
    path('notifications/', views.student_notifications, name='student_notifications'),
    path(
    'notifications/read/<int:notification_id>/',
    views.mark_notification_read,
    name='mark_notification_read'
),
]