"""
Test email configuration script
Run this to verify Gmail SMTP is working correctly
"""
import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_portal.settings')
django.setup()

from django.core.mail import send_mail
from django.conf import settings

def test_email():
    print("=" * 60)
    print("Testing Email Configuration")
    print("=" * 60)
    print(f"Email Backend: {settings.EMAIL_BACKEND}")
    print(f"SMTP Host: {settings.EMAIL_HOST}")
    print(f"SMTP Port: {settings.EMAIL_PORT}")
    print(f"Use TLS: {settings.EMAIL_USE_TLS}")
    print(f"From Email: {settings.EMAIL_HOST_USER}")
    print("=" * 60)
    
    try:
        print("\nSending test email...")
        send_mail(
            subject='🎓 Campus Portal - Email Configuration Test',
            message='This is a test email from Campus Portal.\n\nIf you received this, your Gmail SMTP configuration is working correctly!\n\nBest regards,\nCampus Portal Team',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.EMAIL_HOST_USER],
            fail_silently=False,
        )
        print("✅ Email sent successfully!")
        print(f"✅ Check your inbox at: {settings.EMAIL_HOST_USER}")
        print("\n" + "=" * 60)
        print("SUCCESS! Email configuration is working.")
        print("=" * 60)
        return True
        
    except Exception as e:
        print("❌ Failed to send email!")
        print(f"❌ Error: {str(e)}")
        print("\n" + "=" * 60)
        print("TROUBLESHOOTING STEPS:")
        print("=" * 60)
        print("1. Make sure you've generated a Gmail App Password")
        print("   Visit: https://myaccount.google.com/apppasswords")
        print("\n2. Update the .env file with your App Password:")
        print("   EMAIL_HOST_PASSWORD=your_16_character_app_password")
        print("\n3. Ensure 2-Step Verification is enabled on your Google Account")
        print("\n4. Restart the Django server after updating .env")
        print("=" * 60)
        return False

if __name__ == '__main__':
    test_email()
