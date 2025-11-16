from django.contrib import admin
from .models import Club, Membership, ClubAnnouncement


class MembershipInline(admin.TabularInline):
    """Inline admin for club memberships"""
    model = Membership
    extra = 0
    raw_id_fields = ['user']


@admin.register(Club)
class ClubAdmin(admin.ModelAdmin):
    """Admin configuration for Club model"""
    
    list_display = [
        'name', 'category', 'admin', 'member_count', 
        'is_active', 'created_at'
    ]
    list_filter = ['category', 'is_active', 'created_at']
    search_fields = ['name', 'description', 'admin__username']
    prepopulated_fields = {'slug': ('name',)}
    ordering = ['name']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('name', 'slug', 'description', 'category')
        }),
        ('Images', {
            'fields': ('logo', 'cover_image')
        }),
        ('Administration', {
            'fields': ('admin', 'is_active')
        }),
        ('Contact', {
            'fields': ('email', 'website', 'founded_date')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']
    inlines = [MembershipInline]


@admin.register(Membership)
class MembershipAdmin(admin.ModelAdmin):
    """Admin configuration for Membership model"""
    
    list_display = ['user', 'club', 'role', 'is_active', 'joined_at']
    list_filter = ['role', 'is_active', 'joined_at']
    search_fields = ['user__username', 'club__name']
    ordering = ['-joined_at']
    date_hierarchy = 'joined_at'
    
    fieldsets = (
        (None, {
            'fields': ('user', 'club', 'role', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('joined_at',),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['joined_at']


@admin.register(ClubAnnouncement)
class ClubAnnouncementAdmin(admin.ModelAdmin):
    """Admin configuration for Club Announcements"""
    
    list_display = ['title', 'club', 'posted_by', 'is_pinned', 'created_at']
    list_filter = ['is_pinned', 'created_at', 'club']
    search_fields = ['title', 'content', 'club__name']
    ordering = ['-is_pinned', '-created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        (None, {
            'fields': ('club', 'title', 'content', 'posted_by', 'is_pinned')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']

