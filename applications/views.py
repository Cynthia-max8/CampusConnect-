from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from opportunities.models import Opportunity
from .models import Application, Notification
from .forms import ApplicationForm
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .serializers import ApplicationSerializer
from django.shortcuts import get_object_or_404
from rest_framework import status
from .serializers import NotificationSerializer

@login_required
def apply_opportunity(request, opportunity_id):

    if request.user.role != 'STUDENT':
        messages.error(request, 'Only students can apply for opportunities.')
        return redirect('organization_dashboard')

    opportunity = get_object_or_404(
        Opportunity,
        id=opportunity_id,
        is_active=True
    )

    if request.method == 'POST':

        # Check whether the student has already applied
        already_applied = Application.objects.filter(
            student=request.user,
            opportunity=opportunity
        ).exists()

        if already_applied:
            messages.warning(
                request,
                'You have already applied for this opportunity.'
            )
            return redirect('opportunity_list')

        form = ApplicationForm(request.POST)

        if form.is_valid():
            application = form.save(commit=False)
            application.student = request.user
            application.opportunity = opportunity

            try:
                application.save()
                messages.success(
                    request,
                    'Your application was submitted successfully!'
                )
            except Exception:
                messages.warning(
                    request,
                    'You have already applied for this opportunity.'
                )

            return redirect('opportunity_list')

    else:
        # Prevent students from opening the application form twice
        if Application.objects.filter(
            student=request.user,
            opportunity=opportunity
        ).exists():
            messages.warning(
                request,
                'You have already applied for this opportunity.'
            )
            return redirect('opportunity_list')

        form = ApplicationForm()

    return render(request, 'applications/apply.html', {
        'form': form,
        'opportunity': opportunity
    })

@login_required
def organization_applications(request):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Access denied. Organizations only.')
        return redirect('student_dashboard')

    applications = Application.objects.filter(
        opportunity__organization=request.user
    ).select_related('student', 'opportunity').order_by('-applied_at')

    return render(
        request,
        'applications/organization_applications.html',
        {'applications': applications}
    )


@login_required
def update_application_status(request, application_id):

    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Access denied.')
        return redirect('student_dashboard')

    application = get_object_or_404(
        Application,
        id=application_id,
        opportunity__organization=request.user
    )

    if request.method == 'POST':
        new_status = request.POST.get('status')

        if new_status not in ['ACCEPTED', 'REJECTED']:
            messages.error(request, 'Invalid application status.')
            return redirect('organization_applications')

        if application.status == new_status:
            messages.info(request, 'This application already has that status.')
            return redirect('organization_applications')

        application.status = new_status
        application.save()

        Notification.objects.create(
            student=application.student,
            message=(
                f"Your application for {application.opportunity.title} "
                f"has been {new_status.lower()}."
            )
        )

        messages.success(
            request,
            'Application status updated successfully!'
        )

    return redirect('organization_applications')


@login_required
def my_applications(request):

    if request.user.role != 'STUDENT':
        messages.error(request, 'Only students can view their applications.')
        return redirect('organization_dashboard')

    applications = Application.objects.filter(
        student=request.user
    ).select_related('opportunity').order_by('-applied_at')

    return render(
        request,
        'applications/my_applications.html',
        {'applications': applications}
    )
@login_required
def student_notifications(request):

    if request.user.role != 'STUDENT':
        messages.error(request, 'Only students can view notifications.')
        return redirect('organization_dashboard')

    notifications = Notification.objects.filter(
        student=request.user
    ).order_by('-created_at')

    return render(
        request,
        'applications/notifications.html',
        {'notifications': notifications}
    )

@login_required
def mark_notification_read(request, notification_id):

    if request.user.role != 'STUDENT':
        messages.error(request, 'Access denied.')
        return redirect('student_dashboard')

    notification = get_object_or_404(
        Notification,
        id=notification_id,
        student=request.user
    )

    if request.method == 'POST':
        notification.is_read = True
        notification.save()

    return redirect('student_notifications')
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def application_api_list(request):

    if request.user.role == 'STUDENT':
        applications = Application.objects.filter(
            student=request.user
        )

    elif request.user.role == 'ORGANIZATION':
        applications = Application.objects.filter(
            opportunity__organization=request.user
        )

    else:
        return Response(
            {'error': 'Invalid user role.'},
            status=403
        )

    serializer = ApplicationSerializer(
        applications,
        many=True
    )

    return Response(serializer.data)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def application_api_detail(request, application_id):

    if request.user.role == 'STUDENT':
        application = get_object_or_404(
            Application,
            id=application_id,
            student=request.user
        )

    elif request.user.role == 'ORGANIZATION':
        application = get_object_or_404(
            Application,
            id=application_id,
            opportunity__organization=request.user
        )

    else:
        return Response(
            {'error': 'Invalid user role.'},
            status=403
        )

    serializer = ApplicationSerializer(application)

    return Response(serializer.data)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def application_api_create(request):

    if request.user.role != 'STUDENT':
        return Response(
            {'error': 'Only students can apply.'},
            status=403
        )

    serializer = ApplicationSerializer(data=request.data)

    if serializer.is_valid():
        opportunity_id = serializer.validated_data['opportunity'].id

        opportunity = get_object_or_404(
            Opportunity,
            id=opportunity_id,
            is_active=True
        )

        if Application.objects.filter(
            student=request.user,
            opportunity=opportunity
        ).exists():
            return Response(
                {'error': 'You have already applied for this opportunity.'},
                status=400
            )

        serializer.save(student=request.user)

        return Response(
            serializer.data,
            status=201
        )

    return Response(serializer.errors, status=400)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def application_api_update_status(request, application_id):

    if request.user.role != 'ORGANIZATION':
        return Response(
            {'error': 'Only organizations can update application status.'},
            status=403
        )

    application = get_object_or_404(
        Application,
        id=application_id,
        opportunity__organization=request.user
    )

    new_status = request.data.get('status')

    if new_status not in ['ACCEPTED', 'REJECTED']:
        return Response(
            {'error': 'Status must be ACCEPTED or REJECTED.'},
            status=400
        )

    # Check whether the status has changed
    if application.status == new_status:
        return Response(
            {
                'message': 'Application already has this status.',
                'status': application.status
            },
            status=200
        )

    # Update the application
    application.status = new_status
    application.save()

    # Notify the student only when the status changes
    Notification.objects.create(
        student=application.student,
        message=(
            f'Your application for {application.opportunity.title} '
            f'has been {new_status.lower()}.'
        )
    )

    serializer = ApplicationSerializer(application)

    return Response(serializer.data, status=200)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notification_api_list(request):

    if request.user.role != 'STUDENT':
        return Response(
            {'error': 'Only students can view notifications.'},
            status=403
        )

    notifications = Notification.objects.filter(
        student=request.user
    ).order_by('-created_at')

    serializer = NotificationSerializer(
        notifications,
        many=True
    )

    return Response(serializer.data)
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def notification_api_mark_read(request, notification_id):

    if request.user.role != 'STUDENT':
        return Response(
            {'error': 'Only students can update notifications.'},
            status=403
        )

    notification = get_object_or_404(
        Notification,
        id=notification_id,
        student=request.user
    )

    notification.is_read = True
    notification.save()

    serializer = NotificationSerializer(notification)

    return Response(serializer.data, status=200)