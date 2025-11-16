"""
Quick script to fix event status and check registration availability
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_portal.settings')
django.setup()

from apps.events.models import Event
from django.utils import timezone

# Get all events
events = Event.objects.all()

print("=" * 60)
print("Current Events Status")
print("=" * 60)

for event in events:
    print(f"\nEvent ID: {event.id}")
    print(f"Title: {event.title}")
    print(f"Status: {event.status}")
    print(f"Start Time: {event.start_time}")
    print(f"End Time: {event.end_time}")
    print(f"Registration Start: {event.registration_start}")
    print(f"Registration End: {event.registration_end}")
    print(f"Is Registration Open: {event.is_registration_open}")
    print(f"Is Past Event: {event.is_past}")
    print(f"Is Full: {event.is_full}")
    print(f"Club: {event.club.name if event.club else 'No club'}")
    
    # Check what's blocking registration
    now = timezone.now()
    issues = []
    
    if event.status not in ['published', 'ongoing']:
        issues.append(f"Status is '{event.status}' (should be 'published' or 'ongoing')")
    
    if not event.is_registration_open:
        if event.start_time < now:
            issues.append("Event has already started")
        else:
            issues.append("Registration is closed based on registration dates")
    
    if event.is_full:
        issues.append("Event is full")
    
    if issues:
        print("\n⚠️  Registration Issues:")
        for issue in issues:
            print(f"   - {issue}")
    else:
        print("\n✅ Event is ready for registration")
    
    # Fix the event if needed
    if event.status == 'draft':
        print("\n🔧 Fixing: Setting status to 'published'")
        event.status = 'published'
        event.save()
        print("   ✅ Fixed!")

print("\n" + "=" * 60)
print("Done!")
print("=" * 60)
