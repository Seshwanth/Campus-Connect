from django.contrib import admin
from .models import Event, Registration, EventFeedback


class RegistrationInline(admin.TabularInline):
    """Inline admin for event registrations"""
    model = Registration
    extra = 0
    raw_id_fields = ['user']
    readonly_fields = ['registered_at', 'check_in_code', 'check_in_time']


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    """Admin configuration for Event model"""
    
    list_display = [
        'title', 'club', 'category', 'status', 'start_time', 
        'registered_count', 'is_featured', 'created_at'
    ]
    list_filter = [
        'category', 'status', 'is_featured', 'requires_approval', 
        'start_time', 'created_at'
    ]
    search_fields = ['title', 'description', 'location', 'club__name']
    prepopulated_fields = {'slug': ('title',)}
    ordering = ['-start_time']
    date_hierarchy = 'start_time'
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('title', 'slug', 'description', 'category', 'status')
        }),
        ('Organization', {
            'fields': ('club', 'organizer')
        }),
        ('Location & Time', {
            'fields': (
                'location', 'venue_details', 'start_time', 'end_time'
            )
        }),
        ('Registration', {
            'fields': (
                'registration_start', 'registration_end', 
                'max_participants', 'requires_approval'
            )
        }),
        ('Media & Links', {
            'fields': ('banner', 'event_link', 'tags')
        }),
        ('Settings', {
            'fields': ('is_featured',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']
    inlines = [RegistrationInline]


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    """Admin configuration for Registration model"""
    
    list_display = [
        'user', 'event', 'status', 'checked_in', 
        'registered_at', 'check_in_time'
    ]
    list_filter = ['status', 'checked_in', 'registered_at']
    search_fields = ['user__username', 'event__title']
    ordering = ['-registered_at']
    date_hierarchy = 'registered_at'
    
    fieldsets = (
        ('Registration Info', {
            'fields': ('user', 'event', 'status', 'notes')
        }),
        ('Check-in', {
            'fields': ('checked_in', 'check_in_time', 'check_in_code')
        }),
        ('Timestamps', {
            'fields': ('registered_at',),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['registered_at', 'check_in_code', 'check_in_time']
    
    actions = ['confirm_registrations', 'reject_registrations', 'check_in_users']
    
    def confirm_registrations(self, request, queryset):
        """Bulk confirm registrations"""
        count = queryset.update(status='confirmed')
        self.message_user(request, f'{count} registration(s) confirmed')
    confirm_registrations.short_description = 'Confirm selected registrations'
    
    def reject_registrations(self, request, queryset):
        """Bulk reject registrations"""
        count = queryset.update(status='rejected')
        self.message_user(request, f'{count} registration(s) rejected')
    reject_registrations.short_description = 'Reject selected registrations'
    
    def check_in_users(self, request, queryset):
        """Bulk check in users"""
        from django.utils import timezone
        count = queryset.filter(status='confirmed').update(
            checked_in=True,
            check_in_time=timezone.now()
        )
        self.message_user(request, f'{count} user(s) checked in')
    check_in_users.short_description = 'Check in selected users'


@admin.register(EventFeedback)
class EventFeedbackAdmin(admin.ModelAdmin):
    """Admin configuration for Event Feedback"""
    
    list_display = ['event', 'user', 'rating', 'created_at']
    list_filter = ['rating', 'created_at']
    search_fields = ['event__title', 'user__username', 'comment']
    ordering = ['-created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        (None, {
            'fields': ('event', 'user', 'rating', 'comment')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']

