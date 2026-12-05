from django.urls import path
from . import views
from django.contrib.auth.views import LogoutView

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('student/dashboard/', views.student_dashboard, name='student_dashboard'),
    path('organization/dashboard/', views.organization_dashboard, name='organization_dashboard'),
    path('student/profile/', views.student_profile, name='student_profile'),
    path('organization/profile/', views.organization_profile, name='organization_profile'),
    path('logout/', LogoutView.as_view(next_page='login'), name='logout'),

]