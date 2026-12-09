from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages


from .forms import OpportunityForm
from .models import Opportunity
from django.db import models
from django.core.paginator import Paginator
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .serializers import OpportunitySerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination


@login_required
def create_opportunity(request):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Only organizations can post opportunities.')
        return redirect('student_dashboard')

    if request.method == 'POST':
        form = OpportunityForm(request.POST)

        if form.is_valid():
            opportunity = form.save(commit=False)
            opportunity.organization = request.user
            opportunity.save()

            messages.success(request, 'Opportunity posted successfully!')
            return redirect('organization_dashboard')

    else:
        form = OpportunityForm()

    return render(
        request,
        'opportunities/create_opportunity.html',
        {'form': form}
    )

@login_required
def opportunity_list(request):
    opportunities = Opportunity.objects.filter(
        is_active=True
    ).order_by('-created_at')

    # Search by title or description
    search_query = request.GET.get('search', '')
    if search_query:
        opportunities = opportunities.filter(
            models.Q(title__icontains=search_query) |
            models.Q(description__icontains=search_query)
        )

    # Filter by category
    category = request.GET.get('category', '')
    if category:
        opportunities = opportunities.filter(category=category)

    # Filter by location
    location = request.GET.get('location', '')
    if location:
        opportunities = opportunities.filter(
            location__icontains=location
        )
    paginator = Paginator(opportunities, 6)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    context = {
        'opportunities': page_obj,
        'search_query': search_query,
        'selected_category': category,
        'selected_location': location,
        'page_obj': page_obj,
    }

    return render(
        request,
        'opportunities/opportunity_list.html',
        context
    )
@login_required
def opportunity_detail(request, opportunity_id):
    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        is_active=True
    )

    return render(
        request,
        'opportunities/opportunity_detail.html',
        {'opportunity': opportunity}
    )

@login_required
def my_opportunities(request):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Only organizations can view their opportunities.')
        return redirect('student_dashboard')

    opportunities = Opportunity.objects.filter(
        organization=request.user
    ).order_by('-created_at')

    return render(
        request,
        'opportunities/my_opportunities.html',
        {'opportunities': opportunities}
    )

@login_required
def edit_opportunity(request, opportunity_id):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Access denied.')
        return redirect('student_dashboard')

    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        organization=request.user
    )

    if request.method == 'POST':
        form = OpportunityForm(request.POST, instance=opportunity)

        if form.is_valid():
            form.save()
            messages.success(request, 'Opportunity updated successfully!')
            return redirect('my_opportunities')

    else:
        form = OpportunityForm(instance=opportunity)

    return render(
        request,
        'opportunities/edit_opportunity.html',
        {
            'form': form,
            'opportunity': opportunity
        }
    )

@login_required
def deactivate_opportunity(request, opportunity_id):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Access denied.')
        return redirect('student_dashboard')

    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        organization=request.user
    )

    if request.method == 'POST':
        opportunity.is_active = False
        opportunity.save()

        messages.success(
            request,
            'Opportunity deactivated successfully!'
        )

    return redirect('my_opportunities')

@login_required
def reactivate_opportunity(request, opportunity_id):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Access denied.')
        return redirect('student_dashboard')

    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        organization=request.user
    )

    if request.method == 'POST':
        opportunity.is_active = True
        opportunity.save()

        messages.success(
            request,
            'Opportunity reactivated successfully!'
        )

    return redirect('my_opportunities')
class OpportunityPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 20

@api_view(['GET'])
def opportunity_api_detail(request, opportunity_id):
    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        is_active=True
    )

    serializer = OpportunitySerializer(opportunity)

    return Response(serializer.data)
class OpportunityPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 20



@api_view(['GET'])
def opportunity_api_list(request):
    opportunities = Opportunity.objects.filter(
        is_active=True
    ).order_by('-created_at')

    # Filter by category
    category = request.query_params.get('category')
    if category:
        opportunities = opportunities.filter(
            category__iexact=category
        )

    # Search by title or description
    search = request.query_params.get('search')
    if search:
        opportunities = opportunities.filter(
            models.Q(title__icontains=search) |
            models.Q(description__icontains=search)
        )

    # Apply pagination
    paginator = OpportunityPagination()

    paginated_opportunities = paginator.paginate_queryset(
        opportunities,
        request
    )

    serializer = OpportunitySerializer(
        paginated_opportunities,
        many=True
    )

    return paginator.get_paginated_response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def opportunity_api_create(request):

    if request.user.role != 'ORGANIZATION':
        return Response(
            {'error': 'Only organizations can post opportunities.'},
            status=403
        )

    serializer = OpportunitySerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(organization=request.user)
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def opportunity_api_my_list(request):

    if request.user.role != 'ORGANIZATION':
        return Response(
            {'error': 'Only organizations can view their opportunities.'},
            status=403
        )

    opportunities = Opportunity.objects.filter(
        organization=request.user
    ).order_by('-created_at')

    paginator = OpportunityPagination()

    paginated_opportunities = paginator.paginate_queryset(
        opportunities,
        request
    )

    serializer = OpportunitySerializer(
        paginated_opportunities,
        many=True
    )

    return paginator.get_paginated_response(serializer.data)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def opportunity_api_update(request, opportunity_id):

    if request.user.role != 'ORGANIZATION':
        return Response(
            {'error': 'Only organizations can update opportunities.'},
            status=status.HTTP_403_FORBIDDEN
        )

    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        organization=request.user
    )

    serializer = OpportunitySerializer(
        opportunity,
        data=request.data,
        partial=request.method == 'PATCH'
    )

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def opportunity_api_delete(request, opportunity_id):

    if request.user.role != 'ORGANIZATION':
        return Response(
            {'error': 'Only organizations can delete opportunities.'},
            status=status.HTTP_403_FORBIDDEN
        )

    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        organization=request.user
    )

    opportunity.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT
    )
