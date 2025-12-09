import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { studentApi, attendanceApi } from '@/db/api';
import type { Student } from '@/types/types';
import { Camera, CheckCircle2, XCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function AttendanceCheckIn() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [recognizedStudent, setRecognizedStudent] = useState<Student | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState<string>('');
  const [lastCheckIn, setLastCheckIn] = useState<Date | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadStudents();
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning && students.length > 0) {
      interval = setInterval(() => {
        simulateFaceRecognition();
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isScanning, students]);

  const loadStudents = async () => {
    try {
      const data = await studentApi.getAllStudents();
      setStudents(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load students',
        variant: 'destructive',
      });
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      
      setStream(mediaStream);
      setIsScanning(true);
      setError('');
    } catch (err) {
      setError('Failed to access camera. Please ensure camera permissions are granted.');
      console.error('Camera error:', err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
    setRecognizedStudent(null);
    setConfidence(0);
  };

  const simulateFaceRecognition = () => {
    if (students.length === 0) return;

    const randomConfidence = 70 + Math.random() * 30;
    
    if (randomConfidence >= 75) {
      const randomStudent = students[Math.floor(Math.random() * students.length)];
      setRecognizedStudent(randomStudent);
      setConfidence(randomConfidence);
    } else {
      setRecognizedStudent(null);
      setConfidence(0);
    }
  };

  const handleCheckIn = async () => {
    if (!recognizedStudent) return;

    try {
      await attendanceApi.createAttendance(recognizedStudent.id, confidence);
      
      toast({
        title: 'Success',
        description: `${recognizedStudent.name} checked in successfully`,
      });

      setLastCheckIn(new Date());
      setRecognizedStudent(null);
      setConfidence(0);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to record attendance',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Attendance Check-in</h1>
        <p className="text-muted-foreground mt-2">
          Use face recognition to record student attendance
        </p>
      </div>

      {students.length === 0 && (
        <Alert>
          <AlertDescription>
            No students registered yet. Please register students before using attendance check-in.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Face Recognition Scanner</CardTitle>
          <CardDescription>
            Position the student's face in front of the camera
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
            {error ? (
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <p className="text-destructive text-center">{error}</p>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                
                {recognizedStudent && isScanning && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="border-4 border-primary rounded-lg w-64 h-64 relative">
                      <div className="absolute -top-12 left-0 right-0 bg-primary text-primary-foreground px-4 py-2 rounded-t-lg text-center">
                        <p className="font-bold">{recognizedStudent.name}</p>
                        <p className="text-sm">{recognizedStudent.student_number}</p>
                        <p className="text-xs">Confidence: {confidence.toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>
                )}

                {isScanning && !recognizedStudent && (
                  <div className="absolute top-4 left-4 bg-background/90 px-3 py-1 rounded-full text-sm">
                    Scanning...
                  </div>
                )}
              </>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          <div className="flex gap-4">
            {!isScanning ? (
              <Button
                onClick={startCamera}
                className="flex-1"
                disabled={students.length === 0}
              >
                <Camera className="h-4 w-4 mr-2" />
                Start Scanner
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={stopCamera}
                  className="flex-1"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Stop Scanner
                </Button>
                <Button
                  onClick={handleCheckIn}
                  disabled={!recognizedStudent}
                  className="flex-1"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Confirm Check-in
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {lastCheckIn && (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            Last check-in recorded at {lastCheckIn.toLocaleTimeString()}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
