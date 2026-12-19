import { useState } from "react";
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Headphones, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface HighlightIncorrectWordsTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: Record<string, string[]>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const HighlightIncorrectWordsTask = ({ 
  taskContent, 
  primaryMediaUrl,
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: HighlightIncorrectWordsTaskProps) => {
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  // For this task type, taskContent contains the transcription text
  const transcription = taskContent;

  // Get incorrect words from answerOptions
  const incorrectWords = answerOptions?.incorrect_words || [];
  const correctWords = answerOptions?.correct_words || [];

  const handleWordClick = (word: string) => {
    setSelectedWords(prev => {
      if (prev.includes(word)) {
        return prev.filter(w => w !== word);
      } else {
        return [...prev, word];
      }
    });
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    setShowAnswers(true);
  };

  const handleSubmit = () => {
    if (selectedWords.length > 0) {
      const answer = selectedWords.join(',');
      setIsSubmitted(true);
      onAnswerSubmit?.(answer);
    }
  };

  const handleReset = () => {
    setSelectedWords([]);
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

  const isWordIncorrect = (word: string) => {
    return incorrectWords.includes(word);
  };

  const isWordSelected = (word: string) => {
    return selectedWords.includes(word);
  };

  const isWordCorrectlySelected = (word: string) => {
    return showAnswers && isWordIncorrect(word) && isWordSelected(word);
  };

  const isWordIncorrectlySelected = (word: string) => {
    return showAnswers && !isWordIncorrect(word) && isWordSelected(word);
  };

  const renderTranscription = () => {
    const words = transcription.split(' ');
    return words.map((word, index) => {
      const cleanWord = word.replace(/[.,!?;:]/g, '');
      const punctuation = word.replace(/[^.,!?;:]/g, '');
      
      return (
        <span key={index}>
          <span
            className={`
              cursor-pointer transition-all px-1 py-0.5 rounded inline-block
              ${isWordSelected(cleanWord) 
                ? 'bg-pte-teal text-white' 
                : 'hover:bg-gray-100'
              }
              ${isWordCorrectlySelected(cleanWord) ? 'bg-green-500 text-white' : ''}
              ${isWordIncorrectlySelected(cleanWord) ? 'bg-red-500 text-white' : ''}
              ${showAnswers && isWordIncorrect(cleanWord) && !isWordSelected(cleanWord) ? 'bg-yellow-200' : ''}
            `}
            onClick={() => handleWordClick(cleanWord)}
            title={isWordIncorrect(cleanWord) ? 'This word is incorrect in the transcription' : 'This word is correct'}
          >
            {cleanWord}
          </span>
          {punctuation && <span className="inline-block">{punctuation}</span>}
          {index < words.length - 1 && <span className="inline-block"> </span>}
        </span>
      );
    });
  };

  return (
    <div className="mt-4 space-y-6">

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
                <span>Listen carefully and compare with the transcription below</span>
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

      {/* Transcription */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Transcription</h4>
          </div>
          
          <div className="p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-pte-gray-dark leading-relaxed text-base">
              {renderTranscription()}
            </div>
          </div>
          
          {!hideInstructions && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Instructions:</strong> Click on the words that differ from what you hear in the audio. Each word is clickable.
              </p>
              {showAnswers && (
                <div className="mt-2 text-xs text-blue-700">
                  <strong>Note:</strong> There are {incorrectWords.length} incorrect word{incorrectWords.length !== 1 ? 's' : ''} in this transcription.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress and Actions */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {selectedWords.length > 0 ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="text-sm text-pte-gray-medium">
                {selectedWords.length} word{selectedWords.length !== 1 ? 's' : ''} selected
              </span>
            </div>
            
            <div className="flex gap-2">
              {!isSubmitted && (
                <>
                  <Button
                    onClick={checkAnswers}
                    disabled={selectedWords.length === 0}
                    variant="outline"
                    size="sm"
                  >
                    Check Answers
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={selectedWords.length === 0}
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

      {/* Answer Feedback */}
      {showAnswers && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-3 text-pte-gray-dark">Answer Feedback</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-sm text-pte-gray-dark">Correctly identified incorrect words</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-sm text-pte-gray-dark">Incorrectly selected correct words</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-200 rounded"></div>
                <span className="text-sm text-pte-gray-dark">Missed incorrect words</span>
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
              You selected: <span className="font-medium">{selectedWords.join(', ')}</span>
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
              <p className="text-sm text-pte-gray-medium mb-2">Highlighted Words:</p>
              <div className="flex flex-wrap gap-2">
                {userAnswer.split(',').map((word, index) => (
                  <div key={index} className="flex items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                    <span className="font-medium text-blue-800">{index + 1}.</span>
                    <span className="text-blue-700">{word}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Highlight Incorrect Words</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Listening Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Listen to the audio multiple times to catch all the details</li>
                  <li>Read the transcription while listening to identify differences</li>
                  <li>Pay attention to word stress, pronunciation, and context</li>
                  <li>Look for synonyms or similar-sounding words that might be substituted</li>
                  <li>Focus on content words (nouns, verbs, adjectives) as they're more likely to be changed</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Identification Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Compare each word in the transcription with what you hear</li>
                  <li>Look for words that don't fit the context or meaning</li>
                  <li>Consider grammatical correctness and sentence flow</li>
                  <li>Be careful not to select words that sound similar but are actually correct</li>
                  <li>Trust your listening skills over what seems logical in the text</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Common Patterns:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Incorrect words are often synonyms or similar-sounding words</li>
                  <li>Changes usually maintain the same part of speech</li>
                  <li>Look for words that change the meaning slightly but keep the sentence grammatical</li>
                  <li>Pay attention to technical terms and proper nouns</li>
                  <li>Consider the register and formality level of the original speech</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
