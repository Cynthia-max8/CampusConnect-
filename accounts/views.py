from django.shortcuts import render, redirect
from django.contrib import messages
from .forms import RegistrationForm, StudentProfileForm, OrganizationProfileForm
from django.contrib.auth import authenticate, login
from django.contrib.auth.forms import AuthenticationForm
from applications.models import Notification, Application


def register(request):
    if request.method == 'POST':
        form = RegistrationForm(request.POST)

        if form.is_valid():
            user = form.save()
            messages.success(
                request,
                'Your CampusConnect account has been created successfully!'
            )
            return redirect('login')
    else:
        form = RegistrationForm()

    return render(request, 'accounts/register.html', {'form': form})
def user_login(request):
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)

        if form.is_valid():
            user = form.get_user()
            login(request, user)

            if user.role == 'STUDENT':
                return redirect('student_dashboard')
            else:
                return redirect('organization_dashboard')
    else:
        form = AuthenticationForm()

    return render(request, 'accounts/login.html', {'form': form})
from django.contrib.auth.decorators import login_required


from opportunities.models import Opportunity
from applications.models import Application


@login_required
def student_dashboard(request):
    total_opportunities = Opportunity.objects.filter(is_active=True).count()

    total_applications = Application.objects.filter(
        student=request.user
    ).count()

    unread_notifications = Notification.objects.filter(
        student=request.user,
        is_read=False
    ).count()

    context = {
        'total_opportunities': total_opportunities,
        'total_applications': total_applications,
        'unread_notifications': unread_notifications,
    }

    return render(
        request,
        'accounts/student_dashboard.html',
        context
    )


@login_required
def organization_dashboard(request):
    from opportunities.models import Opportunity
    from applications.models import Application

    organization_opportunities = Opportunity.objects.filter(
        organization=request.user
    )

    total_opportunities = organization_opportunities.count()

    total_applications = Application.objects.filter(
        opportunity__organization=request.user
    ).count()

    pending_applications = Application.objects.filter(
        opportunity__organization=request.user,
        status='PENDING'
    ).count()

    accepted_applications = Application.objects.filter(
        opportunity__organization=request.user,
        status='ACCEPTED'
    ).count()

    context = {
        'total_opportunities': total_opportunities,
        'total_applications': total_applications,
        'pending_applications': pending_applications,
        'accepted_applications': accepted_applications,
    }

    return render(
        request,
        'accounts/organization_dashboard.html',
        context
    )

@login_required
def student_profile(request):

    if request.user.role != 'STUDENT':
        messages.error(request, 'Only students can access this page.')
        return redirect('organization_dashboard')

    from .models import StudentProfile

    profile = StudentProfile.objects.filter(
        user=request.user
    ).first()

    if request.method == 'POST':
        form = StudentProfileForm(request.POST, instance=profile)

        if form.is_valid():
            student_profile = form.save(commit=False)
            student_profile.user = request.user
            student_profile.save()

            messages.success(request, 'Your profile has been saved successfully!')
            return redirect('student_dashboard')

    else:
        form = StudentProfileForm(instance=profile)

    return render(request, 'accounts/student_profile.html', {
        'form': form
    })

@login_required
def organization_profile(request):
    if request.user.role != 'ORGANIZATION':
        messages.error(request, 'Only organizations can access this page.')
        return redirect('student_dashboard')

    from .models import OrganizationProfile

    profile = OrganizationProfile.objects.filter(user=request.user).first()

    if request.method == 'POST':
        form = OrganizationProfileForm(request.POST, instance=profile)
        if form.is_valid():
            organization_profile = form.save(commit=False)
            organization_profile.user = request.user
            organization_profile.save()
            messages.success(request, 'Organization profile saved successfully!')
            return redirect('organization_dashboard')
    else:
        form = OrganizationProfileForm(instance=profile)

    return render(request, 'accounts/organization_profile.html', {'form': form})
