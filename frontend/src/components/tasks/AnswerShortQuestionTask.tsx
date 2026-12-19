import { useState, useRef, useEffect } from "react";
import { Play, Pause, Square, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VoiceRecorder } from "@/components/audio/VoiceRecorder";
import { TextToSpeech } from "@/components/audio/TextToSpeech";

interface AnswerShortQuestionTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const AnswerShortQuestionTask = ({ 
  taskContent, 
  primaryMediaUrl, 
  userAnswer,
  showAnswer,
  onRecordingComplete,
  hideInstructions = false
}: AnswerShortQuestionTaskProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const recordingAudioRef = useRef<HTMLAudioElement>(null);

  const handleRecordingComplete = (audioUrl: string) => {
    setRecordedAudioUrl(audioUrl);
    setIsRecording(false);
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

  useEffect(() => {
    const audio = recordingAudioRef.current;
    if (audio) {
      audio.addEventListener('ended', handleRecordingEnded);
      return () => audio.removeEventListener('ended', handleRecordingEnded);
    }
  }, [recordedAudioUrl]);

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
          <p className="text-blue-800 leading-relaxed">
            {taskContent || "You will hear a question. Please give a simple and short answer. Often just one or a few words is enough."}
          </p>
        </CardContent>
      </Card>

      {/* Audio Question Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-pte-gray-dark">Listen to the Question</h4>
            <TextToSpeech 
              text={taskContent} 
              size="lg"
              autoPlay={true}
            />
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-lg text-pte-gray-dark leading-relaxed">
              {taskContent}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recording Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-4 text-pte-gray-dark">Record Your Answer</h4>
          
          <div className="space-y-4">
            <p className="text-sm text-pte-gray-medium">
              After listening to the question, click the microphone button to start recording your short answer.
            </p>
            
            <VoiceRecorder
              onRecordingComplete={handleRecordingComplete}
              onRecordingStart={() => setIsRecording(true)}
              onRecordingStop={() => setIsRecording(false)}
            />
          </div>
        </CardContent>
      </Card>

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
                <span>Your answer has been recorded</span>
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
                <h5 className="font-medium mb-2 text-pte-gray-dark">Tips for Answer Short Question:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen carefully to the question</li>
                  <li>Give a direct, simple answer</li>
                  <li>One or two words are often sufficient</li>
                  <li>Speak clearly and confidently</li>
                  <li>Don't overthink - trust your first instinct</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Common Question Types:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>What color is...?</li>
                  <li>How many...?</li>
                  <li>Where is...?</li>
                  <li>What is the name of...?</li>
                  <li>Which season...?</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Scoring Criteria:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Correctness of the answer</li>
                  <li>Clarity of pronunciation</li>
                  <li>Confidence in delivery</li>
                  <li>Appropriate length of response</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
