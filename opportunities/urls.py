from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.create_opportunity, name='create_opportunity'),
    path('list/', views.opportunity_list, name='opportunity_list'),
    path(
        'detail/<int:opportunity_id>/',
        views.opportunity_detail,
        name='opportunity_detail'
    ),
    path('my-opportunities/', views.my_opportunities, name='my_opportunities'),
    path(
    'edit/<int:opportunity_id>/',
    views.edit_opportunity,
    name='edit_opportunity'
),
path(
    'deactivate/<int:opportunity_id>/',
    views.deactivate_opportunity,
    name='deactivate_opportunity'
),
path(
    'reactivate/<int:opportunity_id>/',
    views.reactivate_opportunity,
    name='reactivate_opportunity'
),
]