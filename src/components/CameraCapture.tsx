import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, StopCircle } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
  isCapturing: boolean;
  capturedCount: number;
  targetCount: number;
}

export default function CameraCapture({ 
  onCapture, 
  isCapturing, 
  capturedCount, 
  targetCount 
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isCapturing) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isCapturing]);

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
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        onCapture(blob);
      }
    }, 'image/jpeg', 0.95);
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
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
              {isCapturing && (
                <div className="absolute top-4 right-4 bg-background/90 px-3 py-1 rounded-full text-sm font-medium">
                  {capturedCount} / {targetCount}
                </div>
              )}
            </>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        {isCapturing && !error && (
          <div className="flex gap-2">
            <Button
              onClick={capturePhoto}
              className="flex-1"
              disabled={capturedCount >= targetCount}
            >
              <Camera className="h-4 w-4 mr-2" />
              Capture Photo
            </Button>
            {capturedCount >= targetCount && (
              <div className="flex items-center px-4 py-2 bg-primary/10 text-primary rounded-md text-sm font-medium">
                <StopCircle className="h-4 w-4 mr-2" />
                Complete
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
