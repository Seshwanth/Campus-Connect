from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from django.db.models import Q, Avg
from django.utils import timezone
from .models import Event, Registration, EventFeedback
from .serializers import (
    EventSerializer, EventCreateSerializer, EventListSerializer,
    RegistrationSerializer, EventRegistrationSerializer, CheckInSerializer,
    EventFeedbackSerializer
)


class EventViewSet(viewsets.ModelViewSet):
    """ViewSet for Event model"""
    
    queryset = Event.objects.all()
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'location', 'tags']
    ordering_fields = ['start_time', 'created_at', 'registered_count']
    ordering = ['-start_time']
    lookup_field = 'pk'  # Use primary key (id) instead of slug for admin convenience
    
    def get_serializer_class(self):
        """Return appropriate serializer class"""
        if self.action == 'create':
            return EventCreateSerializer
        elif self.action == 'list':
            return EventListSerializer
        return EventSerializer
    
    def get_queryset(self):
        """Filter queryset based on query params and user role"""
        queryset = super().get_queryset().select_related('club', 'organizer')
        
        # Check if this is an admin context request
        admin_view = self.request.query_params.get('admin_view', 'false').lower() == 'true'
        
        # Filter for club admins in admin context only - only show events from their club
        if admin_view and self.request.user.is_authenticated and self.request.user.role == 'club_admin':
            queryset = queryset.filter(club__admin=self.request.user)
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by club
        club_slug = self.request.query_params.get('club')
        if club_slug:
            queryset = queryset.filter(club__slug=club_slug)
        
        # Filter by time
        time_filter = self.request.query_params.get('time')
        now = timezone.now()
        if time_filter == 'upcoming':
            queryset = queryset.filter(start_time__gte=now, status='published')
        elif time_filter == 'ongoing':
            queryset = queryset.filter(
                start_time__lte=now,
                end_time__gte=now,
                status='ongoing'
            )
        elif time_filter == 'past':
            queryset = queryset.filter(end_time__lt=now)
        
        # Filter featured events
        is_featured = self.request.query_params.get('featured')
        if is_featured:
            queryset = queryset.filter(is_featured=True)
        
        # Filter events user is registered for
        my_events = self.request.query_params.get('my_events')
        if my_events and self.request.user.is_authenticated:
            queryset = queryset.filter(
                registrations__user=self.request.user,
                registrations__status='confirmed'
            )
        
        return queryset
    
    def perform_create(self, serializer):
        """Set organizer and check permissions"""
        user = self.request.user
        
        # Check if user is approved club admin
        if user.role == 'club_admin' and not user.is_approved:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Your club admin account is pending approval.")
        
        # For club admins, ensure they can only create events for their own club
        if user.role == 'club_admin':
            from apps.clubs.models import Club
            try:
                user_club = Club.objects.get(admin=user)
                # If club is specified in the request, verify it matches their club
                if 'club' in serializer.validated_data:
                    if serializer.validated_data['club'] != user_club:
                        from rest_framework.exceptions import PermissionDenied
                        raise PermissionDenied("You can only create events for your own club.")
                else:
                    # Auto-assign to their club if not specified
                    serializer.save(organizer=user, club=user_club)
                    return
            except Club.DoesNotExist:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You must be assigned to a club to create events.")
        
        serializer.save(organizer=user)
    
    def perform_update(self, serializer):
        """Only allow event organizer or club admin to update their event"""
        event = self.get_object()
        user = self.request.user
        
        # Check if user is approved club admin
        if user.role == 'club_admin' and not user.is_approved:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Your club admin account is pending approval.")
        
        # Check if user can edit this event
        if user.role == 'super_admin':
            serializer.save()
        elif event.club and event.club.admin == user:
            serializer.save()
        elif event.organizer == user:
            serializer.save()
        else:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only edit events for your own club.")
    
    def perform_destroy(self, instance):
        """Only allow event organizer or club admin to delete their event"""
        user = self.request.user
        
        # Check if user is approved club admin
        if user.role == 'club_admin' and not user.is_approved:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Your club admin account is pending approval.")
        
        # Check if user can delete this event
        if user.role == 'super_admin':
            instance.delete()
        elif instance.club and instance.club.admin == user:
            instance.delete()
        elif instance.organizer == user:
            instance.delete()
        else:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only delete events for your own club.")
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def register(self, request, pk=None):
        """Register for an event"""
        from rest_framework.exceptions import ValidationError as DRFValidationError
        
        event = self.get_object()
        
        serializer = EventRegistrationSerializer(
            data={'event_id': event.id, **request.data},
            context={'request': request}
        )
        
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            registration = serializer.save()
            return Response(
                RegistrationSerializer(registration, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )
        except DRFValidationError as e:
            return Response(
                {'detail': str(e.detail) if hasattr(e, 'detail') else str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'detail': str(e) if str(e) else 'Failed to register for event'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def cancel_registration(self, request, pk=None):
        """Cancel event registration"""
        event = self.get_object()
        
        try:
            registration = Registration.objects.get(
                user=request.user,
                event=event,
                status__in=['pending', 'confirmed']
            )
            registration.status = 'cancelled'
            registration.save()
            
            return Response(
                {'message': 'Registration cancelled successfully'},
                status=status.HTTP_200_OK
            )
        except Registration.DoesNotExist:
            return Response(
                {'message': 'No active registration found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def unregister(self, request, pk=None):
        """Unregister from an event (alias for cancel_registration)"""
        return self.cancel_registration(request, pk)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def registrations(self, request, pk=None):
        """Get event registrations (for organizers)"""
        event = self.get_object()
        
        # Check if user is organizer or club admin
        from apps.clubs.models import Membership
        is_organizer = event.organizer == request.user or event.club.admin == request.user
        is_club_member = Membership.objects.filter(
            user=request.user,
            club=event.club,
            is_active=True,
            role__in=['coordinator', 'vice_president', 'president']
        ).exists()
        
        if not (is_organizer or is_club_member):
            return Response(
                {'message': 'Only organizers can view registrations'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        registrations = Registration.objects.filter(event=event).select_related('user')
        
        # Filter by status
        status_filter = request.query_params.get('status')
        if status_filter:
            registrations = registrations.filter(status=status_filter)
        
        serializer = RegistrationSerializer(
            registrations,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def check_in(self, request, pk=None):
        """Check in a participant using QR code"""
        event = self.get_object()
        
        # Verify user is organizer
        from apps.clubs.models import Membership
        is_organizer = event.organizer == request.user or event.club.admin == request.user
        is_club_member = Membership.objects.filter(
            user=request.user,
            club=event.club,
            is_active=True,
            role__in=['coordinator', 'vice_president', 'president']
        ).exists()
        
        if not (is_organizer or is_club_member):
            return Response(
                {'message': 'Only organizers can check in participants'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = CheckInSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            registration = Registration.objects.get(
                check_in_code=serializer.validated_data['check_in_code'],
                event=event
            )
            registration.check_in_user()
            
            return Response(
                {
                    'message': 'Check-in successful',
                    'user': registration.user.username,
                    'check_in_time': registration.check_in_time
                },
                status=status.HTTP_200_OK
            )
        except Registration.DoesNotExist:
            return Response(
                {'message': 'Invalid check-in code for this event'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['get', 'post'], permission_classes=[IsAuthenticated])
    def feedback(self, request, pk=None):
        """Get or submit event feedback"""
        event = self.get_object()
        
        if request.method == 'GET':
            feedbacks = EventFeedback.objects.filter(event=event).select_related('user')
            serializer = EventFeedbackSerializer(
                feedbacks,
                many=True,
                context={'request': request}
            )
            
            # Calculate average rating
            avg_rating = feedbacks.aggregate(Avg('rating'))['rating__avg']
            
            return Response({
                'average_rating': avg_rating,
                'feedback_count': feedbacks.count(),
                'feedbacks': serializer.data
            })
        
        elif request.method == 'POST':
            # Check if user attended the event
            registration = Registration.objects.filter(
                user=request.user,
                event=event,
                status='confirmed'
            ).first()
            
            if not registration:
                return Response(
                    {'message': 'You must be registered for the event to provide feedback'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Check if event has ended
            if not event.is_past:
                return Response(
                    {'message': 'Feedback can only be submitted after the event ends'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            serializer = EventFeedbackSerializer(
                data=request.data,
                context={'request': request}
            )
            serializer.is_valid(raise_exception=True)
            serializer.save(event=event)
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)


class RegistrationViewSet(viewsets.ModelViewSet):
    """ViewSet for Registration model"""
    
    queryset = Registration.objects.all()
    serializer_class = RegistrationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__username', 'user__email', 'user__first_name', 'user__last_name']
    ordering_fields = ['registered_at', 'status']
    ordering = ['-registered_at']
    
    def get_queryset(self):
        """Filter registrations - admins can see registrations for their club's events only"""
        queryset = super().get_queryset().select_related('event', 'event__club', 'user')
        
        user = self.request.user
        
        # If filtering by event (for admin view)
        event_id = self.request.query_params.get('event')
        if event_id:
            # Club admins can only see registrations for their club's events
            if user.role == 'club_admin':
                from apps.clubs.models import Club
                try:
                    user_club = Club.objects.get(admin=user)
                    return queryset.filter(event_id=event_id, event__club=user_club)
                except Club.DoesNotExist:
                    return queryset.none()
            # Super admins can see all registrations
            elif user.role == 'super_admin':
                return queryset.filter(event_id=event_id)
        
        # Club admins can see all registrations for their club's events
        if user.role == 'club_admin':
            from apps.clubs.models import Club
            try:
                user_club = Club.objects.get(admin=user)
                return queryset.filter(event__club=user_club)
            except Club.DoesNotExist:
                return queryset.none()
        
        # Super admins can see all registrations
        if user.role == 'super_admin':
            return queryset
        
        # Regular users only see their own registrations
        return queryset.filter(user=user)
    
    def update(self, request, *args, **kwargs):
        """Allow admins to update registration status and attendance"""
        registration = self.get_object()
        user = request.user
        
        # Only allow admins to update registrations
        if user.role not in ['club_admin', 'super_admin']:
            return Response(
                {'error': 'Only administrators can update registrations'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().update(request, *args, **kwargs)
    
    def partial_update(self, request, *args, **kwargs):
        """Allow admins to partially update registration"""
        return self.update(request, *args, **kwargs)

