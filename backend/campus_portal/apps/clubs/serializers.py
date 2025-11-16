from rest_framework import serializers
from .models import Club, Membership, ClubAnnouncement, MembershipApplication
from apps.users.serializers import UserListSerializer


class ClubSerializer(serializers.ModelSerializer):
    """Serializer for Club model"""
    
    admin = UserListSerializer(read_only=True)
    member_count = serializers.ReadOnlyField()
    upcoming_events_count = serializers.ReadOnlyField()
    is_member = serializers.SerializerMethodField()
    user_role = serializers.SerializerMethodField()
    is_registration_open = serializers.ReadOnlyField()
    has_pending_application = serializers.SerializerMethodField()
    
    class Meta:
        model = Club
        fields = [
            'id', 'name', 'slug', 'description', 'category', 'logo', 
            'cover_image', 'admin', 'email', 'website', 'is_active', 
            'founded_date', 'registration_open', 'registration_start_date',
            'registration_end_date', 'is_registration_open', 'member_count', 
            'upcoming_events_count', 'is_member', 'user_role', 
            'has_pending_application', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']
    
    def get_is_member(self, obj):
        """Check if current user is a member"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.members.filter(id=request.user.id).exists()
        return False
    
    def get_user_role(self, obj):
        """Get current user's role in the club"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            membership = Membership.objects.filter(
                user=request.user,
                club=obj,
                is_active=True
            ).first()
            if membership:
                return membership.role
        return None
    
    def get_has_pending_application(self, obj):
        """Check if current user has a pending application"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return MembershipApplication.objects.filter(
                user=request.user,
                club=obj,
                status='pending'
            ).exists()
        return False


class ClubCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating clubs"""
    
    class Meta:
        model = Club
        fields = [
            'name', 'description', 'category', 'logo', 'cover_image',
            'email', 'website', 'founded_date'
        ]
    
    def create(self, validated_data):
        """Create club with current user as admin"""
        from django.utils.text import slugify
        
        request = self.context.get('request')
        validated_data['admin'] = request.user
        
        # Generate unique slug
        base_slug = slugify(validated_data['name'])
        slug = base_slug
        counter = 1
        while Club.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        validated_data['slug'] = slug
        
        club = Club.objects.create(**validated_data)
        
        # Automatically add creator as member with president role
        Membership.objects.create(
            user=request.user,
            club=club,
            role='president'
        )
        
        return club


class ClubListSerializer(serializers.ModelSerializer):
    """Minimal club serializer for lists"""
    
    admin = UserListSerializer(read_only=True)
    member_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Club
        fields = [
            'id', 'name', 'slug', 'category', 'logo', 'admin',
            'member_count', 'is_active'
        ]


class MembershipSerializer(serializers.ModelSerializer):
    """Serializer for Membership model"""
    
    user = UserListSerializer(read_only=True)
    club = ClubListSerializer(read_only=True)
    
    class Meta:
        model = Membership
        fields = [
            'id', 'user', 'club', 'role', 'joined_at', 'is_active'
        ]
        read_only_fields = ['id', 'joined_at']


class JoinClubSerializer(serializers.Serializer):
    """Serializer for joining a club"""
    
    club_id = serializers.IntegerField()
    
    def validate_club_id(self, value):
        """Validate club exists and is active"""
        try:
            club = Club.objects.get(id=value, is_active=True)
        except Club.DoesNotExist:
            raise serializers.ValidationError("Club not found or inactive")
        return value
    
    def create(self, validated_data):
        """Create membership"""
        request = self.context.get('request')
        club = Club.objects.get(id=validated_data['club_id'])
        
        membership, created = Membership.objects.get_or_create(
            user=request.user,
            club=club,
            defaults={'is_active': True}
        )
        
        if not created and not membership.is_active:
            membership.is_active = True
            membership.save()
        
        return membership


class ClubAnnouncementSerializer(serializers.ModelSerializer):
    """Serializer for Club Announcements"""
    
    posted_by = UserListSerializer(read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    
    class Meta:
        model = ClubAnnouncement
        fields = [
            'id', 'club', 'club_name', 'title', 'content', 
            'posted_by', 'is_pinned', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'posted_by', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        """Create announcement with current user"""
        request = self.context.get('request')
        validated_data['posted_by'] = request.user
        return super().create(validated_data)


class MembershipApplicationSerializer(serializers.ModelSerializer):
    """Serializer for Membership Applications"""
    
    user = UserListSerializer(read_only=True)
    club = ClubListSerializer(read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    reviewed_by_name = serializers.CharField(source='reviewed_by.full_name', read_only=True, allow_null=True)
    
    class Meta:
        model = MembershipApplication
        fields = [
            'id', 'user', 'user_name', 'club', 'club_name', 'status', 
            'message', 'reviewed_by', 'reviewed_by_name', 'reviewed_at',
            'rejection_reason', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'reviewed_by', 'reviewed_at', 'created_at', 'updated_at']


class ApplyForMembershipSerializer(serializers.Serializer):
    """Serializer for applying to join a club"""
    
    message = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text='Optional message explaining why you want to join'
    )


class ReviewApplicationSerializer(serializers.Serializer):
    """Serializer for reviewing membership applications"""
    
    action = serializers.ChoiceField(choices=['approve', 'reject'])
    rejection_reason = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text='Reason for rejection (required if rejecting)'
    )
    
    def validate(self, data):
        if data['action'] == 'reject' and not data.get('rejection_reason'):
            raise serializers.ValidationError({
                'rejection_reason': 'Rejection reason is required when rejecting an application'
            })
        return data
