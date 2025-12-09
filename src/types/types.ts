export type UserRole = 'user' | 'admin';

export interface Profile {
  id: string;
  username: string;
  role: UserRole;
  created_at: string;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  student_number: string;
  admission_number: string;
  photo_folder: string | null;
  model_accuracy: number | null;
  created_at: string;
  created_by: string | null;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  check_in_time: string;
  confidence: number | null;
  created_by: string | null;
}

export interface AttendanceWithStudent extends AttendanceRecord {
  student: Student;
}

export interface StudentFormData {
  name: string;
  class: string;
  student_number: string;
  admission_number: string;
}
