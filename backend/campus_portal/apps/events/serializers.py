from rest_framework import serializers
from django.utils import timezone
from .models import Event, Registration, EventFeedback
from apps.users.serializers import UserListSerializer
from apps.clubs.serializers import ClubListSerializer


class EventSerializer(serializers.ModelSerializer):
    """Serializer for Event model"""
    
    club = ClubListSerializer(read_only=True)
    organizer = UserListSerializer(read_only=True)
    is_registration_open = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    is_ongoing = serializers.ReadOnlyField()
    is_past = serializers.ReadOnlyField()
    registered_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    spots_remaining = serializers.ReadOnlyField()
    is_registered = serializers.SerializerMethodField()
    user_registration_status = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'slug', 'description', 'category', 'status',
            'club', 'organizer', 'location', 'venue_details', 
            'start_time', 'end_time', 'registration_start', 'registration_end',
            'max_participants', 'banner', 'is_featured', 'requires_approval',
            'event_link', 'tags', 'is_registration_open', 'is_upcoming',
            'is_ongoing', 'is_past', 'registered_count', 'is_full',
            'spots_remaining', 'is_registered', 'user_registration_status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']
    
    def get_is_registered(self, obj):
        """Check if current user is registered"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Registration.objects.filter(
                user=request.user,
                event=obj,
                status__in=['pending', 'confirmed']
            ).exists()
        return False
    
    def get_user_registration_status(self, obj):
        """Get current user's registration status"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            registration = Registration.objects.filter(
                user=request.user,
                event=obj
            ).first()
            if registration:
                return registration.status
        return None


class EventCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating events"""
    
    club_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = Event
        fields = [
            'title', 'description', 'category', 'status', 'club_id',
            'location', 'venue_details', 'start_time', 'end_time',
            'registration_start', 'registration_end', 'max_participants',
            'banner', 'is_featured', 'requires_approval', 'event_link', 'tags'
        ]
    
    def validate(self, attrs):
        """Validate event data"""
        # Validate times
        if attrs['end_time'] <= attrs['start_time']:
            raise serializers.ValidationError({
                "end_time": "End time must be after start time"
            })
        
        if attrs.get('registration_end') and attrs.get('registration_start'):
            if attrs['registration_end'] <= attrs['registration_start']:
                raise serializers.ValidationError({
                    "registration_end": "Registration end must be after registration start"
                })
        
        if attrs.get('registration_end'):
            if attrs['registration_end'] >= attrs['start_time']:
                raise serializers.ValidationError({
                    "registration_end": "Registration must end before event starts"
                })
        
        # Validate club membership
        from apps.clubs.models import Club, Membership
        request = self.context.get('request')
        try:
            club = Club.objects.get(id=attrs['club_id'])
        except Club.DoesNotExist:
            raise serializers.ValidationError({"club_id": "Club not found"})
        
        # Check if user is club admin or member
        is_member = Membership.objects.filter(
            user=request.user,
            club=club,
            is_active=True
        ).exists()
        
        if not is_member and not request.user.is_club_admin:
            raise serializers.ValidationError({
                "club_id": "You must be a member of the club to create events"
            })
        
        return attrs
    
    def create(self, validated_data):
        """Create event"""
        from django.utils.text import slugify
        from apps.clubs.models import Club
        
        request = self.context.get('request')
        club_id = validated_data.pop('club_id')
        club = Club.objects.get(id=club_id)
        
        validated_data['club'] = club
        validated_data['organizer'] = request.user
        
        # Generate unique slug
        base_slug = slugify(validated_data['title'])
        slug = base_slug
        counter = 1
        while Event.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        validated_data['slug'] = slug
        
        return Event.objects.create(**validated_data)


class EventListSerializer(serializers.ModelSerializer):
    """Minimal event serializer for lists"""
    
    club_name = serializers.CharField(source='club.name', read_only=True)
    is_registration_open = serializers.ReadOnlyField()
    registered_count = serializers.ReadOnlyField()
    spots_remaining = serializers.ReadOnlyField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'slug', 'category', 'status', 'club_name',
            'location', 'start_time', 'end_time', 'banner',
            'is_registration_open', 'registered_count', 'spots_remaining'
        ]


class RegistrationSerializer(serializers.ModelSerializer):
    """Serializer for Registration model"""
    
    user = UserListSerializer(read_only=True)
    event = EventListSerializer(read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = Registration
        fields = [
            'id', 'user', 'event', 'event_title', 'status', 
            'registered_at', 'checked_in', 'check_in_time',
            'check_in_code', 'notes'
        ]
        read_only_fields = [
            'id', 'registered_at', 'checked_in', 'check_in_time', 
            'check_in_code'
        ]


class EventRegistrationSerializer(serializers.Serializer):
    """Serializer for event registration"""
    
    event_id = serializers.IntegerField()
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate_event_id(self, value):
        """Validate event exists and registration is open"""
        try:
            event = Event.objects.get(id=value)
        except Event.DoesNotExist:
            raise serializers.ValidationError("Event not found")
        
        if event.status not in ['published', 'ongoing']:
            raise serializers.ValidationError("Event is not accepting registrations")
        
        if not event.is_registration_open:
            raise serializers.ValidationError("Registration is closed for this event")
        
        if event.is_full:
            raise serializers.ValidationError("Event is full")
        
        return value
    
    def create(self, validated_data):
        """Create registration"""
        request = self.context.get('request')
        event = Event.objects.get(id=validated_data['event_id'])
        
        # Check if already registered
        existing = Registration.objects.filter(
            user=request.user,
            event=event
        ).first()
        
        if existing:
            if existing.status in ['pending', 'confirmed']:
                raise serializers.ValidationError("Already registered for this event")
            # If cancelled or rejected, allow re-registration
            existing.status = 'pending' if event.requires_approval else 'confirmed'
            existing.notes = validated_data.get('notes', '')
            existing.save()
            return existing
        
        # Create new registration
        registration = Registration.objects.create(
            user=request.user,
            event=event,
            status='pending' if event.requires_approval else 'confirmed',
            notes=validated_data.get('notes', '')
        )
        
        return registration


class CheckInSerializer(serializers.Serializer):
    """Serializer for event check-in"""
    
    check_in_code = serializers.UUIDField()
    
    def validate_check_in_code(self, value):
        """Validate check-in code exists"""
        try:
            registration = Registration.objects.get(check_in_code=value)
        except Registration.DoesNotExist:
            raise serializers.ValidationError("Invalid check-in code")
        
        if registration.checked_in:
            raise serializers.ValidationError("Already checked in")
        
        if registration.status != 'confirmed':
            raise serializers.ValidationError("Registration not confirmed")
        
        return value


class EventFeedbackSerializer(serializers.ModelSerializer):
    """Serializer for Event Feedback"""
    
    user = UserListSerializer(read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = EventFeedback
        fields = [
            'id', 'event', 'event_title', 'user', 'rating', 
            'comment', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']
    
    def validate_rating(self, value):
        """Validate rating is between 1 and 5"""
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5")
        return value
    
    def create(self, validated_data):
        """Create feedback"""
        request = self.context.get('request')
        validated_data['user'] = request.user
        return super().create(validated_data)
