import { useState } from "react";
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface HighlightCorrectSummaryTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const HighlightCorrectSummaryTask = ({ 
  taskContent, 
  primaryMediaUrl,
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: HighlightCorrectSummaryTaskProps) => {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const handleOptionChange = (optionKey: string) => {
    setSelectedOption(optionKey);
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    setShowAnswers(true);
  };

  const handleSubmit = () => {
    if (selectedOption) {
      setIsSubmitted(true);
      onAnswerSubmit?.(selectedOption);
    }
  };

  const handleReset = () => {
    setSelectedOption('');
    setIsSubmitted(false);
    setShowAnswers(false);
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

  const isOptionCorrect = (optionKey: string) => {
    if (!showAnswers || !expectedAnswer) return null;
    return optionKey === expectedAnswer;
  };

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
            <p className="text-blue-800 leading-relaxed">
              Listen to the audio and select the paragraph that best summarizes the content. Choose only one option.
            </p>
          </CardContent>
        </Card>
      )}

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
                <span>Click to listen to the recording</span>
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

      {/* Question and Summary Options */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Question</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border mb-6">
            <p className="text-pte-gray-dark leading-relaxed font-medium">
              {taskContent}
            </p>
          </div>

          {answerOptions && (
            <div className="space-y-4">
              <h5 className="font-medium text-pte-gray-dark">Select the correct summary:</h5>
              {Object.entries(answerOptions).map(([key, value]) => {
                const isCorrect = isOptionCorrect(key);
                return (
                  <div
                    key={key}
                    className={`
                      p-4 border-2 rounded-lg cursor-pointer transition-all
                      ${selectedOption === key 
                        ? 'border-pte-teal bg-pte-teal/10' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                      }
                      ${showAnswers && isCorrect === true ? 'border-green-500 bg-green-50' : ''}
                      ${showAnswers && isCorrect === false && selectedOption === key ? 'border-red-500 bg-red-50' : ''}
                    `}
                    onClick={() => handleOptionChange(key)}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="summary-answer"
                        checked={selectedOption === key}
                        onChange={() => handleOptionChange(key)}
                        className="h-4 w-4 text-pte-teal focus:ring-pte-teal border-gray-300 mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-pte-gray-dark">{key})</span>
                          {showAnswers && (
                            <div className="flex-shrink-0">
                              {isCorrect === true && <CheckCircle className="h-5 w-5 text-green-600" />}
                              {isCorrect === false && selectedOption === key && <AlertCircle className="h-5 w-5 text-red-600" />}
                            </div>
                          )}
                        </div>
                        <p className="text-pte-gray-dark leading-relaxed text-sm">
                          {value}
                        </p>
                      </div>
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
              {selectedOption ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="text-sm text-pte-gray-medium">
                {selectedOption ? 'Summary selected' : 'No summary selected'}
              </span>
            </div>
            
            <div className="flex gap-2">
              {!isSubmitted && (
                <>
                  <Button
                    onClick={checkAnswers}
                    disabled={!selectedOption}
                    variant="outline"
                    size="sm"
                  >
                    Check Answer
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!selectedOption}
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
              Your selected summary: <span className="font-medium">{selectedOption}</span>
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
              <p className="text-sm text-pte-gray-medium mb-2">Selected Summary:</p>
              <div className="flex items-start gap-3 p-3 bg-blue-100 rounded-lg">
                <CheckCircle className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <span className="font-medium text-blue-800 mr-2">{userAnswer}:</span>
                  <span className="text-blue-700">{answerOptions?.[userAnswer]}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Highlight Correct Summary</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Listening Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen carefully to the entire audio before making a selection</li>
                  <li>Identify the main topic and key points discussed</li>
                  <li>Pay attention to the overall message and conclusion</li>
                  <li>Take notes if needed to remember important details</li>
                  <li>Listen multiple times if necessary</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Summary Selection Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read all summary options before listening</li>
                  <li>Look for the option that captures the main ideas accurately</li>
                  <li>Avoid options that contain incorrect information or contradict the audio</li>
                  <li>Choose the summary that best represents the overall content and tone</li>
                  <li>Be careful of options that focus on minor details rather than main points</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Common Pitfalls:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Don't select summaries that contain information not mentioned in the audio</li>
                  <li>Avoid options that present opinions as facts when the audio is neutral</li>
                  <li>Be wary of summaries that are too specific or too general</li>
                  <li>Don't choose options that have the right topic but wrong details</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
