import { supabase } from './supabase';
import type { Student, AttendanceRecord, AttendanceWithStudent, Profile } from '@/types/types';

export const profileApi = {
  async getCurrentProfile(): Promise<Profile | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getAllProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async updateUserRole(userId: string, role: 'user' | 'admin'): Promise<void> {
    const { error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', userId);

    if (error) throw error;
  }
};

export const studentApi = {
  async createStudent(student: Omit<Student, 'id' | 'created_at' | 'created_by'>): Promise<Student> {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('students')
      .insert({
        ...student,
        created_by: user?.id
      })
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error('Failed to create student');
    return data;
  },

  async getAllStudents(): Promise<Student[]> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getStudentsByClass(className: string): Promise<Student[]> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('class', className)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getStudentById(id: string): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student> {
    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error('Failed to update student');
    return data;
  },

  async deleteStudent(id: string): Promise<void> {
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getUniqueClasses(): Promise<string[]> {
    const { data, error } = await supabase
      .from('students')
      .select('class')
      .order('class', { ascending: true });

    if (error) throw error;
    
    const classes = Array.isArray(data) ? data.map(item => item.class) : [];
    return [...new Set(classes)];
  }
};

export const attendanceApi = {
  async createAttendance(studentId: string, confidence: number): Promise<AttendanceRecord> {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('attendance_records')
      .insert({
        student_id: studentId,
        confidence,
        created_by: user?.id
      })
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error('Failed to create attendance record');
    return data;
  },

  async getTodayAttendance(): Promise<AttendanceWithStudent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data, error } = await supabase
      .from('attendance_records')
      .select(`
        *,
        student:students(*)
      `)
      .gte('check_in_time', today.toISOString())
      .order('check_in_time', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getAllAttendance(): Promise<AttendanceWithStudent[]> {
    const { data, error } = await supabase
      .from('attendance_records')
      .select(`
        *,
        student:students(*)
      `)
      .order('check_in_time', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getAttendanceByDateRange(startDate: Date, endDate: Date): Promise<AttendanceWithStudent[]> {
    const { data, error } = await supabase
      .from('attendance_records')
      .select(`
        *,
        student:students(*)
      `)
      .gte('check_in_time', startDate.toISOString())
      .lte('check_in_time', endDate.toISOString())
      .order('check_in_time', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getAttendanceByStudent(studentId: string): Promise<AttendanceRecord[]> {
    const { data, error } = await supabase
      .from('attendance_records')
      .select('*')
      .eq('student_id', studentId)
      .order('check_in_time', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async deleteAttendance(id: string): Promise<void> {
    const { error } = await supabase
      .from('attendance_records')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};

export const storageApi = {
  async uploadFacePhoto(file: File, admissionNumber: string, index: number): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${admissionNumber}/photo_${index}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('app-8453n6ozwtfl_face_photos')
      .upload(fileName, file, {
        upsert: true
      });

    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage
      .from('app-8453n6ozwtfl_face_photos')
      .getPublicUrl(fileName);

    return publicUrl;
  },

  async deleteFacePhotos(admissionNumber: string): Promise<void> {
    const { data: files } = await supabase.storage
      .from('app-8453n6ozwtfl_face_photos')
      .list(admissionNumber);

    if (files && files.length > 0) {
      const filePaths = files.map(file => `${admissionNumber}/${file.name}`);
      const { error } = await supabase.storage
        .from('app-8453n6ozwtfl_face_photos')
        .remove(filePaths);

      if (error) throw error;
    }
  }
};
