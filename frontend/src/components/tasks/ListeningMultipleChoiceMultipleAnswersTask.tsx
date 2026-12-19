import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ListeningMultipleChoiceMultipleAnswersTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const ListeningMultipleChoiceMultipleAnswersTask = ({ 
  taskContent, 
  primaryMediaUrl,
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: ListeningMultipleChoiceMultipleAnswersTaskProps) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const handleOptionChange = (optionKey: string) => {
    setSelectedOptions(prev => {
      if (prev.includes(optionKey)) {
        return prev.filter(key => key !== optionKey);
      } else {
        return [...prev, optionKey];
      }
    });
  };

  const handlePlayAudio = () => {
    if (primaryMediaUrl) {
      const audio = new Audio(primaryMediaUrl);
      audio.play()
        .then(() => {
          setIsPlaying(true);
          setAudioError(false);
        })
        .catch(() => {
          setAudioError(true);
        });
      
      audio.onended = () => {
        setIsPlaying(false);
      };
    }
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    
    const correctAnswers = expectedAnswer.split(',');
    setShowAnswers(true);
  };

  const handleSubmit = () => {
    if (selectedOptions.length > 0) {
      const answer = selectedOptions.join(',');
      setIsSubmitted(true);
      onAnswerSubmit?.(answer);
    }
  };

  const handleReset = () => {
    setSelectedOptions([]);
    setIsSubmitted(false);
    setShowAnswers(false);
  };

  const isOptionCorrect = (optionKey: string) => {
    if (!showAnswers || !expectedAnswer) return null;
    const correctAnswers = expectedAnswer.split(',');
    return correctAnswers.includes(optionKey);
  };

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
          <p className="text-blue-800 leading-relaxed">
            Listen to the audio and select all correct answers. You can choose multiple options.
          </p>
        </CardContent>
      </Card>

      {/* Audio Content */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Headphones className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Listen to the Audio</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border">
            <div className="flex items-center gap-4">
              <Button
                onClick={handlePlayAudio}
                disabled={!primaryMediaUrl}
                className="flex items-center gap-2"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Playing...' : 'Play Audio'}
              </Button>
              
              <div className="flex items-center gap-2 text-sm text-pte-gray-medium">
                <Volume2 className="h-4 w-4" />
                <span>Click to listen to the audio</span>
              </div>
            </div>
            
            {audioError && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">
                  Audio playback failed. Please check your internet connection or try again.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Question and Options */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Question</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border mb-4">
            <p className="text-pte-gray-dark leading-relaxed">
              {taskContent}
            </p>
          </div>

          {answerOptions && (
            <div className="space-y-3">
              <h5 className="font-medium text-pte-gray-dark">Select all correct answers:</h5>
              {Object.entries(answerOptions).map(([key, value]) => {
                const isCorrect = isOptionCorrect(key);
                return (
                  <div
                    key={key}
                    className={`
                      p-3 border-2 rounded-lg cursor-pointer transition-all
                      ${selectedOptions.includes(key) 
                        ? 'border-pte-teal bg-pte-teal/10' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                      }
                      ${showAnswers && isCorrect === true ? 'border-green-500 bg-green-50' : ''}
                      ${showAnswers && isCorrect === false && selectedOptions.includes(key) ? 'border-red-500 bg-red-50' : ''}
                    `}
                    onClick={() => handleOptionChange(key)}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedOptions.includes(key)}
                        onChange={() => handleOptionChange(key)}
                        className="h-4 w-4 text-pte-teal focus:ring-pte-teal border-gray-300 rounded"
                      />
                      <span className="font-medium text-pte-gray-dark">{key}:</span>
                      <span className="text-pte-gray-dark flex-1">{value}</span>
                      {showAnswers && (
                        <div className="flex-shrink-0">
                          {isCorrect === true && <CheckCircle className="h-5 w-5 text-green-600" />}
                          {isCorrect === false && selectedOptions.includes(key) && <AlertCircle className="h-5 w-5 text-red-600" />}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress and Actions */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {selectedOptions.length > 0 ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="text-sm text-pte-gray-medium">
                {selectedOptions.length} option{selectedOptions.length !== 1 ? 's' : ''} selected
              </span>
            </div>
            
            <div className="flex gap-2">
              {!isSubmitted && (
                <>
                  <Button
                    onClick={checkAnswers}
                    disabled={selectedOptions.length === 0}
                    variant="outline"
                    size="sm"
                  >
                    Check Answers
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={selectedOptions.length === 0}
                    className="bg-pte-teal hover:bg-pte-teal-dark"
                  >
                    Submit Answer
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    size="sm"
                  >
                    Reset
                  </Button>
                </>
              )}
              {isSubmitted && (
                <Button
                  onClick={handleReset}
                  variant="outline"
                  size="sm"
                >
                  Try Again
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Success Message */}
      {isSubmitted && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h4 className="font-medium text-green-900">Answer Submitted Successfully!</h4>
            </div>
            <p className="text-green-800 mt-2">
              Your selections: <span className="font-medium">{selectedOptions.join(', ')}</span>
            </p>
          </CardContent>
        </Card>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-blue-900">Your Answer</h4>
            </div>
            <div className="p-3 bg-white rounded-lg border border-blue-200">
              <p className="text-sm text-pte-gray-medium mb-2">Selected Options:</p>
              <div className="space-y-2">
                {userAnswer.split(',').map((optionKey) => {
                  const optionText = answerOptions?.[optionKey];
                  return (
                    <div key={optionKey} className="flex items-start gap-3 p-3 bg-blue-100 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="font-medium text-blue-800 mr-2">{optionKey}:</span>
                        <span className="text-blue-700">{optionText}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Multiple Choice Listening (Multiple Answers)</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Listening Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen carefully to the entire audio before making selections</li>
                  <li>Pay attention to key words and phrases mentioned</li>
                  <li>Listen for specific details, not just general topics</li>
                  <li>Take notes if needed to remember important points</li>
                  <li>Listen multiple times if necessary</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Answer Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read all options before listening</li>
                  <li>Select all options that are mentioned or implied</li>
                  <li>Be careful not to select options that are contradicted</li>
                  <li>Consider the context and main ideas discussed</li>
                  <li>Review your selections before submitting</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
