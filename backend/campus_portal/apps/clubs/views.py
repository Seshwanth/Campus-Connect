from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.exceptions import PermissionDenied, ValidationError
from django.db.models import Q, Count
from django.utils import timezone
from .models import Club, Membership, ClubAnnouncement, MembershipApplication
from .serializers import (
    ClubSerializer, ClubCreateSerializer, ClubListSerializer,
    MembershipSerializer, JoinClubSerializer, ClubAnnouncementSerializer,
    MembershipApplicationSerializer, ApplyForMembershipSerializer,
    ReviewApplicationSerializer
)


class ClubViewSet(viewsets.ModelViewSet):
    """ViewSet for Club model"""
    
    queryset = Club.objects.all()
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'category']
    ordering_fields = ['name', 'created_at', 'member_count']
    ordering = ['name']
    lookup_field = 'pk'
    
    def get_serializer_class(self):
        """Return appropriate serializer class"""
        if self.action == 'create':
            return ClubCreateSerializer
        elif self.action == 'list':
            return ClubListSerializer
        return ClubSerializer
    
    def get_queryset(self):
        """Filter queryset based on query params and user role"""
        queryset = super().get_queryset().annotate(
            member_count_annotated=Count('members')
        )
        
        # Check if this is an admin context request
        admin_view = self.request.query_params.get('admin_view', 'false').lower() == 'true'
        
        # Filter for club admins in admin context only - only show their own club
        if admin_view and self.request.user.is_authenticated and self.request.user.role == 'club_admin':
            queryset = queryset.filter(admin=self.request.user)
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by active status
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        
        # Filter clubs the current user is a member of
        my_clubs = self.request.query_params.get('my_clubs')
        if my_clubs and self.request.user.is_authenticated:
            queryset = queryset.filter(members=self.request.user)
        
        return queryset
    
    def perform_update(self, serializer):
        """Only allow club admin or super admin to update their club"""
        club = self.get_object()
        user = self.request.user
        
        # Check if user is approved club admin
        if user.role == 'club_admin' and not user.is_approved:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Your club admin account is pending approval.")
        
        # Only allow club admin or super admin to edit
        if user.role == 'super_admin' or club.admin == user:
            serializer.save()
        else:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only edit your own club.")
    
    def perform_destroy(self, instance):
        """Only allow club admin or super admin to delete their club"""
        user = self.request.user
        
        # Check if user is approved club admin
        if user.role == 'club_admin' and not user.is_approved:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Your club admin account is pending approval.")
        
        # Only allow club admin or super admin to delete
        if user.role == 'super_admin' or instance.admin == user:
            instance.delete()
        else:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only delete your own club.")
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def join(self, request, pk=None):
        """Apply to join a club (creates application instead of direct membership)"""
        club = self.get_object()
        
        # Check if registration is open
        if not club.is_registration_open:
            return Response(
                {
                    'message': 'Club registration is currently closed',
                    'registration_open': club.registration_open,
                    'registration_start_date': club.registration_start_date,
                    'registration_end_date': club.registration_end_date
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if already a member
        if Membership.objects.filter(user=request.user, club=club, is_active=True).exists():
            return Response(
                {'message': 'Already a member of this club'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if already has a pending application
        existing_application = MembershipApplication.objects.filter(
            user=request.user,
            club=club,
            status='pending'
        ).first()
        
        if existing_application:
            return Response(
                {'message': 'You already have a pending application for this club'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create new application
        serializer = ApplyForMembershipSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        application = MembershipApplication.objects.create(
            user=request.user,
            club=club,
            message=serializer.validated_data.get('message', '')
        )
        
        return Response(
            {
                'message': f'Application submitted for {club.name}. Awaiting admin approval.',
                'application_id': application.id
            },
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def leave(self, request, pk=None):
        """Leave a club"""
        club = self.get_object()
        
        try:
            membership = Membership.objects.get(
                user=request.user,
                club=club,
                is_active=True
            )
            
            # Prevent admin from leaving
            if club.admin == request.user:
                return Response(
                    {'message': 'Club admin cannot leave. Transfer admin rights first.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            membership.is_active = False
            membership.save()
            
            return Response(
                {'message': f'Successfully left {club.name}'},
                status=status.HTTP_200_OK
            )
        except Membership.DoesNotExist:
            return Response(
                {'message': 'Not a member of this club'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        """Get club members"""
        club = self.get_object()
        memberships = Membership.objects.filter(
            club=club,
            is_active=True
        ).select_related('user')
        
        serializer = MembershipSerializer(
            memberships,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def events(self, request, pk=None):
        """Get club events"""
        from apps.events.models import Event
        from apps.events.serializers import EventListSerializer
        from django.utils import timezone
        
        club = self.get_object()
        events = Event.objects.filter(club=club)
        
        # Filter by upcoming/past
        time_filter = request.query_params.get('time')
        if time_filter == 'upcoming':
            events = events.filter(start_time__gte=timezone.now())
        elif time_filter == 'past':
            events = events.filter(end_time__lt=timezone.now())
        
        events = events.order_by('-start_time')
        serializer = EventListSerializer(
            events,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)
    
    @action(detail=True, methods=['get', 'post'], permission_classes=[IsAuthenticated])
    def announcements(self, request, pk=None):
        """Get or create club announcements"""
        club = self.get_object()
        
        if request.method == 'GET':
            announcements = ClubAnnouncement.objects.filter(club=club)
            serializer = ClubAnnouncementSerializer(
                announcements,
                many=True,
                context={'request': request}
            )
            return Response(serializer.data)
        
        elif request.method == 'POST':
            # Check if user is club admin or member with coordinator+ role
            if club.admin != request.user:
                membership = Membership.objects.filter(
                    user=request.user,
                    club=club,
                    is_active=True,
                    role__in=['coordinator', 'vice_president', 'president']
                ).first()
                
                if not membership:
                    return Response(
                        {'message': 'Only club admins and coordinators can post announcements'},
                        status=status.HTTP_403_FORBIDDEN
                    )
            
            serializer = ClubAnnouncementSerializer(
                data=request.data,
                context={'request': request}
            )
            serializer.is_valid(raise_exception=True)
            serializer.save(club=club)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def applications(self, request, pk=None):
        """Get membership applications for this club (club admin only)"""
        club = self.get_object()
        
        # Only club admin can view applications
        if club.admin != request.user and request.user.role != 'super_admin':
            raise PermissionDenied("Only club admins can view applications")
        
        applications = MembershipApplication.objects.filter(club=club)
        
        # Filter by status
        status_filter = request.query_params.get('status')
        if status_filter:
            applications = applications.filter(status=status_filter)
        
        serializer = MembershipApplicationSerializer(
            applications,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated], url_path='applications/(?P<application_id>[^/.]+)/review')
    def review_application(self, request, pk=None, application_id=None):
        """Approve or reject a membership application"""
        club = self.get_object()
        
        # Only club admin can review applications
        if club.admin != request.user and request.user.role != 'super_admin':
            raise PermissionDenied("Only club admins can review applications")
        
        try:
            application = MembershipApplication.objects.get(
                id=application_id,
                club=club
            )
        except MembershipApplication.DoesNotExist:
            return Response(
                {'message': 'Application not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        if application.status != 'pending':
            return Response(
                {'message': f'Application has already been {application.status}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = ReviewApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        action_type = serializer.validated_data['action']
        
        if action_type == 'approve':
            # Create membership
            Membership.objects.create(
                user=application.user,
                club=club,
                role='member',
                is_active=True
            )
            application.status = 'approved'
            application.reviewed_by = request.user
            application.reviewed_at = timezone.now()
            application.save()
            
            message = f'Application approved. {application.user.full_name} is now a member.'
        
        elif action_type == 'reject':
            application.status = 'rejected'
            application.reviewed_by = request.user
            application.reviewed_at = timezone.now()
            application.rejection_reason = serializer.validated_data.get('rejection_reason', '')
            application.save()
            
            message = f'Application rejected.'
        
        return Response({
            'message': message,
            'application': MembershipApplicationSerializer(application).data
        })
    
    @action(detail=True, methods=['patch'], permission_classes=[IsAuthenticated])
    def registration_settings(self, request, pk=None):
        """Update club registration settings (club admin only)"""
        club = self.get_object()
        
        # Only club admin can update settings
        if club.admin != request.user and request.user.role != 'super_admin':
            raise PermissionDenied("Only club admins can update registration settings")
        
        # Update registration fields
        if 'registration_open' in request.data:
            club.registration_open = request.data['registration_open']
        if 'registration_start_date' in request.data:
            club.registration_start_date = request.data['registration_start_date'] or None
        if 'registration_end_date' in request.data:
            club.registration_end_date = request.data['registration_end_date'] or None
        
        club.save()
        
        serializer = ClubSerializer(club, context={'request': request})
        return Response(serializer.data)


class MembershipViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Membership model (read-only)"""
    
    queryset = Membership.objects.all()
    serializer_class = MembershipSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter memberships based on user role"""
        queryset = super().get_queryset().select_related('club', 'user')
        
        user = self.request.user
        
        # Club admins can see all members of their club
        if user.role == 'club_admin':
            from apps.clubs.models import Club
            try:
                user_club = Club.objects.get(admin=user)
                return queryset.filter(club=user_club, is_active=True)
            except Club.DoesNotExist:
                return queryset.none()
        
        # Super admins can see all memberships
        if user.role == 'super_admin':
            return queryset.filter(is_active=True)
        
        # Students see only their own memberships
        return queryset.filter(user=user, is_active=True)


class ClubAnnouncementViewSet(viewsets.ModelViewSet):
    """ViewSet for Club Announcements with full CRUD"""
    
    queryset = ClubAnnouncement.objects.all()
    serializer_class = ClubAnnouncementSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter announcements - club admins see their club's announcements"""
        queryset = super().get_queryset().select_related('club', 'posted_by')
        
        user = self.request.user
        
        # Club admins can see and manage their club's announcements
        if user.role == 'club_admin':
            try:
                user_club = Club.objects.get(admin=user)
                return queryset.filter(club=user_club)
            except Club.DoesNotExist:
                return queryset.none()
        
        # Super admins can see all announcements
        if user.role == 'super_admin':
            return queryset
        
        # Regular users see announcements from clubs they're members of
        user_clubs = Club.objects.filter(
            members=user,
            memberships__is_active=True
        ).values_list('id', flat=True)
        return queryset.filter(club_id__in=user_clubs)
    
    def get_permissions(self):
        """Read-only for regular users, full access for club admins"""
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAuthenticated()]
    
    def perform_create(self, serializer):
        """Set posted_by to current user and club"""
        user = self.request.user
        
        # Get club from request data or user's club
        club_id = self.request.data.get('club')
        if club_id:
            club = Club.objects.get(id=club_id)
        elif user.role == 'club_admin':
            club = Club.objects.get(admin=user)
        else:
            raise ValidationError("Club is required")
        
        # Check permissions
        if club.admin != user:
            membership = Membership.objects.filter(
                user=user,
                club=club,
                is_active=True,
                role__in=['coordinator', 'vice_president', 'president']
            ).first()
            
            if not membership:
                raise PermissionDenied(
                    "Only club admins and coordinators can post announcements"
                )
        
        serializer.save(posted_by=user, club=club)
    
    def perform_update(self, serializer):
        """Only allow updates by club admin or announcement creator"""
        announcement = self.get_object()
        user = self.request.user
        
        if announcement.club.admin != user and announcement.posted_by != user:
            raise PermissionDenied(
                "Only the announcement creator or club admin can edit"
            )
        
        serializer.save()
    
    def perform_destroy(self, instance):
        """Only allow deletion by club admin or announcement creator"""
        user = self.request.user
        
        if instance.club.admin != user and instance.posted_by != user:
            raise PermissionDenied(
                "Only the announcement creator or club admin can delete"
            )
        
        instance.delete()


class MembershipApplicationViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for users to view their own membership applications"""
    
    queryset = MembershipApplication.objects.all()
    serializer_class = MembershipApplicationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter to show only user's own applications"""
        return MembershipApplication.objects.filter(
            user=self.request.user
        ).select_related('club', 'reviewed_by')
    
    @action(detail=True, methods=['delete'], permission_classes=[IsAuthenticated])
    def cancel(self, request, pk=None):
        """Cancel a pending application"""
        application = self.get_object()
        
        if application.status != 'pending':
            return Response(
                {'message': 'Only pending applications can be cancelled'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        application.delete()
        return Response(
            {'message': 'Application cancelled successfully'},
            status=status.HTTP_200_OK
        )
