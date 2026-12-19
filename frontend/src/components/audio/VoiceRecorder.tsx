import { useState, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VoiceRecorderProps {
  onRecordingComplete?: (audioUrl: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  showPlayback?: boolean;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export const VoiceRecorder = ({ 
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  showPlayback = true,
  className = "",
  size = "default"
}: VoiceRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
        onRecordingComplete?.(audioUrl);
        console.log('Recording completed:', audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      onRecordingStart?.();
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      onRecordingStop?.();
    }
  };

  const deleteRecording = () => {
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
      setRecordedAudioUrl(null);
    }
  };

  const buttonSize = size === "sm" ? "sm" : size === "lg" ? "lg" : "default";
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-6 w-6";
  const buttonClass = size === "lg" ? "w-16 h-16 rounded-full p-0" : "";

  return (
    <div className={className}>
      <div className="flex items-center justify-center">
        <Button
          size={buttonSize}
          variant={isRecording ? "destructive" : "default"}
          onClick={isRecording ? stopRecording : startRecording}
          className={buttonClass}
        >
          {isRecording ? <MicOff className={iconSize} /> : <Mic className={iconSize} />}
        </Button>
      </div>
      
      {/* Audio Playback Section */}
      {showPlayback && recordedAudioUrl && (
        <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
          <h5 className="font-medium mb-2 text-pte-gray-dark">Your Recording</h5>
          <audio controls className="w-full">
            <source src={recordedAudioUrl} type="audio/wav" />
            Your browser does not support the audio element.
          </audio>
          <div className="mt-2 flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={deleteRecording}
            >
              Delete Recording
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
