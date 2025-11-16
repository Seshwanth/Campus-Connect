from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, ClubAdminRequest


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin configuration for User model"""
    
    list_display = [
        'username', 'email', 'college_email', 'role', 
        'is_verified', 'is_approved', 'is_active', 'created_at'
    ]
    list_filter = [
        'role', 'is_verified', 'is_approved', 'is_active', 'is_staff', 
        'department', 'year_of_study'
    ]
    search_fields = ['username', 'email', 'college_email', 'first_name', 'last_name']
    ordering = ['-created_at']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {
            'fields': (
                'role', 'college_email', 'is_verified', 'is_approved',
                'verification_token', 'phone', 
                'bio', 'profile_picture', 'date_of_birth', 
                'department', 'year_of_study'
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Additional Info', {
            'fields': ('role', 'college_email', 'phone', 'department', 'year_of_study')
        }),
    )


@admin.register(ClubAdminRequest)
class ClubAdminRequestAdmin(admin.ModelAdmin):
    """Admin configuration for ClubAdminRequest model"""
    
    list_display = [
        'user', 'club', 'status', 'requested_role', 
        'approved_by', 'created_at'
    ]
    list_filter = ['status', 'requested_role', 'created_at']
    search_fields = ['user__username', 'user__email', 'club__name']
    readonly_fields = ['verification_token', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Request Information', {
            'fields': ('user', 'club', 'status', 'requested_role')
        }),
        ('Verification', {
            'fields': ('verification_token',)
        }),
        ('Approval', {
            'fields': ('approved_by', 'approved_at', 'rejection_reason')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


