import { useState } from "react";
import { CheckCircle, AlertCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

interface MultipleChoiceMultipleAnswersTaskProps {
  taskContent: string;
  answerOptions?: Record<string, string>;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const MultipleChoiceMultipleAnswersTask = ({ 
  taskContent, 
  answerOptions,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: MultipleChoiceMultipleAnswersTaskProps) => {
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleAnswerChange = (optionKey: string, checked: boolean) => {
    if (checked) {
      setSelectedAnswers(prev => [...prev, optionKey]);
    } else {
      setSelectedAnswers(prev => prev.filter(key => key !== optionKey));
    }
  };

  const handleSubmit = () => {
    if (selectedAnswers.length > 0) {
      setIsSubmitted(true);
      onAnswerSubmit?.(selectedAnswers.join(','));
    }
  };

  const handleReset = () => {
    setSelectedAnswers([]);
    setIsSubmitted(false);
  };

  const hasSelectedAnswers = selectedAnswers.length > 0;

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
          <p className="text-blue-800 leading-relaxed">
            Read the following passage and select all the correct answers. You can choose multiple options.
          </p>
        </CardContent>
      </Card>

      {/* Reading Passage */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Reading Passage</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-pte-gray-dark leading-relaxed whitespace-pre-wrap">
              {taskContent}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Answer Options */}
      {answerOptions && (
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Select All Correct Answers</h4>
            
            <div className="space-y-3">
              {Object.entries(answerOptions).map(([key, value]) => (
                <div key={key} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <Checkbox
                    id={key}
                    checked={selectedAnswers.includes(key)}
                    onCheckedChange={(checked) => handleAnswerChange(key, checked as boolean)}
                    disabled={isSubmitted}
                    className="mt-1"
                  />
                  <label 
                    htmlFor={key} 
                    className="flex-1 text-pte-gray-dark cursor-pointer leading-relaxed"
                  >
                    <span className="font-medium text-pte-teal mr-2">{key}:</span>
                    {value}
                  </label>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center gap-2">
                {hasSelectedAnswers ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-gray-400" />
                )}
                <span className="text-sm text-pte-gray-medium">
                  {selectedAnswers.length} option{selectedAnswers.length !== 1 ? 's' : ''} selected
                </span>
              </div>
              
              <div className="flex gap-2">
                {!isSubmitted && (
                  <>
                    <Button
                      onClick={handleSubmit}
                      disabled={!hasSelectedAnswers}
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
      )}

      {/* Success Message */}
      {isSubmitted && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h4 className="font-medium text-green-900">Answer Submitted Successfully!</h4>
            </div>
            <p className="text-green-800 mt-2">
              Your selected answers: <span className="font-medium">{selectedAnswers.join(', ')}</span>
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

      {/* Discussion Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Multiple Choice - Multiple Answers</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Reading Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read the passage carefully to understand all the information</li>
                  <li>Look for specific details and facts mentioned in the text</li>
                  <li>Pay attention to keywords and phrases that match the options</li>
                  <li>Consider both explicit and implicit information</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Answering Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read all options before making any selections</li>
                  <li>Select all options that are clearly mentioned in the passage</li>
                  <li>Be careful not to select options that are not supported by the text</li>
                  <li>You can select multiple correct answers</li>
                  <li>Don't assume information that isn't explicitly stated</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Scoring Criteria:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Correct answers: Points awarded for each correct selection</li>
                  <li>Incorrect answers: Points deducted for each incorrect selection</li>
                  <li>Partial credit: You receive credit for each correct answer selected</li>
                  <li>No penalty for not selecting an option</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
