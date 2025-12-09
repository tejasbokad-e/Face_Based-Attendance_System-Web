# Face Recognition Attendance System - User Guide

## Overview
The Face Recognition Attendance System is a comprehensive web application designed to manage student attendance using face recognition technology. The system provides a clean, minimalist interface for administrators to register students, capture face photos, perform attendance check-ins, and manage attendance records.

## Key Features

### 1. **Secure Admin Access**
- Admin-only system with username/password authentication
- First registered user automatically becomes admin
- Role-based access control

### 2. **Student Registration**
- Complete student information management
- Face photo capture (30-50 photos per student)
- Automatic model training with accuracy validation
- Minimum 80% accuracy requirement for successful registration

### 3. **Face Recognition Check-in**
- Real-time camera feed for face detection
- Visual bounding box around recognized faces
- Display student information upon recognition
- Confidence score tracking

### 4. **Student Management**
- View all registered students
- Filter by class
- Search by name, student number, or admission number
- Delete students with automatic photo cleanup

### 5. **Attendance Tracking**
- Dashboard with key statistics
- Today's attendance view
- Complete attendance history
- Export to Excel functionality

### 6. **Admin Panel**
- User management
- Role assignment
- System statistics

## Getting Started

### First Time Setup

1. **Create Admin Account**
   - Navigate to the login page
   - Click on "Sign Up" tab
   - Enter a username (letters, numbers, and underscores only)
   - Enter a password (minimum 6 characters)
   - Click "Sign Up"
   - The first user automatically becomes admin

2. **Sign In**
   - Enter your username and password
   - Click "Sign In"
   - You'll be redirected to the dashboard

### Registering Students

1. **Navigate to Register Student**
   - Click "Register Student" in the sidebar
   - Or use the button on the Students page

2. **Fill Student Information**
   - Name: Student's full name
   - Class: Student's class/grade
   - Student Number: Unique student identifier
   - Admission Number: Admission/exam number
   - Click "Continue to Photo Capture"

3. **Capture Face Photos**
   - Allow camera access when prompted
   - Position the student's face in the camera view
   - Click "Capture Photo" repeatedly
   - Capture 30-50 photos from different angles
   - Click "Start Training" when done

4. **Model Training**
   - System automatically uploads photos
   - Trains face recognition model
   - Validates accuracy
   - If accuracy < 80%: Registration fails, try again
   - If accuracy ≥ 80%: Registration succeeds

### Recording Attendance

1. **Navigate to Check-in**
   - Click "Check-in" in the sidebar

2. **Start Scanner**
   - Click "Start Scanner"
   - Allow camera access when prompted

3. **Recognize Students**
   - Position student's face in camera view
   - System automatically detects and recognizes faces
   - Green bounding box appears with student info
   - Confidence score displayed

4. **Confirm Check-in**
   - Click "Confirm Check-in" when student is recognized
   - Attendance record is saved
   - Continue with next student

### Managing Students

1. **View Students**
   - Click "Students" in the sidebar
   - View complete list of registered students

2. **Search and Filter**
   - Use search bar to find students by name, number, or admission number
   - Use class filter dropdown to filter by class

3. **Delete Students**
   - Click trash icon next to student
   - Confirm deletion
   - Student and all photos are permanently deleted

### Viewing Attendance Data

1. **Dashboard Overview**
   - View total students
   - View today's attendance count
   - View average model accuracy

2. **Attendance Records**
   - Switch between "Today" and "All Records" tabs
   - View detailed attendance information
   - See check-in times and confidence scores

3. **Export to Excel**
   - Click "Export Today" for today's records
   - Click "Export All" for complete history
   - Excel file downloads automatically
   - Includes: Name, Class, Student Number, Admission Number, Check-in Time, Confidence

### Admin Panel

1. **User Management**
   - View all registered users
   - Change user roles (User/Admin)
   - View user creation dates

2. **System Information**
   - Total users count
   - Admin users count

## Tips for Best Results

### Photo Capture
- Ensure good lighting
- Capture from multiple angles
- Include different facial expressions
- Avoid obstructions (glasses, masks)
- Maintain consistent distance from camera

### Face Recognition
- Ensure adequate lighting during check-in
- Position face clearly in camera view
- Avoid multiple faces in frame
- Wait for recognition before moving

### System Management
- Regularly export attendance data
- Review model accuracy for each student
- Re-register students with low accuracy
- Maintain at least one admin user

## Technical Notes

### Face Recognition
The current implementation uses simulated face recognition for demonstration purposes. In a production environment, this would be replaced with actual face recognition algorithms using a Python backend with libraries like:
- OpenCV for face detection
- dlib or face_recognition for face recognition
- TensorFlow/PyTorch for deep learning models

### Data Storage
- Student information: Supabase PostgreSQL database
- Face photos: Supabase Storage
- Attendance records: Supabase PostgreSQL database

### Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge
- Requires camera access permissions

## Troubleshooting

### Camera Not Working
- Check browser permissions
- Ensure camera is not in use by another application
- Try refreshing the page
- Check if HTTPS is enabled

### Registration Fails
- Ensure at least 30 photos captured
- Check lighting conditions
- Try capturing more varied angles
- Re-register with better quality photos

### Cannot Login
- Verify username and password
- Check for typos
- Ensure account was created successfully
- Contact admin for role assignment

### Export Not Working
- Check browser download settings
- Ensure pop-ups are not blocked
- Try a different browser
- Check available disk space

## Support

For technical issues or questions:
1. Check this user guide
2. Review system logs
3. Contact system administrator
4. Check browser console for errors

## Security Best Practices

1. **Password Security**
   - Use strong passwords (8+ characters)
   - Include letters, numbers, and symbols
   - Don't share passwords
   - Change passwords regularly

2. **Access Control**
   - Limit admin access to trusted users
   - Review user roles regularly
   - Remove inactive users

3. **Data Protection**
   - Regular backups of attendance data
   - Secure storage of exported files
   - Follow data privacy regulations
   - Limit access to sensitive information
