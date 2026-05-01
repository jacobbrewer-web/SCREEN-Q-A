import { useState, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export function useScreenCapture() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const startCapture = useCallback(async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
        },
        audio: false,
      });

      setStream(displayStream);
      setIsCapturing(true);

      if (videoRef.current) {
        videoRef.current.srcObject = displayStream;
      }

      // Handle user stopping screen share via browser controls
      displayStream.getVideoTracks()[0].onended = () => {
        stopCapture();
      };
    } catch (err) {
      console.error("Error capturing screen:", err);
      toast({
        title: "Screen Capture Failed",
        description: "Could not access your screen. Please ensure you granted permission.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopCapture = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      setIsCapturing(false);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  }, [stream]);

  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current || !isCapturing) return null;

    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Get base64 string
    const dataUrl = canvas.toDataURL("image/png");
    // Strip the "data:image/png;base64," prefix for the API
    const base64Data = dataUrl.replace(/^data:image\/(png|jpeg);base64,/, "");
    
    return base64Data;
  }, [isCapturing]);

  return {
    stream,
    videoRef,
    isCapturing,
    startCapture,
    stopCapture,
    captureFrame,
  };
}
