from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from opportunities.models import Opportunity
from .models import Application, Notification
from .forms import ApplicationForm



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
