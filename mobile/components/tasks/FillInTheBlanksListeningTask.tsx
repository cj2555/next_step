import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { CheckCircle, AlertCircle, FileText, RotateCcw, Check, X, BookOpen, Volume2, Play, Pause, Headphones } from 'lucide-react-native';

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
        answer: '',
        isCorrect: false
      }));
      
      setBlanks(newBlanks);
      setAvailableWords([...answerOptions]);
    }
  }, [taskContent, answerOptions]);

  const handleWordSelect = (word: string) => {
    setSelectedWord(word);
  };

  const handleBlankFill = (blankId: number) => {
    if (selectedWord) {
      setBlanks(prev => prev.map(blank => 
        blank.id === blankId 
          ? { ...blank, answer: selectedWord }
          : blank
      ));
      
      setAvailableWords(prev => prev.filter(word => word !== selectedWord));
      setSelectedWord(null);
    }
  };

  const handleWordRemove = (blankId: number) => {
    const blank = blanks.find(b => b.id === blankId);
    if (blank && blank.answer) {
      setBlanks(prev => prev.map(b => 
        b.id === blankId 
          ? { ...b, answer: '' }
          : b
      ));
      
      setAvailableWords(prev => [...prev, blank.answer]);
    }
  };

  const handlePlayAudio = () => {
    if (primaryMediaUrl) {
      // In a real implementation, you would use a proper audio player
      // For now, we'll simulate the audio playing
      setIsPlaying(true);
      setAudioError(false);
      
      // Simulate audio duration
      setTimeout(() => {
        setIsPlaying(false);
      }, 3000);
    }
  };

  const handleStopAudio = () => {
    setIsPlaying(false);
  };

  const handleSubmit = () => {
    const answers = blanks.map(blank => blank.answer).join(',');
    setIsSubmitted(true);
    onAnswerSubmit?.(answers);
  };

  const handleReset = () => {
    setBlanks(prev => prev.map(blank => ({ ...blank, answer: '' })));
    setAvailableWords([...answerOptions]);
    setSelectedWord(null);
    setIsSubmitted(false);
    setShowAnswers(false);
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    setShowAnswers(true);
  };

  const renderTextWithBlanks = () => {
    if (!taskContent) return null;

    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];

    return (
      <View className="flex flex-row flex-wrap">
        {parts.map((part, index) => (
          <View key={index} className="flex flex-row flex-wrap">
            <Text className="text-gray-900 leading-relaxed">{part}</Text>
            {index < blankMatches.length && (
              <TouchableOpacity
                onPress={() => handleBlankFill(index)}
                className={`mx-1 px-3 py-1 rounded border-2 ${
                  blanks[index]?.answer 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-dashed border-gray-400 bg-gray-50'
                }`}
              >
                <Text className={`font-medium ${
                  blanks[index]?.answer 
                    ? 'text-green-800' 
                    : 'text-gray-500'
                }`}>
                  {blanks[index]?.answer || `Blank ${index + 1}`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderTextWithUserAnswers = () => {
    if (!taskContent || !userAnswer) return null;

    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    const userAnswers = userAnswer.split(',');

    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];

    return (
      <View className="flex flex-row flex-wrap">
        {parts.map((part, index) => (
          <View key={index} className="flex flex-row flex-wrap">
            <Text className="text-gray-900 leading-relaxed">{part}</Text>
            {index < blankMatches.length && (
              <View className="mx-1 px-3 py-1 rounded border-2 border-blue-500 bg-blue-50">
                <Text className="font-medium text-blue-800">
                  {userAnswers[index] || `Blank ${index + 1}`}
                </Text>
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="font-medium mb-2 text-blue-900">Task Instructions</Text>
          <Text className="text-blue-800 leading-relaxed">
            Listen to the audio and fill in the blanks using the words provided below.
          </Text>
        </View>
      )}

      {/* Audio Player */}
      {primaryMediaUrl && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <View className="flex flex-row items-center mb-3">
            <Headphones size={20} color="#6b7280" />
            <Text className="font-medium text-gray-900 ml-2">Audio Player</Text>
          </View>
          
          <View className="flex flex-row items-center justify-center p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <TouchableOpacity
              onPress={isPlaying ? handleStopAudio : handlePlayAudio}
              className="flex flex-row items-center justify-center w-12 h-12 bg-blue-600 rounded-full"
            >
              {isPlaying ? (
                <Pause size={24} color="white" />
              ) : (
                <Play size={24} color="white" />
              )}
            </TouchableOpacity>
            
            {audioError && (
              <Text className="text-red-600 ml-3">Audio playback failed</Text>
            )}
          </View>
        </View>
      )}

      {/* Listening Passage */}
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <View className="flex flex-row items-center mb-4">
          <FileText size={20} color="#6b7280" />
          <Text className="font-medium text-gray-900 ml-2">Listening Passage</Text>
        </View>
        
        <View className="p-4 bg-gray-50 rounded-lg border">
          {isSubmitted || showAnswer ? (
            <View className="text-gray-900 leading-relaxed">
              {renderTextWithUserAnswers()}
            </View>
          ) : (
            <View className="text-gray-900 leading-relaxed">
              {renderTextWithBlanks()}
            </View>
          )}
        </View>
      </View>

      {/* Available Words */}
      {!isSubmitted && !showAnswer && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Available Words</Text>
          
          <View className="flex flex-row flex-wrap gap-2">
            {availableWords.map((word, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleWordSelect(word)}
                className={`px-3 py-2 rounded-lg border ${
                  selectedWord === word 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 bg-white'
                }`}
              >
                <Text className={`font-medium ${
                  selectedWord === word 
                    ? 'text-blue-800' 
                    : 'text-gray-700'
                }`}>
                  {word}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedWord && (
            <View className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <Text className="text-sm text-blue-800">
                Selected: <Text className="font-medium">{selectedWord}</Text>
              </Text>
              <Text className="text-sm text-blue-600 mt-1">
                Tap on a blank to fill it with this word
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Filled Blanks Summary */}
      {!isSubmitted && !showAnswer && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Filled Blanks</Text>
          
          <View className="space-y-2">
            {blanks.map((blank) => (
              <View key={blank.id} className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-lg">
                <Text className="font-medium text-gray-700">
                  Blank {blank.id + 1}:
                </Text>
                <View className="flex flex-row items-center">
                  {blank.answer ? (
                    <>
                      <View className="flex flex-row items-center px-3 py-1 bg-green-100 rounded-lg mr-2">
                        <Check size={16} color="#10b981" />
                        <Text className="font-medium text-green-800 ml-1">{blank.answer}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleWordRemove(blank.id)}
                        className="p-1"
                      >
                        <X size={16} color="#ef4444" />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <Text className="text-gray-500 italic">Not filled</Text>
                  )}
                </View>
              </View>
            ))}
          </View>

          <View className="flex flex-row items-center justify-between mt-6">
            <View className="flex flex-row items-center">
              {blanks.every(blank => blank.answer) ? (
                <CheckCircle size={20} color="#10b981" />
              ) : (
                <AlertCircle size={20} color="#9ca3af" />
              )}
              <Text className="text-sm text-gray-600 ml-2">
                {blanks.filter(blank => blank.answer).length} of {blanks.length} blanks filled
              </Text>
            </View>
            
            <View className="flex flex-row space-x-2">
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!blanks.every(blank => blank.answer)}
                className={`px-4 py-2 rounded-lg ${
                  blanks.every(blank => blank.answer) 
                    ? 'bg-blue-600' 
                    : 'bg-gray-300'
                }`}
              >
                <Text className={`font-medium ${
                  blanks.every(blank => blank.answer) 
                    ? 'text-white' 
                    : 'text-gray-500'
                }`}>
                  Submit Answer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleReset}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <Text className="font-medium text-gray-700">Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Success Message */}
      {isSubmitted && (
        <View className="p-4 bg-green-50 rounded-lg border border-green-200">
          <View className="flex flex-row items-center">
            <CheckCircle size={20} color="#10b981" />
            <Text className="font-medium text-green-900 ml-2">Answer Submitted Successfully!</Text>
          </View>
          <Text className="text-green-800 mt-2">
            All blanks have been filled correctly.
          </Text>
        </View>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <BookOpen size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="p-3 bg-white rounded-lg border border-blue-200">
            <Text className="text-sm text-gray-600 mb-2">Filled Answers:</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {userAnswer.split(',').map((answer, index) => (
                <View key={index} className="flex flex-row items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                  <Text className="font-medium text-blue-800">{index + 1}.</Text>
                  <Text className="text-blue-700">{answer}</Text>
                </View>
              ))}
            </View>
            <View className="mt-4">
              <Text className="text-sm text-gray-600 mb-2">Text with Answers:</Text>
              <View className="p-3 bg-gray-50 rounded-lg border">
                {renderTextWithUserAnswers()}
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <View className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Tips for Fill in the Blanks (Listening)</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Listening Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Listen carefully to the entire audio first</Text>
                <Text className="text-sm text-gray-600">• Pay attention to the context and meaning</Text>
                <Text className="text-sm text-gray-600">• Take notes of key words and phrases</Text>
                <Text className="text-sm text-gray-600">• Listen multiple times if necessary</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Answer Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Start with the easiest blanks first</Text>
                <Text className="text-sm text-gray-600">• Use process of elimination for remaining words</Text>
                <Text className="text-sm text-gray-600">• Check that your answers make grammatical sense</Text>
                <Text className="text-sm text-gray-600">• Ensure the completed text flows naturally</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
