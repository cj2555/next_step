import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, FileText, RotateCcw, Check, X, BookOpen, Volume2, Play, Pause, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface FillInTheBlanksListeningTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: string[];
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
  isCorrect?: boolean;
}

export const FillInTheBlanksListeningTask = ({ 
  taskContent, 
  primaryMediaUrl,
  answerOptions = [],
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: FillInTheBlanksListeningTaskProps) => {
  const [blanks, setBlanks] = useState<Blank[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  // Parse the task content and create blanks
  useEffect(() => {
    if (taskContent && answerOptions) {
      // Extract the main text (before any additional content)
      const textParts = taskContent.split('\n\n');
      const mainText = textParts[0];
      
      // Find all blanks (_____) and create blank objects
      const blankMatches = mainText.match(/_{3,}/g) || [];
      const newBlanks: Blank[] = blankMatches.map((_, index) => ({
        id: index,
        placeholder: `Blank ${index + 1}`,
        answer: ''
      }));
      
      setBlanks(newBlanks);
      setAvailableWords([...answerOptions]);
    }
  }, [taskContent, answerOptions]);

  const handleWordClick = (word: string) => {
    setSelectedWord(word);
  };

  const handleBlankClick = (blankId: number) => {
    if (selectedWord) {
      setBlanks(prev => prev.map(blank => 
        blank.id === blankId 
          ? { ...blank, answer: selectedWord }
          : blank
      ));
      
      // Remove the word from available options
      setAvailableWords(prev => prev.filter(word => word !== selectedWord));
      setSelectedWord(null);
    }
  };

  const handleRemoveAnswer = (blankId: number) => {
    const blank = blanks.find(b => b.id === blankId);
    if (blank && blank.answer) {
      // Add the word back to available options
      setAvailableWords(prev => [...prev, blank.answer].sort());
      
      // Clear the blank
      setBlanks(prev => prev.map(b => 
        b.id === blankId 
          ? { ...b, answer: '' }
          : b
      ));
    }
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
    setAvailableWords([...answerOptions]);
    setIsSubmitted(false);
    setShowAnswers(false);
    setSelectedWord(null);
  };

  const renderTextWithBlanks = () => {
    if (!taskContent) return null;
    
    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    
    // Split text by blanks and render with interactive blanks
    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];
    
    return (
      <div className="text-pte-gray-dark leading-relaxed">
        {parts.map((part, index) => (
          <span key={index}>
            {part}
            {index < blankMatches.length && (
              <span
                onClick={() => handleBlankClick(index)}
                className={`
                  inline-block mx-1 px-3 py-1 rounded border-2 border-dashed cursor-pointer transition-all
                  ${blanks[index]?.answer 
                    ? 'border-green-500 bg-green-50 text-green-800' 
                    : 'border-gray-300 bg-gray-50 text-gray-500 hover:border-gray-400'
                  }
                  ${blanks[index]?.isCorrect === true ? 'border-green-600 bg-green-100' : ''}
                  ${blanks[index]?.isCorrect === false ? 'border-red-500 bg-red-50' : ''}
                `}
              >
                {blanks[index]?.answer || `Blank ${index + 1}`}
                {blanks[index]?.answer && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveAnswer(index);
                    }}
                    className="ml-2 text-gray-400 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
                {showAnswers && blanks[index]?.answer && (
                  <span className="ml-1">
                    {blanks[index]?.isCorrect === true && <Check className="h-3 w-3 text-green-600" />}
                    {blanks[index]?.isCorrect === false && <X className="h-3 w-3 text-red-600" />}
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
            Listen to the audio and fill in the missing words. Click on a word to select it, then click on a blank to fill it.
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
                <span>Listen carefully to fill in the blanks</span>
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

      {/* Task Content with Interactive Blanks */}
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

      {/* Available Words */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Available Words</h4>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {availableWords.map((word, index) => (
              <Badge
                key={index}
                variant="outline"
                className={`
                  cursor-pointer transition-all hover:bg-pte-teal hover:text-white hover:border-pte-teal
                  ${selectedWord === word ? 'bg-pte-teal text-white border-pte-teal' : ''}
                `}
                onClick={() => handleWordClick(word)}
              >
                {word}
              </Badge>
            ))}
          </div>
          
          {availableWords.length === 0 && (
            <p className="text-sm text-pte-gray-medium mt-2">
              All words have been used. Click on filled blanks to remove answers if needed.
            </p>
          )}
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
              <BookOpen className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-blue-900">Your Answer</h4>
            </div>
            <div className="p-3 bg-white rounded-lg border border-blue-200">
              <p className="text-sm text-pte-gray-medium mb-2">Filled Answers:</p>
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
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Fill in the Blanks - Listening</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Listening Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen to the entire audio first to understand the context</li>
                  <li>Pay attention to the flow and rhythm of the speech</li>
                  <li>Listen for specific words and phrases that fit the blanks</li>
                  <li>Take notes if needed to remember key information</li>
                  <li>Listen multiple times if necessary</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Answer Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read the text with blanks before listening</li>
                  <li>Look for grammatical clues (articles, verb forms, etc.)</li>
                  <li>Consider the meaning and context of the sentence</li>
                  <li>Use process of elimination for remaining words</li>
                  <li>Ensure the completed text makes sense</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
