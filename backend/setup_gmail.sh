#!/bin/bash

# Gmail Email Configuration Setup Script
# This script helps you configure Gmail SMTP for Campus Portal

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   Campus Portal - Gmail Email Configuration Setup         ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if .env file exists
ENV_FILE="backend/campus_portal/.env"

if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}✗ .env file not found!${NC}"
    echo "Creating .env file from template..."
    cp backend/campus_portal/.env.example "$ENV_FILE"
    echo -e "${GREEN}✓ .env file created${NC}"
fi

echo -e "${BLUE}Current Configuration:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Email: seshwanth@gmail.com"
echo "SMTP Host: smtp.gmail.com"
echo "SMTP Port: 587 (TLS)"
echo "OAuth Client ID: 706970521993-t0cncgnea4s20dplern4ajhbhrp4dp07.apps.googleusercontent.com"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo -e "${YELLOW}⚠ IMPORTANT: You need to generate a Gmail App Password${NC}"
echo ""
echo "Steps:"
echo "1. Go to: https://myaccount.google.com/apppasswords"
echo "2. Enable 2-Step Verification if not already enabled"
echo "3. Generate App Password for 'Mail' → 'Campus Portal'"
echo "4. Copy the 16-character password (remove spaces)"
echo ""

read -p "Have you generated the App Password? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    read -sp "Enter your Gmail App Password (16 characters, no spaces): " APP_PASSWORD
    echo ""
    
    if [ ${#APP_PASSWORD} -eq 16 ]; then
        # Update .env file
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            sed -i '' "s/EMAIL_HOST_PASSWORD=.*/EMAIL_HOST_PASSWORD=$APP_PASSWORD/" "$ENV_FILE"
        else
            # Linux
            sed -i "s/EMAIL_HOST_PASSWORD=.*/EMAIL_HOST_PASSWORD=$APP_PASSWORD/" "$ENV_FILE"
        fi
        
        echo -e "${GREEN}✓ App Password updated in .env file${NC}"
        echo ""
        
        echo -e "${BLUE}Testing email configuration...${NC}"
        cd backend/campus_portal
        python test_email.py
        
        if [ $? -eq 0 ]; then
            echo ""
            echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
            echo -e "${GREEN}║          ✓ Email configuration successful!                 ║${NC}"
            echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
            echo ""
            echo "You can now:"
            echo "  • Test club admin signup with email verification"
            echo "  • Receive real verification emails at seshwanth@gmail.com"
            echo ""
        else
            echo ""
            echo -e "${RED}✗ Email test failed${NC}"
            echo "Please check the error messages above and try again."
            echo ""
        fi
    else
        echo -e "${RED}✗ Invalid password length. App Password should be 16 characters.${NC}"
        echo "Please run this script again with the correct password."
    fi
else
    echo ""
    echo -e "${YELLOW}Please generate the App Password first:${NC}"
    echo "1. Visit: https://myaccount.google.com/apppasswords"
    echo "2. Generate App Password"
    echo "3. Run this script again"
    echo ""
    echo "OR manually update: $ENV_FILE"
    echo "Set: EMAIL_HOST_PASSWORD=your_app_password"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "For detailed instructions, see: backend/GMAIL_SETUP.md"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
