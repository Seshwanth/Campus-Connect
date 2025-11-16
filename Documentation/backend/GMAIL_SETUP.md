# Gmail Email Configuration Setup Guide

## Overview

The Campus Portal is now configured to send verification emails using Gmail SMTP.

## Configuration Details

- **Email Address**: seshwanth@gmail.com
- **SMTP Server**: smtp.gmail.com
- **Port**: 587 (TLS)
- **Google OAuth Client ID**: 706970521993-t0cncgnea4s20dplern4ajhbhrp4dp07.apps.googleusercontent.com

## Required: Generate Gmail App Password

Since Google no longer allows "less secure app access," you need to create an **App Password** for Django to send emails through Gmail.

### Step-by-Step Instructions:

1. **Enable 2-Step Verification** (if not already enabled)

   - Go to: https://myaccount.google.com/security
   - Under "How you sign in to Google", click on "2-Step Verification"
   - Follow the prompts to enable it

2. **Generate App Password**

   - Go to: https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords
   - Select app: "Mail"
   - Select device: "Other (Custom name)" → type "Campus Portal"
   - Click "Generate"
   - Google will show you a 16-character password (e.g., "abcd efgh ijkl mnop")

3. **Update the .env File**

   - Open: `/backend/campus_portal/.env`
   - Find the line: `EMAIL_HOST_PASSWORD=your_app_password_here`
   - Replace with: `EMAIL_HOST_PASSWORD=abcdefghijklmnop` (remove spaces)
   - Save the file

4. **Restart Django Server**
   ```bash
   cd backend/campus_portal
   python manage.py runserver
   ```

## Testing Email Verification

### Test 1: Club Admin Signup

1. Go to: http://localhost:3000/signup
2. Fill in the form and select "Club Admin" role
3. Submit the form
4. Check the email inbox at seshwanth@gmail.com
5. You should receive a verification email with a link
6. Click the link to verify

### Test 2: Become Club Admin (Existing Student)

1. Log in as a student
2. Go to dashboard and click "Become Club Admin"
3. Select a club and submit
4. Check email for verification link

### Test 3: Manual Test via Django Shell

```bash
cd backend/campus_portal
python manage.py shell
```

Then run:

```python
from django.core.mail import send_mail

send_mail(
    'Test Email from Campus Portal',
    'This is a test email to verify Gmail SMTP configuration.',
    'seshwanth@gmail.com',
    ['seshwanth@gmail.com'],
    fail_silently=False,
)
```

If configured correctly, you'll see:

- Email sent successfully
- Email appears in seshwanth@gmail.com inbox

If there's an error, it will show authentication issues.

## Email Templates

The system sends emails for:

1. **Club Admin Verification Email**

   - Subject: "Verify your email to become a Club Admin"
   - Contains verification link
   - Sent from: seshwanth@gmail.com

2. **Account Notifications** (future)
   - Event approvals
   - Club membership updates
   - System announcements

## Troubleshooting

### Common Issues:

1. **Authentication Failed**

   - Make sure 2-Step Verification is enabled
   - Generate a fresh App Password
   - Copy the password without spaces
   - Restart Django server after updating .env

2. **Connection Timeout**

   - Check firewall settings
   - Ensure port 587 is not blocked
   - Try port 465 with EMAIL_USE_SSL=True instead of TLS

3. **Email Not Received**

   - Check Spam/Junk folder
   - Verify email address is correct
   - Check Django logs for errors
   - Ensure FRONTEND_URL is set correctly in .env

4. **"Less Secure App" Error**
   - You MUST use App Passwords (not regular password)
   - App Passwords only work with 2-Step Verification enabled

## Environment Variables Summary

Located in: `/backend/campus_portal/.env`

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=seshwanth@gmail.com
EMAIL_HOST_PASSWORD=<your_16_character_app_password>
DEFAULT_FROM_EMAIL=seshwanth@gmail.com
FRONTEND_URL=http://localhost:3000
```

## Security Notes

1. **Never commit .env file to Git**

   - Already in .gitignore
   - Contains sensitive credentials

2. **App Password Security**

   - Treat it like a regular password
   - Don't share it
   - Revoke and regenerate if compromised

3. **Production Considerations**
   - Use environment variables on server
   - Consider using dedicated email service (SendGrid, Mailgun)
   - Set up SPF and DKIM records for deliverability

## Next Steps

1. ✅ Generate App Password from Google Account
2. ✅ Update EMAIL_HOST_PASSWORD in .env file
3. ✅ Restart Django server
4. ✅ Test email sending with Django shell
5. ✅ Test club admin signup flow
6. ✅ Check email inbox for verification email

## Support

If emails are not sending:

1. Check Django server console for error messages
2. Verify .env file has correct App Password (no spaces)
3. Ensure 2-Step Verification is enabled on Google Account
4. Try generating a new App Password
5. Check Django logs: `python manage.py runserver` output

---

**Last Updated**: November 8, 2025
**Email**: seshwanth@gmail.com
**Status**: Configured, awaiting App Password setup
