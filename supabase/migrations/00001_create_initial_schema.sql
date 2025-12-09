/*
# Create Initial Schema for Face Recognition Attendance System

## 1. Plain English Explanation
This migration creates the foundational database structure for a face recognition attendance system. It includes:
- User profiles with admin role support (first user becomes admin automatically)
- Students table to store student information
- Attendance records table to track check-ins
- Storage bucket for face photos
- Necessary security policies

## 2. Table List & Column Descriptions

### profiles
- `id` (uuid, primary key, references auth.users): User ID
- `username` (text, unique, not null): Username for login
- `role` (user_role enum, default 'user'): User role (user/admin)
- `created_at` (timestamptz, default now()): Account creation timestamp

### students
- `id` (uuid, primary key): Student unique identifier
- `name` (text, not null): Student full name
- `class` (text, not null): Student class/grade
- `student_number` (text, unique, not null): Student ID number
- `admission_number` (text, unique, not null): Admission/exam number
- `photo_folder` (text): Storage path for face photos
- `model_accuracy` (numeric): Face recognition model accuracy (0-100)
- `created_at` (timestamptz, default now()): Registration timestamp
- `created_by` (uuid, references profiles): Admin who registered the student

### attendance_records
- `id` (uuid, primary key): Record unique identifier
- `student_id` (uuid, references students): Student reference
- `check_in_time` (timestamptz, default now()): Check-in timestamp
- `confidence` (numeric): Recognition confidence score (0-100)
- `created_by` (uuid, references profiles): Admin who recorded attendance

## 3. Security Changes
- RLS disabled on all tables (admin-only system, controlled by authentication)
- Storage bucket created with admin-only upload permissions
- First registered user automatically becomes admin

## 4. Notes
- System is admin-only, all operations require authentication
- Face photos stored in bucket named with APP_ID
- Model accuracy must be >= 80% for successful registration
*/

-- Create user role enum
CREATE TYPE user_role AS ENUM ('user', 'admin');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  role user_role DEFAULT 'user'::user_role NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  class text NOT NULL,
  student_number text UNIQUE NOT NULL,
  admission_number text UNIQUE NOT NULL,
  photo_folder text,
  model_accuracy numeric CHECK (model_accuracy >= 0 AND model_accuracy <= 100),
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES profiles(id)
);

-- Create attendance_records table
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  check_in_time timestamptz DEFAULT now(),
  confidence numeric CHECK (confidence >= 0 AND confidence <= 100),
  created_by uuid REFERENCES profiles(id)
);

-- Create indexes for better query performance
CREATE INDEX idx_students_class ON students(class);
CREATE INDEX idx_students_created_at ON students(created_at);
CREATE INDEX idx_attendance_student_id ON attendance_records(student_id);
CREATE INDEX idx_attendance_check_in_time ON attendance_records(check_in_time);

-- Create trigger function to auto-assign admin role to first user
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  INSERT INTO profiles (id, username, role)
  VALUES (
    NEW.id,
    SPLIT_PART(NEW.email, '@', 1),
    CASE WHEN user_count = 0 THEN 'admin'::user_role ELSE 'user'::user_role END
  );
  RETURN NEW;
END;
$$;

-- Create trigger to sync new users to profiles
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- Create storage bucket for face photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-8453n6ozwtfl_face_photos', 'app-8453n6ozwtfl_face_photos', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for face photos bucket
CREATE POLICY "Admins can upload face photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'app-8453n6ozwtfl_face_photos' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

CREATE POLICY "Admins can view face photos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'app-8453n6ozwtfl_face_photos' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

CREATE POLICY "Admins can delete face photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'app-8453n6ozwtfl_face_photos' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);
