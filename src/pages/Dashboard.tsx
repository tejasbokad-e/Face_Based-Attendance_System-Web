import { useEffect, useState } from 'react';
import { attendanceApi, studentApi } from '@/db/api';
import type { AttendanceWithStudent, Student } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Download, Users, ClipboardCheck, TrendingUp } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import * as XLSX from 'xlsx';

export default function Dashboard() {
  const [todayAttendance, setTodayAttendance] = useState<AttendanceWithStudent[]>([]);
  const [allAttendance, setAllAttendance] = useState<AttendanceWithStudent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [todayData, allData, studentsData] = await Promise.all([
        attendanceApi.getTodayAttendance(),
        attendanceApi.getAllAttendance(),
        studentApi.getAllStudents(),
      ]);
      
      setTodayAttendance(todayData);
      setAllAttendance(allData);
      setStudents(studentsData);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = (data: AttendanceWithStudent[], filename: string) => {
    const exportData = data.map(record => ({
      'Name': record.student.name,
      'Class': record.student.class,
      'Student Number': record.student.student_number,
      'Admission Number': record.student.admission_number,
      'Check-in Time': new Date(record.check_in_time).toLocaleString(),
      'Confidence': record.confidence ? `${record.confidence.toFixed(1)}%` : 'N/A',
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
    
    const colWidths = [
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
      { wch: 18 },
      { wch: 20 },
      { wch: 12 },
    ];
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, filename);
    
    toast({
      title: 'Success',
      description: 'Attendance data exported successfully',
    });
  };

  const handleExportToday = () => {
    const today = new Date().toISOString().split('T')[0];
    exportToExcel(todayAttendance, `attendance_${today}.xlsx`);
  };

  const handleExportAll = () => {
    exportToExcel(allAttendance, `attendance_all.xlsx`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const avgAccuracy = students.length > 0
    ? students.reduce((sum, s) => sum + (s.model_accuracy || 0), 0) / students.length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Overview of attendance and student statistics
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered in system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayAttendance.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Check-ins recorded today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Model Accuracy</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgAccuracy.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all students
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>
            View and export attendance data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="today" className="space-y-4">
            <TabsList>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="all">All Records</TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="space-y-4">
              <div className="flex justify-end">
                <Button
                  onClick={handleExportToday}
                  disabled={todayAttendance.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Today
                </Button>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Student Number</TableHead>
                        <TableHead>Check-in Time</TableHead>
                        <TableHead>Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {todayAttendance.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No attendance records for today
                          </TableCell>
                        </TableRow>
                      ) : (
                        todayAttendance.map((record) => (
                          <TableRow key={record.id}>
                            <TableCell className="font-medium">{record.student.name}</TableCell>
                            <TableCell>{record.student.class}</TableCell>
                            <TableCell>{record.student.student_number}</TableCell>
                            <TableCell>
                              {new Date(record.check_in_time).toLocaleTimeString()}
                            </TableCell>
                            <TableCell>
                              {record.confidence ? `${record.confidence.toFixed(1)}%` : 'N/A'}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="all" className="space-y-4">
              <div className="flex justify-end">
                <Button
                  onClick={handleExportAll}
                  disabled={allAttendance.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export All
                </Button>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Student Number</TableHead>
                        <TableHead>Check-in Time</TableHead>
                        <TableHead>Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allAttendance.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No attendance records found
                          </TableCell>
                        </TableRow>
                      ) : (
                        allAttendance.slice(0, 50).map((record) => (
                          <TableRow key={record.id}>
                            <TableCell className="font-medium">{record.student.name}</TableCell>
                            <TableCell>{record.student.class}</TableCell>
                            <TableCell>{record.student.student_number}</TableCell>
                            <TableCell>
                              {new Date(record.check_in_time).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              {record.confidence ? `${record.confidence.toFixed(1)}%` : 'N/A'}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
              
              {allAttendance.length > 50 && (
                <p className="text-sm text-muted-foreground text-center">
                  Showing 50 of {allAttendance.length} records. Export to view all.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
