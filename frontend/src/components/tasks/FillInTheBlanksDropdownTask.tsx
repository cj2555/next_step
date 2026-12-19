import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, FileText, RotateCcw, Check, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FillInTheBlanksDropdownTaskProps {
  taskContent: string;
  answerOptions?: Record<string, string[]>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

interface Blank {
  id: number;
  placeholder: string;
  answer: string;
  options: string[];
  isCorrect?: boolean;
}

export const FillInTheBlanksDropdownTask = ({ 
  taskContent, 
  answerOptions = {},
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: FillInTheBlanksDropdownTaskProps) => {
  const [blanks, setBlanks] = useState<Blank[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  // Parse the task content and create blanks
  useEffect(() => {
    if (taskContent && answerOptions) {
      // Extract the main text (before any additional content)
      const textParts = taskContent.split('\n\n');
      const mainText = textParts[0];
      
      // Find all blanks (_____) and create blank objects
      const blankMatches = mainText.match(/_{3,}/g) || [];
      const newBlanks: Blank[] = blankMatches.map((_, index) => {
        const blankKey = `blank_${index + 1}`;
        return {
          id: index,
          placeholder: `Select option ${index + 1}`,
          answer: '',
          options: answerOptions[blankKey] || []
        };
      });
      
      setBlanks(newBlanks);
    }
  }, [taskContent, answerOptions]);

  const handleDropdownChange = (blankId: number, value: string) => {
    setBlanks(prev => prev.map(blank => 
      blank.id === blankId 
        ? { ...blank, answer: value }
        : blank
    ));
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    
    const correctAnswers = expectedAnswer.split(',');
    const markedBlanks = blanks.map((blank, index) => ({
      ...blank,
      isCorrect: blank.answer === correctAnswers[index]
    }));
    
    setBlanks(markedBlanks);
    setShowAnswers(true);
  };

  const handleSubmit = () => {
    const allFilled = blanks.every(blank => blank.answer.trim() !== '');
    if (allFilled) {
      const answer = blanks.map(blank => blank.answer).join(',');
      setIsSubmitted(true);
      onAnswerSubmit?.(answer);
    }
  };

  const handleReset = () => {
    setBlanks(prev => prev.map(blank => ({ ...blank, answer: '', isCorrect: undefined })));
    setIsSubmitted(false);
    setShowAnswers(false);
  };

  const renderTextWithBlanks = () => {
    if (!taskContent) return null;
    
    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    
    // Split text by blanks and render with interactive dropdowns
    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];
    
    return (
      <div className="text-pte-gray-dark leading-relaxed">
        {parts.map((part, index) => (
          <span key={index}>
            {part}
            {index < blankMatches.length && (
              <span className="inline-block mx-1">
                <Select
                  value={blanks[index]?.answer || ''}
                  onValueChange={(value) => handleDropdownChange(index, value)}
                  disabled={isSubmitted}
                >
                  <SelectTrigger 
                    className={`
                      w-48 h-8 text-sm border-2 transition-all
                      ${blanks[index]?.answer 
                        ? 'border-green-500 bg-green-50 text-green-800' 
                        : 'border-gray-300 bg-white text-gray-500'
                      }
                      ${blanks[index]?.isCorrect === true ? 'border-green-600 bg-green-100' : ''}
                      ${blanks[index]?.isCorrect === false ? 'border-red-500 bg-red-50' : ''}
                    `}
                  >
                    <SelectValue placeholder={blanks[index]?.placeholder || `Select option ${index + 1}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {blanks[index]?.options.map((option, optionIndex) => (
                      <SelectItem key={optionIndex} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {showAnswers && blanks[index]?.answer && (
                  <span className="ml-2 inline-block">
                    {blanks[index]?.isCorrect === true && <Check className="h-4 w-4 text-green-600" />}
                    {blanks[index]?.isCorrect === false && <X className="h-4 w-4 text-red-600" />}
                  </span>
                )}
              </span>
            )}
          </span>
        ))}
      </div>
    );
  };

  const renderTextWithUserAnswers = () => {
    if (!taskContent || !userAnswer) return null;
    
    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    const userAnswers = userAnswer.split(',');
    
    // Split text by blanks and render with user answers
    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];
    
    return (
      <div className="text-pte-gray-dark leading-relaxed">
        {parts.map((part, index) => (
          <span key={index}>
            {part}
            {index < blankMatches.length && (
              <span className="inline-block mx-1 px-3 py-1 rounded border-2 border-blue-500 bg-blue-50 text-blue-800 font-medium">
                {userAnswers[index] || `Blank ${index + 1}`}
              </span>
            )}
          </span>
        ))}
      </div>
    );
  };

  const allBlanksFilled = blanks.every(blank => blank.answer.trim() !== '');
  const filledCount = blanks.filter(blank => blank.answer.trim() !== '').length;

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
          <p className="text-blue-800 leading-relaxed">
            Complete the following text by selecting the correct words from the dropdown menus. Each blank has its own set of options to choose from.
          </p>
        </CardContent>
      </Card>

      {/* Task Content with Interactive Dropdowns */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Complete the Text</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border min-h-[120px]">
            {renderTextWithBlanks()}
          </div>
        </CardContent>
      </Card>

      {/* Progress and Actions */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {allBlanksFilled ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="text-sm text-pte-gray-medium">
                {filledCount} of {blanks.length} blanks filled
              </span>
            </div>
            
            <div className="flex gap-2">
              {!isSubmitted && (
                <>
                  <Button
                    onClick={checkAnswers}
                    disabled={!allBlanksFilled}
                    variant="outline"
                    size="sm"
                  >
                    Check Answers
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!allBlanksFilled}
                    className="bg-pte-teal hover:bg-pte-teal-dark"
                  >
                    Submit Answer
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    size="sm"
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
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
                  <RotateCcw className="h-4 w-4 mr-1" />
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
              Your answers: <span className="font-medium">{blanks.map(blank => blank.answer).join(', ')}</span>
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
              <p className="text-sm text-pte-gray-medium mb-2">Selected Answers:</p>
              <div className="flex flex-wrap gap-2">
                {userAnswer.split(',').map((answer, index) => (
                  <div key={index} className="flex items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                    <span className="font-medium text-blue-800">{index + 1}.</span>
                    <span className="text-blue-700">{answer}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <p className="text-sm text-pte-gray-medium mb-2">Text with Answers:</p>
                <div className="p-3 bg-gray-50 rounded-lg border">
                  {renderTextWithUserAnswers()}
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
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Fill in the Blanks - Dropdown</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Reading Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read the entire text first to understand the context</li>
                  <li>Look for grammatical clues (articles, verb forms, etc.)</li>
                  <li>Consider the meaning and flow of the sentence</li>
                  <li>Pay attention to word relationships and collocations</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Answer Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read all options in each dropdown before selecting</li>
                  <li>Use process of elimination to narrow down choices</li>
                  <li>Check that your answers make grammatical sense</li>
                  <li>Ensure the completed text flows naturally</li>
                  <li>Consider the overall meaning and context</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
