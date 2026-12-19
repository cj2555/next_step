import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Headphones, FileText } from 'lucide-react-native';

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
      setIsSubmitted(true);
      onAnswerSubmit?.(selectedWords.join(','));
    }
  };

  const handleReset = () => {
    setSelectedWords([]);
    setIsSubmitted(false);
    setShowAnswers(false);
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

  const isWordSelected = (word: string) => {
    return selectedWords.includes(word);
  };

  const isWordIncorrect = (word: string) => {
    if (!showAnswers) return false;
    return incorrectWords.includes(word);
  };

  const renderTranscription = () => {
    if (!transcription) return null;

    // Split the transcription into words
    const words = transcription.split(' ');
    
    return (
      <View className="flex flex-row flex-wrap">
        {words.map((word, index) => {
          const cleanWord = word.replace(/[.,!?;:]/g, '');
          const isSelected = isWordSelected(cleanWord);
          const isIncorrect = isWordIncorrect(cleanWord);
          
          return (
            <TouchableOpacity
              key={index}
              onPress={() => handleWordClick(cleanWord)}
              className={`mx-1 my-1 px-2 py-1 rounded ${
                isSelected 
                  ? 'bg-red-200 border-2 border-red-500' 
                  : isIncorrect
                  ? 'bg-yellow-100 border border-yellow-400'
                  : 'bg-gray-100 border border-gray-300'
              }`}
            >
              <Text className={`text-sm ${
                isSelected 
                  ? 'text-red-800 font-bold' 
                  : isIncorrect
                  ? 'text-yellow-800'
                  : 'text-gray-700'
              }`}>
                {word}
              </Text>
            </TouchableOpacity>
          );
        })}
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
            Listen to the audio and highlight the incorrect words in the transcription below.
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

      {/* Transcription */}
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <View className="flex flex-row items-center mb-4">
          <FileText size={20} color="#6b7280" />
          <Text className="font-medium text-gray-900 ml-2">Transcription</Text>
        </View>
        
        <View className="p-4 bg-gray-50 rounded-lg border">
          {renderTranscription()}
        </View>
      </View>

      {/* Progress and Actions */}
      {!isSubmitted && !showAnswer && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <View className="flex flex-row items-center justify-between mb-4">
            <View className="flex flex-row items-center">
              {selectedWords.length > 0 ? (
                <CheckCircle size={20} color="#10b981" />
              ) : (
                <AlertCircle size={20} color="#9ca3af" />
              )}
              <Text className="text-sm text-gray-600 ml-2">
                {selectedWords.length} word{selectedWords.length !== 1 ? 's' : ''} highlighted
              </Text>
            </View>
            
            <View className="flex flex-row space-x-2">
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={selectedWords.length === 0}
                className={`px-4 py-2 rounded-lg ${
                  selectedWords.length > 0 
                    ? 'bg-blue-600' 
                    : 'bg-gray-300'
                }`}
              >
                <Text className={`font-medium ${
                  selectedWords.length > 0 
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
            Highlighted words: {selectedWords.join(', ')}
          </Text>
        </View>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <FileText size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="p-3 bg-white rounded-lg border border-blue-200">
            <Text className="text-sm text-gray-600 mb-2">Highlighted Words:</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {userAnswer.split(',').map((word, index) => (
                <View key={index} className="flex flex-row items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                  <Text className="font-medium text-blue-800">{index + 1}.</Text>
                  <Text className="text-blue-700">{word}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <View className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Tips for Highlight Incorrect Words</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Listening Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Listen carefully to the audio</Text>
                <Text className="text-sm text-gray-600">• Compare what you hear with the transcription</Text>
                <Text className="text-sm text-gray-600">• Look for words that don't match the audio</Text>
                <Text className="text-sm text-gray-600">• Pay attention to pronunciation differences</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Answer Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Read the transcription while listening</Text>
                <Text className="text-sm text-gray-600">• Highlight words that sound different</Text>
                <Text className="text-sm text-gray-600">• Focus on pronunciation, not spelling</Text>
                <Text className="text-sm text-gray-600">• Listen multiple times if needed</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
