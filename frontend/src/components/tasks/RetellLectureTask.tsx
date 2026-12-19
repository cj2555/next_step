import { useState, useRef, useEffect } from "react";
import { Play, Pause, Square, Mic, MicOff, Volume2, VolumeX, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VoiceRecorder } from "@/components/audio/VoiceRecorder";
import { TextToSpeech } from "@/components/audio/TextToSpeech";

interface RetellLectureTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const RetellLectureTask = ({ 
  taskContent, 
  primaryMediaUrl, 
  userAnswer,
  showAnswer,
  onRecordingComplete,
  hideInstructions = false
}: RetellLectureTaskProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const [preparationTime, setPreparationTime] = useState(10);
  const [responseTime, setResponseTime] = useState(40);
  const [isPreparationPhase, setIsPreparationPhase] = useState(false);
  const [isResponsePhase, setIsResponsePhase] = useState(false);
  const recordingAudioRef = useRef<HTMLAudioElement>(null);

  const handleRecordingComplete = (audioUrl: string) => {
    setRecordedAudioUrl(audioUrl);
    setIsRecording(false);
    setIsResponsePhase(false);
    onRecordingComplete?.(audioUrl);
  };

  const handlePlayRecording = () => {
    if (!recordingAudioRef.current || !recordedAudioUrl) return;

    if (isPlayingRecording) {
      recordingAudioRef.current.pause();
      setIsPlayingRecording(false);
    } else {
      recordingAudioRef.current.play();
      setIsPlayingRecording(true);
    }
  };

  const handleRecordingEnded = () => {
    setIsPlayingRecording(false);
  };

  const startPreparationPhase = () => {
    setIsPreparationPhase(true);
    setPreparationTime(10);
    
    const timer = setInterval(() => {
      setPreparationTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsPreparationPhase(false);
          startResponsePhase();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startResponsePhase = () => {
    setIsResponsePhase(true);
    setResponseTime(40);
    
    const timer = setInterval(() => {
      setResponseTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsResponsePhase(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    const recordingAudio = recordingAudioRef.current;
    
    if (recordingAudio) {
      recordingAudio.addEventListener('ended', handleRecordingEnded);
    }
    
    return () => {
      if (recordingAudio) {
        recordingAudio.removeEventListener('ended', handleRecordingEnded);
      }
    };
  }, [recordedAudioUrl]);

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
          <p className="text-blue-800 leading-relaxed">
            {taskContent || "You will hear a lecture. After listening to the lecture, in 10 seconds, please speak into the microphone and retell what you have just heard from the lecture in your own words. You will have 40 seconds to give your response."}
          </p>
        </CardContent>
      </Card>

      {/* Lecture Audio Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-pte-gray-dark">Listen to the Lecture</h4>
            <div className="flex items-center gap-2">
              <TextToSpeech 
                text={taskContent} 
                size="lg"
                autoPlay={false}
              />
              <Clock className="h-4 w-4 text-pte-gray-medium" />
              <span className="text-sm text-pte-gray-medium">Listen carefully</span>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-4">
              <TextToSpeech 
                text={taskContent} 
                size="lg"
                autoPlay={false}
              />
              
              <div className="flex items-center gap-2 text-sm text-pte-gray-medium">
                <Volume2 className="h-4 w-4" />
                <span>Click to listen to the lecture</span>
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-white rounded-lg">
              <p className="text-lg text-pte-gray-dark leading-relaxed">
                {taskContent}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preparation Phase */}
      {isPreparationPhase && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-yellow-900">Preparation Time</h4>
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-800 mb-2">
                {preparationTime}
              </div>
              <p className="text-yellow-700">
                Prepare to retell the lecture in your own words
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Response Phase */}
      {isResponsePhase && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-green-900">Response Time</h4>
            <div className="text-center mb-4">
              <div className="text-4xl font-bold text-green-800 mb-2">
                {responseTime}
              </div>
              <p className="text-green-700">
                Now retell the lecture in your own words
              </p>
            </div>
            
            <div className="flex justify-center">
              <VoiceRecorder
                onRecordingComplete={handleRecordingComplete}
                onRecordingStart={() => setIsRecording(true)}
                onRecordingStop={() => setIsRecording(false)}
                size="lg"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manual Recording Section (when not in timed phases) */}
      {!isPreparationPhase && !isResponsePhase && (
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Record Your Response</h4>
            
            <div className="space-y-4">
              <p className="text-sm text-pte-gray-medium">
                After listening to the lecture, click the microphone button to start recording your retell.
              </p>
              
              <div className="flex justify-center">
                <VoiceRecorder
                  onRecordingComplete={handleRecordingComplete}
                  onRecordingStart={() => setIsRecording(true)}
                  onRecordingStop={() => setIsRecording(false)}
                  size="lg"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Playback Recording Section */}
      {recordedAudioUrl && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-green-900">Your Recording</h4>
            
            <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-green-200">
              <Button
                onClick={handlePlayRecording}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 border-green-300 text-green-700 hover:bg-green-50"
              >
                {isPlayingRecording ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlayingRecording ? 'Pause' : 'Play'} Recording
              </Button>
              
              <div className="flex items-center gap-2 text-sm text-green-700">
                <Mic className="h-4 w-4" />
                <span>Your retell has been recorded</span>
              </div>
            </div>

            {/* Hidden audio element for recording playback */}
            <audio
              ref={recordingAudioRef}
              src={recordedAudioUrl}
              preload="metadata"
              className="hidden"
            />
          </CardContent>
        </Card>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Volume2 className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-blue-900">Your Answer</h4>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-blue-200">
              <button
                onClick={() => {
                  const audio = new Audio(userAnswer);
                  audio.play().catch(console.error);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Play className="h-4 w-4" />
                Play Recording
              </button>
              <span className="text-sm text-pte-gray-medium">
                Click to listen to your recorded answer
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Discussion Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Discussion</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Tips for Retell Lecture:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen carefully to the main points and key details</li>
                  <li>Take mental notes during the lecture</li>
                  <li>Use your own words to explain the content</li>
                  <li>Include the main topic and supporting details</li>
                  <li>Speak clearly and at a natural pace</li>
                  <li>Don't try to memorize exact words from the lecture</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Structure Your Response:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Start with the main topic or theme</li>
                  <li>Include key points and examples mentioned</li>
                  <li>Explain relationships between ideas</li>
                  <li>Conclude with any final thoughts or conclusions</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Scoring Criteria:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Content: Accuracy and completeness of retell</li>
                  <li>Fluency: Natural flow and pace of speech</li>
                  <li>Pronunciation: Clarity and accuracy of sounds</li>
                  <li>Oral Fluency: Smooth delivery without hesitation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
