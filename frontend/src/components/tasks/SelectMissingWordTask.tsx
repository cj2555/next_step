import { useState } from "react";
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Headphones, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface SelectMissingWordTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const SelectMissingWordTask = ({ 
  taskContent, 
  primaryMediaUrl,
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: SelectMissingWordTaskProps) => {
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
              Listen to the audio carefully. At the end of the recording, a word or phrase has been replaced by a beep. Select the correct option to complete the recording.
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
                <span>Listen carefully for the missing word at the end</span>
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

      {/* Question and Missing Word Options */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <VolumeX className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Missing Word Selection</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border mb-6">
            <p className="text-pte-gray-dark leading-relaxed">
              {taskContent}
            </p>
          </div>

          {answerOptions && (
            <div className="space-y-3">
              <h5 className="font-medium text-pte-gray-dark">Select the missing word:</h5>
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
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="missing-word-answer"
                        checked={selectedOption === key}
                        onChange={() => handleOptionChange(key)}
                        className="h-4 w-4 text-pte-teal focus:ring-pte-teal border-gray-300"
                      />
                      <span className="font-medium text-pte-gray-dark">{key})</span>
                      <span className="text-pte-gray-dark flex-1">{value}</span>
                      {showAnswers && (
                        <div className="flex-shrink-0">
                          {isCorrect === true && <CheckCircle className="h-5 w-5 text-green-600" />}
                          {isCorrect === false && selectedOption === key && <AlertCircle className="h-5 w-5 text-red-600" />}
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
              {selectedOption ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="text-sm text-pte-gray-medium">
                {selectedOption ? 'Word selected' : 'No word selected'}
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
              Your selected word: <span className="font-medium">{selectedOption}) {answerOptions?.[selectedOption]}</span>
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
              <p className="text-sm text-pte-gray-medium mb-2">Selected Word:</p>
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
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Select Missing Word</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Listening Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen carefully to the entire recording to understand the context</li>
                  <li>Pay special attention to the end of the recording where the beep occurs</li>
                  <li>Consider the grammatical structure and word flow</li>
                  <li>Think about what word would make the most sense in that context</li>
                  <li>Listen multiple times if necessary to catch the missing word</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Word Selection Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read all options before listening to understand the choices</li>
                  <li>Consider the grammatical context (noun, verb, adjective, etc.)</li>
                  <li>Look for words that fit the meaning and tone of the recording</li>
                  <li>Consider synonyms and related words that might fit</li>
                  <li>Eliminate options that don't make grammatical or logical sense</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Common Patterns:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Missing words are often adjectives, nouns, or adverbs</li>
                  <li>Consider the sentence structure and what part of speech is needed</li>
                  <li>Look for words that complete the meaning logically</li>
                  <li>Pay attention to collocations (words that commonly go together)</li>
                  <li>Consider the register and formality level of the recording</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
