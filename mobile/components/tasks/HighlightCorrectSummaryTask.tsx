import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Headphones, FileText } from 'lucide-react-native';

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

  const isOptionSelected = (optionKey: string) => {
    return selectedOption === optionKey;
  };

  const isCorrectOption = (optionKey: string) => {
    if (!showAnswers || !expectedAnswer) return false;
    return optionKey === expectedAnswer;
  };

  const isIncorrectOption = (optionKey: string) => {
    if (!showAnswers || !expectedAnswer) return false;
    return optionKey !== expectedAnswer && selectedOption === optionKey;
  };

  return (
    <View className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="font-medium mb-2 text-blue-900">Task Instructions</Text>
          <Text className="text-blue-800 leading-relaxed">
            Listen to the audio and select the summary that best matches what you heard.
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

      {/* Summary Options */}
      {answerOptions && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <View className="flex flex-row items-center mb-4">
            <FileText size={20} color="#6b7280" />
            <Text className="font-medium text-gray-900 ml-2">Select the Correct Summary</Text>
          </View>
          
          <ScrollView className="space-y-3">
            {Object.entries(answerOptions).map(([key, value]) => {
              const isSelected = isOptionSelected(key);
              const isCorrect = isCorrectOption(key);
              const isIncorrect = isIncorrectOption(key);
              
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => handleOptionChange(key)}
                  className={`p-4 rounded-lg border-2 ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-50' 
                      : isCorrect
                      ? 'border-green-500 bg-green-50'
                      : isIncorrect
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-300 bg-white'
                  }`}
                >
                  <View className="flex flex-row items-start">
                    <View className={`w-6 h-6 rounded-full border-2 mr-3 mt-1 ${
                      isSelected 
                        ? 'border-blue-500 bg-blue-500' 
                        : isCorrect
                        ? 'border-green-500 bg-green-500'
                        : isIncorrect
                        ? 'border-red-500 bg-red-500'
                        : 'border-gray-300'
                    }`}>
                      {(isSelected || isCorrect || isIncorrect) && (
                        <View className="w-full h-full rounded-full bg-white flex items-center justify-center">
                          <CheckCircle size={12} color={
                            isCorrect ? '#10b981' : isIncorrect ? '#ef4444' : '#3b82f6'
                          } />
                        </View>
                      )}
                    </View>
                    
                    <View className="flex-1">
                      <Text className={`text-sm font-medium mb-2 ${
                        isSelected 
                          ? 'text-blue-800' 
                          : isCorrect
                          ? 'text-green-800'
                          : isIncorrect
                          ? 'text-red-800'
                          : 'text-gray-700'
                      }`}>
                        {key}
                      </Text>
                      <Text className={`text-sm leading-relaxed ${
                        isSelected 
                          ? 'text-blue-700' 
                          : isCorrect
                          ? 'text-green-700'
                          : isIncorrect
                          ? 'text-red-700'
                          : 'text-gray-600'
                      }`}>
                        {value}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Progress and Actions */}
      {!isSubmitted && !showAnswer && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <View className="flex flex-row items-center justify-between mb-4">
            <View className="flex flex-row items-center">
              {selectedOption ? (
                <CheckCircle size={20} color="#10b981" />
              ) : (
                <AlertCircle size={20} color="#9ca3af" />
              )}
              <Text className="text-sm text-gray-600 ml-2">
                {selectedOption ? 'Summary selected' : 'No summary selected'}
              </Text>
            </View>
            
            <View className="flex flex-row space-x-2">
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!selectedOption}
                className={`px-4 py-2 rounded-lg ${
                  selectedOption 
                    ? 'bg-blue-600' 
                    : 'bg-gray-300'
                }`}
              >
                <Text className={`font-medium ${
                  selectedOption 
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
            Selected summary: {selectedOption}
          </Text>
        </View>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <CheckCircle size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="p-3 bg-white rounded-lg border border-blue-200">
            <Text className="text-sm text-gray-600 mb-2">Selected Summary:</Text>
            <View className="flex flex-row items-start p-3 bg-blue-100 rounded-lg">
              <CheckCircle size={16} color="#2563eb" className="mt-1 mr-3" />
              <View className="flex-1">
                <Text className="font-medium text-blue-800 mr-2">{userAnswer}:</Text>
                <Text className="text-blue-700">{answerOptions?.[userAnswer]}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <View className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Tips for Highlight Correct Summary</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Listening Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Listen carefully to the main ideas</Text>
                <Text className="text-sm text-gray-600">• Focus on key points and supporting details</Text>
                <Text className="text-sm text-gray-600">• Pay attention to the overall message</Text>
                <Text className="text-sm text-gray-600">• Note the speaker's main argument</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Answer Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Read all summary options carefully</Text>
                <Text className="text-sm text-gray-600">• Compare each option with what you heard</Text>
                <Text className="text-sm text-gray-600">• Look for the most accurate summary</Text>
                <Text className="text-sm text-gray-600">• Avoid options with incorrect details</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
