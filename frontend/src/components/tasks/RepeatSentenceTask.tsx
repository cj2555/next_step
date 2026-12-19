import { TextToSpeech } from "@/components/audio/TextToSpeech";
import { VoiceRecorder } from "@/components/audio/VoiceRecorder";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Volume2 } from "lucide-react";

interface RepeatSentenceTaskProps {
  taskContent: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const RepeatSentenceTask = ({ taskContent, userAnswer, showAnswer, onRecordingComplete, hideInstructions = false }: RepeatSentenceTaskProps) => {
  const handlePlayAnswer = () => {
    if (userAnswer) {
      const audio = new Audio(userAnswer);
      audio.play().catch(console.error);
    }
  };

  return (
    <div className="mt-4 space-y-6">
      {/* Task Content */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-4 text-pte-gray-dark">Repeat Sentence Task</h4>
          
          {/* Text to Speech Section */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h5 className="font-medium text-pte-gray-dark">Listen to the sentence:</h5>
              <TextToSpeech 
                text={taskContent} 
                size="lg"
                autoPlay={true}
              />
            </div>
            <p className="text-lg text-pte-gray-dark leading-relaxed">
              {taskContent}
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Voice Recording Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <h5 className="font-medium mb-3 text-pte-gray-dark">Record your response:</h5>
          <div className="flex items-center justify-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <VoiceRecorder
                onRecordingComplete={onRecordingComplete}
                size="lg"
                className="mb-4"
              />
              <p className="text-pte-gray-medium">
                Click to start recording your voice
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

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
                onClick={handlePlayAnswer}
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
    </div>
  );
};
