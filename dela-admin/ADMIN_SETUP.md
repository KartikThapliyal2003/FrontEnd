# Admin Panel Setup Guide

## Database Setup

### 1. Add Admin Field to Users Table

Run the following SQL migration to add the `is_admin` field to your users table:

```sql
-- Add is_admin field to users table
ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT false;

-- Create index for admin queries
CREATE INDEX idx_users_is_admin ON users(is_admin);

-- Add trigger for is_admin field
CREATE TRIGGER update_users_updated_at_is_admin
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

### 2. Grant Admin Access

To grant admin access to a user, update their record in the database:

```sql
-- Replace 'phone_number' with the actual phone number (with country code)
UPDATE users 
SET is_admin = true 
WHERE phone = '+91phone_number';
```

## Authentication Flow

### Phone OTP Authentication

1. **Login Page** (`/auth/login`): Users enter their phone number
2. **OTP Verification** (`/auth/verify`): Users enter the 6-digit OTP
3. **Admin Check**: System verifies if the user has `is_admin = true`
4. **Dashboard Access**: If admin, redirected to `/dashboard`

### Security Features

- **Admin-only routes**: All admin pages check for `is_admin` flag
- **Automatic logout**: Non-admin users are signed out and redirected
- **Middleware protection**: Server-side admin checks on all protected routes

## Dashboard Features

### Overview Stats
- Active trips count
- Today's completed trips
- Online drivers count
- Today's revenue

### Quick Actions
- User Management
- Driver Management
- Trip History
- Pricing Management
- System Settings

### Real-time Updates
- Live stats updates via Supabase real-time subscriptions
- Trip chart with period selection (week/month/year)

## Environment Variables

Make sure you have the following environment variables set:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Testing Admin Access

1. Create a user account with phone number
2. Grant admin access using the SQL command above
3. Login with the phone number
4. Verify OTP
5. Should be redirected to dashboard

## Troubleshooting

### Admin Check Fails
- Verify the phone number format matches exactly (with country code)
- Check if `is_admin` field exists in users table
- Ensure the user record exists in the database

### OTP Issues
- Check Supabase phone authentication settings
- Verify phone number format (+91XXXXXXXXXX)
- Check Supabase logs for authentication errors

### Real-time Updates Not Working
- Verify Supabase real-time is enabled
- Check database triggers are properly set up
- Ensure proper table permissions 