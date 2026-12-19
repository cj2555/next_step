import { useState, useEffect } from "react";
import { Clock, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface SummarizeWrittenTextTaskProps {
  taskContent: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const SummarizeWrittenTextTask = ({ 
  taskContent, 
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: SummarizeWrittenTextTaskProps) => {
  const [summary, setSummary] = useState("");
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isTimerActive, setIsTimerActive] = useState(false);

  const wordCount = summary.trim().split(/\s+/).filter(word => word.length > 0).length;
  const isWordCountValid = wordCount >= 25 && wordCount <= 50;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsTimerActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTimerActive, timeLeft]);

  const handleStartTimer = () => {
    setIsTimerActive(true);
  };

  const handleSubmit = () => {
    if (isWordCountValid && summary.trim()) {
      setIsSubmitted(true);
      setIsTimerActive(false);
      onAnswerSubmit?.(summary);
    }
  };

  const handleReset = () => {
    setSummary("");
    setTimeLeft(600);
    setIsSubmitted(false);
    setIsTimerActive(false);
  };

  const getWordCountColor = () => {
    if (wordCount < 25) return "text-red-600";
    if (wordCount > 50) return "text-red-600";
    return "text-green-600";
  };

  const getWordCountIcon = () => {
    if (wordCount < 25 || wordCount > 50) {
      return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
    return <CheckCircle className="h-4 w-4 text-green-600" />;
  };

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
            <p className="text-blue-800 leading-relaxed">
              Read the passage below. Summarize the passage using between 25 and 50 words. Type your response in the box at the bottom of the screen. You have 10 minutes to finish this task. Your response will be judged on the quality of your writing and on how well your response presents the key points in the passage.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Timer Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-pte-gray-medium" />
              <span className="font-medium text-pte-gray-dark">Time Remaining</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-2xl font-bold text-pte-gray-dark">
                {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
              </div>
              {!isTimerActive && timeLeft === 600 && (
                <Button onClick={handleStartTimer} size="sm">
                  Start Timer
                </Button>
              )}
            </div>
          </div>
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

      {/* Summary Writing Section */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-pte-gray-dark">Your Summary</h4>
            <div className="flex items-center gap-2">
              {getWordCountIcon()}
              <span className={`text-sm font-medium ${getWordCountColor()}`}>
                {wordCount} words
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Type your summary here (25-50 words)..."
              className="min-h-[120px] resize-none"
              disabled={isSubmitted}
            />
            
            <div className="flex items-center justify-between">
              <div className="text-sm text-pte-gray-medium">
                {wordCount < 25 && (
                  <span className="text-red-600">
                    Minimum 25 words required ({25 - wordCount} more needed)
                  </span>
                )}
                {wordCount > 50 && (
                  <span className="text-red-600">
                    Maximum 50 words allowed ({wordCount - 50} words over limit)
                  </span>
                )}
                {isWordCountValid && (
                  <span className="text-green-600">
                    Word count is within the required range
                  </span>
                )}
              </div>
              
              <div className="flex gap-2">
                {!isSubmitted && (
                  <>
                    <Button
                      onClick={handleSubmit}
                      disabled={!isWordCountValid || !summary.trim()}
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
              Your summary has been submitted. You can review your answer below or try again.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-blue-900">Your Answer</h4>
            </div>
            <div className="p-3 bg-white rounded-lg border border-blue-200">
              <p className="text-sm text-pte-gray-medium mb-2">Your Summary:</p>
              <div className="p-3 bg-gray-50 rounded-lg border">
                <p className="text-pte-gray-dark leading-relaxed">
                  {userAnswer}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-4 text-sm text-pte-gray-medium">
                <span>Word Count: <span className="font-medium text-blue-800">{userAnswer.trim().split(/\s+/).filter(word => word.length > 0).length}</span></span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Discussion Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Summarize Written Text</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Reading Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read the passage carefully to understand the main ideas</li>
                  <li>Identify the key points and supporting details</li>
                  <li>Note the author's main argument or purpose</li>
                  <li>Look for topic sentences and concluding statements</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Writing Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Start with the main topic or theme</li>
                  <li>Include the most important supporting points</li>
                  <li>Use your own words - avoid copying directly</li>
                  <li>Write in complete sentences with proper grammar</li>
                  <li>Stay within the 25-50 word limit</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Scoring Criteria:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Content: Accuracy and completeness of the summary</li>
                  <li>Form: Proper grammar, spelling, and word count</li>
                  <li>Vocabulary: Appropriate word choice and variety</li>
                  <li>Language Use: Clear and coherent expression</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
