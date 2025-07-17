-- Add is_admin field to users table
ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT false;

-- Create index for admin queries
CREATE INDEX idx_users_is_admin ON users(is_admin);

-- Add trigger for is_admin field
CREATE TRIGGER update_users_updated_at_is_admin
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column(); 