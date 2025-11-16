#!/bin/bash
# PostgreSQL Database Setup Script for Campus Portal
# Run this script to create the database and user for the Django backend

set -e  # Exit on any error

echo "🚀 Campus Portal - PostgreSQL Setup"
echo "===================================="
echo ""

# Database configuration
DB_NAME="campus_db"
DB_USER="campus_user"
DB_PASSWORD="campus_secure_pass_2025"  # Change this to a secure password!

echo "📋 Configuration:"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo "   Password: $DB_PASSWORD"
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed!"
    echo ""
    echo "Install options:"
    echo "  1. Homebrew (macOS): brew install postgresql@15"
    echo "  2. Docker: docker-compose up -d (use provided docker-compose.yml)"
    echo ""
    exit 1
fi

echo "✅ PostgreSQL is installed"

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "⚠️  PostgreSQL is not running. Starting it now..."
    brew services start postgresql@15 || brew services start postgresql
    sleep 3
fi

if pg_isready &> /dev/null; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ Failed to start PostgreSQL. Please start it manually."
    exit 1
fi

echo ""
echo "🔧 Creating database and user..."
echo ""

# Create database and user
psql postgres << EOF
-- Create user if not exists
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '$DB_USER') THEN
        CREATE ROLE $DB_USER WITH LOGIN PASSWORD '$DB_PASSWORD';
        ALTER ROLE $DB_USER CREATEDB;
        RAISE NOTICE 'User $DB_USER created successfully';
    ELSE
        RAISE NOTICE 'User $DB_USER already exists';
    END IF;
END
\$\$;

-- Create database if not exists
SELECT 'CREATE DATABASE $DB_NAME OWNER $DB_USER'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$DB_NAME')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;

\echo ''
\echo '✅ Database setup complete!'
\echo ''
\echo 'Connection details:'
\echo '  Database: $DB_NAME'
\echo '  User: $DB_USER'
\echo '  Host: 127.0.0.1'
\echo '  Port: 5432'
\echo ''
EOF

echo ""
echo "📝 Next steps:"
echo "   1. Update your .env file with these credentials:"
echo ""
echo "      DATABASE_NAME=$DB_NAME"
echo "      DATABASE_USER=$DB_USER"
echo "      DATABASE_PASSWORD=$DB_PASSWORD"
echo "      DATABASE_HOST=127.0.0.1"
echo "      DATABASE_PORT=5432"
echo ""
echo "   2. Run Django migrations:"
echo "      cd campus_portal"
echo "      source ../venv/bin/activate"
echo "      python manage.py migrate"
echo ""
echo "   3. Create superuser:"
echo "      python manage.py createsuperuser"
echo ""
echo "   4. Start Django server:"
echo "      python manage.py runserver"
echo ""
echo "🎉 Setup complete!"
