# 📧 Gmail Email Verification - Quick Start

## ✅ What's Been Configured

1. **Email Settings Updated**

   - Django configured to use Gmail SMTP
   - Email address: `seshwanth@gmail.com`
   - SMTP host: `smtp.gmail.com`
   - Port: 587 (TLS)

2. **Environment File Created**

   - Location: `/backend/campus_portal/.env`
   - Contains all email configuration variables

3. **Google OAuth Client ID Added**
   - Client ID: `706970521993-t0cncgnea4s20dplern4ajhbhrp4dp07.apps.googleusercontent.com`
   - Stored in settings for future use

## 🚀 Next Steps (REQUIRED)

### Step 1: Generate Gmail App Password

**You MUST do this for emails to work!**

1. Go to: https://myaccount.google.com/apppasswords
2. If you don't see this page, first enable 2-Step Verification at: https://myaccount.google.com/security
3. Select:
   - App: **Mail**
   - Device: **Other (Custom)** → type "Campus Portal"
4. Click **Generate**
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

### Step 2: Update .env File

1. Open: `/backend/campus_portal/.env`
2. Find: `EMAIL_HOST_PASSWORD=your_app_password_here`
3. Replace with your App Password (remove spaces): `EMAIL_HOST_PASSWORD=abcdefghijklmnop`
4. Save the file

### Step 3: Test Email Configuration

Run this test script:

```bash
cd backend/campus_portal
python test_email.py
```

Expected output:

```
✅ Email sent successfully!
✅ Check your inbox at: seshwanth@gmail.com
```

If successful, check your Gmail inbox for the test email!

## 📝 What Works Now

Once you complete the steps above, these features will send real emails:

### 1. Club Admin Email Verification

```
User signs up → Selects "Club Admin" → Email sent to seshwanth@gmail.com
```

### 2. Existing Student Requests Club Admin

```
Student clicks "Become Club Admin" → Email sent with verification link
```

### 3. Email Contains

- Verification link (e.g., `http://localhost:3000/verify-email?token=...`)
- Instructional message
- Professional formatting

## 🧪 Test the Full Flow

### Test 1: Club Admin Signup

```bash
# 1. Make sure Django server is running
cd backend/campus_portal
python manage.py runserver

# 2. Go to signup page
open http://localhost:3000/signup

# 3. Fill form with:
# - Role: Club Admin
# - College Email: anything@college.edu
# - Personal Email: seshwanth@gmail.com

# 4. Submit and check Gmail inbox!
```

### Test 2: Student Becomes Club Admin

```bash
# 1. Login as existing student
# 2. Click "Become Club Admin" button
# 3. Select a club
# 4. Check Gmail for verification email
```

## 📂 Files Modified/Created

1. ✅ `/backend/campus_portal/.env` - Email credentials
2. ✅ `/backend/campus_portal/campus_portal/settings.py` - SMTP configuration
3. ✅ `/backend/GMAIL_SETUP.md` - Detailed setup guide
4. ✅ `/backend/campus_portal/test_email.py` - Test script
5. ✅ `/backend/EMAIL_SETUP.md` - This file

## 🔧 Troubleshooting

### "Authentication failed"

- Generate a fresh App Password
- Make sure 2-Step Verification is enabled
- Copy password WITHOUT spaces
- Restart Django server

### "Connection timeout"

- Check firewall/antivirus settings
- Ensure port 587 is not blocked
- Try using your phone's hotspot to test

### Email not received

- Check Spam/Junk folder
- Verify email address in .env is correct
- Look at Django console for errors

## 🔐 Security Notes

- ⚠️ Never commit `.env` file to Git (already in .gitignore)
- ⚠️ App Password = regular password security level
- ⚠️ Revoke App Password if compromised

## 📞 Quick Commands Reference

```bash
# Test email sending
cd backend/campus_portal
python test_email.py

# Check if .env is loaded correctly
python manage.py shell
>>> from django.conf import settings
>>> print(settings.EMAIL_HOST_USER)
seshwanth@gmail.com

# Send test email via Django shell
python manage.py shell
>>> from django.core.mail import send_mail
>>> send_mail('Test', 'Message', 'seshwanth@gmail.com', ['seshwanth@gmail.com'])

# Check email in logs (if console backend)
# Emails will print in terminal where runserver is running
```

## ✨ Summary

**Current Status**: 🟡 Configured, awaiting App Password

**Action Required**:

1. Generate Gmail App Password → https://myaccount.google.com/apppasswords
2. Update .env file with the password
3. Run `python test_email.py`
4. Test club admin signup flow

**After Setup**: 🟢 Ready to send verification emails!

---

**Need Help?** Check `/backend/GMAIL_SETUP.md` for detailed instructions.
