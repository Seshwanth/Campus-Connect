from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import update_session_auth_hash
from .models import User, ClubAdminRequest
from .serializers import (
    UserSerializer, UserCreateSerializer, UserUpdateSerializer,
    PasswordChangeSerializer, UserListSerializer,
    ClubAdminRequestSerializer, ClubAdminRequestCreateSerializer
)


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User model"""
    
    queryset = User.objects.all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'first_name', 'last_name', 'department']
    ordering_fields = ['username', 'created_at', 'role']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer class"""
        if self.action == 'create':
            return UserCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return UserUpdateSerializer
        elif self.action == 'list':
            return UserListSerializer
        return UserSerializer
    
    def get_permissions(self):
        """Set permissions based on action"""
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """Filter queryset based on query params"""
        queryset = super().get_queryset()
        
        # Filter by role
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        
        # Filter by department
        department = self.request.query_params.get('department')
        if department:
            queryset = queryset.filter(department=department)
        
        return queryset
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['put', 'patch'], permission_classes=[IsAuthenticated])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=request.method == 'PATCH'
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def change_password(self, request):
        """Change user password"""
        serializer = PasswordChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        
        # Check old password
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'old_password': 'Incorrect password'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Set new password
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        # Update session to prevent logout
        update_session_auth_hash(request, user)
        
        return Response(
            {'message': 'Password updated successfully'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_clubs(self, request):
        """Get clubs the current user is a member of"""
        from apps.clubs.models import Membership
        from apps.clubs.serializers import ClubListSerializer
        
        memberships = Membership.objects.filter(
            user=request.user,
            is_active=True
        ).select_related('club')
        
        clubs = [m.club for m in memberships]
        serializer = ClubListSerializer(clubs, many=True, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_events(self, request):
        """Get events the current user is registered for"""
        from apps.events.models import Registration
        from apps.events.serializers import EventListSerializer
        
        registrations = Registration.objects.filter(
            user=request.user,
            status='confirmed'
        ).select_related('event')
        
        events = [r.event for r in registrations]
        serializer = EventListSerializer(events, many=True, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def dashboard(self, request):
        """Get user dashboard data"""
        from apps.clubs.models import Membership
        from apps.events.models import Registration
        from django.utils import timezone
        
        # Get user's clubs
        clubs_count = Membership.objects.filter(
            user=request.user,
            is_active=True
        ).count()
        
        # Get upcoming registered events
        upcoming_registrations = Registration.objects.filter(
            user=request.user,
            status='confirmed',
            event__start_time__gte=timezone.now()
        ).select_related('event').order_by('event__start_time')[:5]
        
        # Get past registered events
        past_registrations_count = Registration.objects.filter(
            user=request.user,
            status='confirmed',
            event__end_time__lt=timezone.now()
        ).count()
        
        from apps.events.serializers import RegistrationSerializer
        
        return Response({
            'user': UserSerializer(request.user).data,
            'clubs_count': clubs_count,
            'upcoming_events': RegistrationSerializer(
                upcoming_registrations,
                many=True,
                context={'request': request}
            ).data,
            'past_events_count': past_registrations_count,
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def pending_approvals(self, request):
        """Get list of pending club admin approvals (super_admin only)"""
        from rest_framework.exceptions import PermissionDenied
        
        if request.user.role != 'super_admin':
            raise PermissionDenied("Only super admins can view pending approvals")
        
        pending_users = User.objects.filter(
            role='club_admin',
            is_approved=False
        ).order_by('-created_at')
        
        serializer = UserListSerializer(pending_users, many=True, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def approve_admin(self, request, pk=None):
        """Approve a club admin request (super_admin only)"""
        from rest_framework.exceptions import PermissionDenied
        
        if request.user.role != 'super_admin':
            raise PermissionDenied("Only super admins can approve club admins")
        
        user = self.get_object()
        
        if user.role != 'club_admin':
            return Response(
                {'error': 'User is not a club admin'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if user.is_approved:
            return Response(
                {'error': 'User is already approved'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.is_approved = True
        user.save()
        
        # TODO: Send approval email notification
        
        return Response({
            'message': 'Club admin approved successfully',
            'user': UserSerializer(user).data
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def reject_admin(self, request, pk=None):
        """Reject a club admin request (super_admin only)"""
        from rest_framework.exceptions import PermissionDenied
        
        if request.user.role != 'super_admin':
            raise PermissionDenied("Only super admins can reject club admins")
        
        user = self.get_object()
        
        if user.role != 'club_admin':
            return Response(
                {'error': 'User is not a club admin'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if user.is_approved:
            return Response(
                {'error': 'User is already approved'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Delete the user account
        user.delete()
        
        # TODO: Send rejection email notification
        
        return Response({
            'message': 'Club admin request rejected successfully'
        })


class ClubAdminRequestViewSet(viewsets.ModelViewSet):
    """ViewSet for managing club admin requests"""
    
    queryset = ClubAdminRequest.objects.all()
    serializer_class = ClubAdminRequestSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__username', 'club__name']
    ordering_fields = ['created_at', 'status']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer"""
        if self.action == 'create':
            return ClubAdminRequestCreateSerializer
        return ClubAdminRequestSerializer
    
    def get_queryset(self):
        """Filter based on user role"""
        queryset = super().get_queryset()
        user = self.request.user
        
        # Super admins see all requests
        if user.role == 'super_admin':
            return queryset
        
        # Regular users only see their own requests
        return queryset.filter(user=user)
    
    def create(self, request, *args, **kwargs):
        """Create club admin request and send verification email"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()
        
        # Send verification email
        self.send_verification_email(instance)
        
        return Response({
            'message': 'Club admin request created successfully. Please check the club\'s email for verification link.',
            'request': ClubAdminRequestSerializer(instance).data
        }, status=status.HTTP_201_CREATED)
    
    def send_verification_email(self, request_obj):
        """Send verification email to club's contact email"""
        from django.core.mail import send_mail
        from django.conf import settings
        
        verification_url = f"{settings.FRONTEND_URL}/verify-club-admin/{request_obj.verification_token}"
        
        subject = f"New Club Admin Request for {request_obj.club.name}"
        message = f"""
Hello,

{request_obj.user.full_name} ({request_obj.user.email}) has requested to become an administrator for {request_obj.club.name}.

User Details:
- Name: {request_obj.user.full_name}
- Email: {request_obj.user.email}
- College Email: {request_obj.user.college_email}
- Department: {request_obj.user.department or 'N/A'}

To verify this request, please click the link below:
{verification_url}

If you did not expect this request or do not recognize this user, please ignore this email.

Best regards,
Campus Portal Team
        """
        
        try:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [request_obj.club.email],  # Club email field
                fail_silently=False,
            )
        except Exception as e:
            print(f"Failed to send verification email: {e}")
    
    @action(detail=False, methods=['post'], url_path='verify/(?P<token>[^/.]+)', permission_classes=[])
    def verify_email(self, request, token=None):
        """Verify email using token - No authentication required"""
        try:
            admin_request = ClubAdminRequest.objects.get(
                verification_token=token,
                status='pending'
            )
        except ClubAdminRequest.DoesNotExist:
            return Response(
                {'error': 'Invalid or expired verification token'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.utils import timezone
        admin_request.status = 'verified'
        admin_request.email_verified_at = timezone.now()
        admin_request.save()
        
        return Response({
            'message': 'Email verified successfully. Your request is now pending admin approval.',
            'request': ClubAdminRequestSerializer(admin_request).data
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def approve(self, request, pk=None):
        """Approve club admin request (super_admin only)"""
        from rest_framework.exceptions import PermissionDenied
        from apps.clubs.models import Club, Membership
        
        if request.user.role != 'super_admin':
            raise PermissionDenied("Only super admins can approve requests")
        
        admin_request = self.get_object()
        
        if admin_request.status != 'verified':
            return Response(
                {'error': 'Request must be email verified before approval'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.utils import timezone
        
        # Update request status
        admin_request.status = 'approved'
        admin_request.approved_by = request.user
        admin_request.approved_at = timezone.now()
        admin_request.save()
        
        # Update user's role and approval status
        user = admin_request.user
        
        # Don't change super_admin role
        if user.role != 'super_admin':
            user.role = 'club_admin'  # Promote from student to club_admin
            user.is_approved = True
            user.save()
        
        # Set user as club admin
        club = admin_request.club
        club.admin = user
        club.save()
        
        # Automatically add the user as a member of the club with their requested role
        # Only add membership for non-super_admin users
        if user.role != 'super_admin':
            Membership.objects.get_or_create(
                user=user,
                club=club,
                defaults={
                    'role': admin_request.requested_role,  # Use the role they requested
                    'is_active': True
                }
            )
        
        return Response({
            'message': 'Club admin request approved successfully',
            'request': ClubAdminRequestSerializer(admin_request).data
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def reject(self, request, pk=None):
        """Reject club admin request (super_admin only)"""
        from rest_framework.exceptions import PermissionDenied
        
        if request.user.role != 'super_admin':
            raise PermissionDenied("Only super admins can reject requests")
        
        admin_request = self.get_object()
        reason = request.data.get('reason', '')
        
        admin_request.status = 'rejected'
        admin_request.rejection_reason = reason
        admin_request.save()
        
        return Response({
            'message': 'Club admin request rejected',
            'request': ClubAdminRequestSerializer(admin_request).data
        })


