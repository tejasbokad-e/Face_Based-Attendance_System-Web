Facial Recognition Attendance System Requirements Document
1. System Overview
1.1 System Name
Facial Recognition Attendance Management System

1.2 System Description
A full-stack website based on Next.js and Python that implements student attendance management through facial recognition technology. The system is restricted to administrator login only and supports student registration, model training, automatic attendance, data management, and export functions.

1.3 Technology Stack
Frontend: Next.js, ShadCN UI

Backend: Python

Database: SQL

Others: Facial recognition model, camera access

2. Core Functions
2.1 Administrator Login
The system only allows administrator accounts to log in and access

Unlogged-in users cannot access any functional pages

2.2 Student Registration and Model Training
Administrators can register new students, requiring the following information:

Name

Class

Student ID

Admission number

Other necessary information

During registration, capture student facial photos via camera:

Capture at least 30-50 photos for model training

Real-time display of camera preview

Photos stored in folders named by admission number (e.g., {admission_no})

After model training, perform accuracy verification:

Accuracy below 80%: Display error message, require re-registration

Accuracy at or above 80%: Allow successful registration

2.3 Attendance Check-in
Administrators can perform attendance via camera:

Real-time display of camera preview

Draw a box around detected faces

Display recognized student's name and student ID

Automatically record attendance time and date

2.4 Student List Management
Display list of all registered students with information including:

Name

Class

Student ID

Admission number

Provide filtering functions:

Filter by class

Filter by date

Other basic filtering conditions

2.5 Data Viewing and Export
Support viewing attendance data for the current day

Support exporting all attendance data to Excel table, including the following columns:

Name

Class

Student ID

Admission number

3. Data Storage
3.1 Database
Use SQL database to store student information and attendance records

3.2 File Storage
Student training photos stored in folders named by admission number

Create appropriate folder structure as needed

4. Design Style
Use ShadCN UI component library

Overall style: Minimalist, clean modern

Color scheme: Primarily neutral colors (white, light gray, dark gray), with minimal brand colors for emphasis

Layout: Card-based layout with clear content hierarchy

Visual details: Moderate rounded corners, soft shadows, clear borders, maintaining visual consistency