import { VoiceRecorder } from "@/components/audio/VoiceRecorder";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Volume2 } from "lucide-react";

interface DescribeImageTaskProps {
  taskContent: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const DescribeImageTask = ({ taskContent, userAnswer, showAnswer, onRecordingComplete, hideInstructions = false }: DescribeImageTaskProps) => {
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
          <h4 className="font-medium mb-4 text-pte-gray-dark">Describe Image Task</h4>
          
          {/* Image Display Section */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h5 className="font-medium mb-3 text-pte-gray-dark">Look at the image below:</h5>
            <div className="flex items-center justify-center p-8 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center">
                <div className="w-64 h-48 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-white text-lg font-medium">Sample Image</span>
                </div>
                <p className="text-sm text-pte-gray-medium">
                  [Dummy image placeholder - replace with actual image]
                </p>
              </div>
            </div>
          </div>
          
          {/* Task Instructions */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h5 className="font-medium mb-2 text-pte-gray-dark">Task Instructions:</h5>
            <p className="text-pte-gray-dark leading-relaxed">
              {taskContent || "Look at the image and describe what you see in detail. You have 40 seconds to prepare and 40 seconds to speak."}
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Voice Recording Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <h5 className="font-medium mb-3 text-pte-gray-dark">Record your description:</h5>
          <div className="flex items-center justify-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <VoiceRecorder
                onRecordingComplete={onRecordingComplete}
                size="lg"
                className="mb-4"
              />
              <p className="text-pte-gray-medium">
                Click to start recording your description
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
