#!/bin/bash

# Campus Portal Backend Test Runner
# This script runs all tests for the backend application

echo "================================================"
echo "   Campus Portal - Backend Test Suite"
echo "================================================"
echo ""

# Activate virtual environment
source venv/bin/activate

# Navigate to project directory
cd campus_portal

# Run tests with coverage
echo "Running all tests with coverage..."
echo ""

python manage.py test --verbosity=2

# Check exit code
if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "   ✅ All tests passed!"
    echo "================================================"
else
    echo ""
    echo "================================================"
    echo "   ❌ Some tests failed!"
    echo "================================================"
    exit 1
fi

echo ""
echo "Running specific test suites..."
echo ""

# Run individual app tests
echo "1. Testing Users App..."
python manage.py test apps.users --verbosity=1

echo ""
echo "2. Testing Clubs App..."
python manage.py test apps.clubs --verbosity=1

echo ""
echo "3. Testing Events App..."
python manage.py test apps.events --verbosity=1

echo ""
echo "4. Testing Notifications App..."
python manage.py test apps.notifications --verbosity=1

echo ""
echo "================================================"
echo "   Test Summary Complete"
echo "================================================"
