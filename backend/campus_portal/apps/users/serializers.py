from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import User, ClubAdminRequest


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    
    full_name = serializers.ReadOnlyField()
    is_club_admin = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'college_email', 'registration_number',
            'first_name', 'last_name', 'full_name', 'role', 'is_verified', 'is_approved',
            'phone', 'bio', 'profile_picture', 'date_of_birth', 'department', 
            'year_of_study', 'is_club_admin', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'is_verified', 'is_approved', 'created_at', 'updated_at']


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    year_of_study = serializers.IntegerField(required=False, allow_null=True)
    
    class Meta:
        model = User
        fields = [
            'username', 'email', 'college_email', 'registration_number',
            'password', 'password_confirm', 'first_name', 'last_name', 'phone',
            'department', 'year_of_study', 'role'
        ]
    
    def validate(self, attrs):
        """Validate passwords match and meet requirements"""
        # Convert empty string to None for year_of_study
        if 'year_of_study' in attrs and attrs['year_of_study'] == '':
            attrs['year_of_study'] = None
        
        # Validate college email domain
        college_email = attrs.get('college_email', '')
        if not college_email.endswith('@vitstudent.ac.in'):
            raise serializers.ValidationError({
                "college_email": "College email must be a VIT student email (@vitstudent.ac.in)"
            })
        
        # Validate registration number is provided
        registration_number = attrs.get('registration_number', '').strip()
        if not registration_number:
            raise serializers.ValidationError({
                "registration_number": "Registration number is required"
            })
        
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                "password": "Password fields didn't match."
            })
        
        # Validate password strength
        try:
            validate_password(attrs['password'])
        except ValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})
        
        # Validate role - prevent super_admin self-registration
        role = attrs.get('role', 'student')
        if role == 'super_admin':
            raise serializers.ValidationError({
                "role": "Cannot self-register as super admin."
            })
        
        # Ensure role is valid
        valid_roles = ['student', 'club_admin']
        if role not in valid_roles:
            raise serializers.ValidationError({
                "role": f"Invalid role. Must be one of: {', '.join(valid_roles)}"
            })
        
        return attrs
    
    def create(self, validated_data):
        """Create user with hashed password"""
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        role = validated_data.get('role', 'student')
        
        # If user signs up for club admin, keep them as student initially
        # They will be promoted to club_admin only after approval
        if role == 'club_admin':
            validated_data['role'] = 'student'  # Start as student
            validated_data['is_approved'] = False
            validated_data['is_verified'] = False
            # Generate verification token
            import uuid
            validated_data['verification_token'] = str(uuid.uuid4())
        
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for user profile updates"""
    
    class Meta:
        model = User
        fields = [
            'first_name', 'last_name', 'phone', 'bio', 
            'profile_picture', 'date_of_birth', 'department', 
            'year_of_study'
        ]


class PasswordChangeSerializer(serializers.Serializer):
    """Serializer for password change"""
    
    old_password = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    new_password = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Validate passwords"""
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                "new_password": "Password fields didn't match."
            })
        
        try:
            validate_password(attrs['new_password'])
        except ValidationError as e:
            raise serializers.ValidationError({"new_password": list(e.messages)})
        
        return attrs


class UserListSerializer(serializers.ModelSerializer):
    """Minimal user serializer for lists"""
    
    full_name = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'profile_picture', 'role']


class ClubAdminRequestSerializer(serializers.ModelSerializer):
    """Serializer for ClubAdminRequest model"""
    
    user_details = UserListSerializer(source='user', read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    club_email = serializers.EmailField(source='club.contact_email', read_only=True)
    
    class Meta:
        model = ClubAdminRequest
        fields = [
            'id', 'user', 'user_details', 'club', 'club_name', 'club_email',
            'status', 'requested_role', 'verification_token',
            'approved_by', 'approved_at', 'rejection_reason',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user_details', 'club_name', 'club_email',
            'verification_token',
            'approved_by', 'approved_at', 'created_at', 'updated_at'
        ]


class ClubAdminRequestCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating club admin requests"""
    
    class Meta:
        model = ClubAdminRequest
        fields = ['club', 'requested_role']
    
    def validate_club(self, value):
        """Ensure user doesn't have pending request for this club"""
        user = self.context['request'].user
        
        existing_request = ClubAdminRequest.objects.filter(
            user=user,
            club=value,
            status__in=['pending', 'verified']
        ).exists()
        
        if existing_request:
            raise serializers.ValidationError(
                "You already have a pending request for this club."
            )
        
        return value
    
    def validate_requested_role(self, value):
        """Validate requested role is allowed"""
        allowed_roles = ['coordinator', 'vice_president', 'president']
        if value not in allowed_roles:
            raise serializers.ValidationError(
                f"Invalid role. Must be one of: {', '.join(allowed_roles)}"
            )
        return value
    
    def create(self, validated_data):
        """Create request and send verification email"""
        import uuid
        from django.utils import timezone
        
        request = ClubAdminRequest.objects.create(
            user=self.context['request'].user,
            club=validated_data['club'],
            requested_role=validated_data.get('requested_role', 'coordinator'),
            status='pending',
            verification_token=str(uuid.uuid4())
        )
        
        # TODO: Send verification email to club's contact email
        # This will be implemented next
        
        return request

