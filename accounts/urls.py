from django.urls import path
from . import views
from django.contrib.auth.views import LogoutView
from .views import current_user

urlpatterns = [
    path('api/register/', views.register_api, name='register_api'),
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('student/dashboard/', views.student_dashboard, name='student_dashboard'),
    path('organization/dashboard/', views.organization_dashboard, name='organization_dashboard'),
    path('student/profile/', views.student_profile, name='student_profile'),
    path('organization/profile/', views.organization_profile, name='organization_profile'),
    path('logout/', LogoutView.as_view(next_page='login'), name='logout'),
    path('api/me/', current_user, name='current_user'),
    path(
    'api/student-profile/',
    views.student_profile_api,
    name='student_profile_api'
    ),

    path(
    'api/organization-profile/',
    views.organization_profile_api,
    name='organization_profile_api'
    ),
    
]