import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { CheckCircle, AlertCircle, Volume2, Play, Pause, Square, Headphones } from 'lucide-react-native';

interface ListeningMultipleChoiceTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const ListeningMultipleChoiceTask = ({ 
  taskContent, 
  primaryMediaUrl,
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: ListeningMultipleChoiceTaskProps) => {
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

  const isOptionCorrect = (optionKey: string) => {
    if (!showAnswers || !expectedAnswer) return null;
    return optionKey === expectedAnswer;
  };

  return (
    <View className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="font-medium mb-2 text-blue-900">Task Instructions</Text>
          <Text className="text-blue-800 leading-relaxed">
            Listen to the audio and select the correct answer. You can play the audio multiple times.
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

      {/* Answer Options */}
      {answerOptions && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Select the Correct Answer</Text>
          
          <View className="space-y-3">
            {Object.entries(answerOptions).map(([key, value]) => (
              <TouchableOpacity
                key={key}
                onPress={() => handleOptionChange(key)}
                className={`flex flex-row items-start p-3 border rounded-lg ${
                  selectedOption === key 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 bg-white'
                }`}
              >
                <View className={`w-5 h-5 rounded-full border-2 mr-3 mt-1 ${
                  selectedOption === key 
                    ? 'border-blue-500 bg-blue-500' 
                    : 'border-gray-300'
                }`}>
                  {selectedOption === key && (
                    <View className="w-full h-full rounded-full bg-white" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="font-medium text-blue-600 mr-2">{key}:</Text>
                  <Text className="text-gray-700 leading-relaxed">{value}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View className="flex flex-row items-center justify-between mt-6">
            <View className="flex flex-row items-center">
              {selectedOption ? (
                <CheckCircle size={20} color="#10b981" />
              ) : (
                <AlertCircle size={20} color="#9ca3af" />
              )}
              <Text className="text-sm text-gray-600 ml-2">
                {selectedOption ? 'Option selected' : 'No option selected'}
              </Text>
            </View>
            
            <View className="flex flex-row space-x-2">
              {!isSubmitted && (
                <>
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
                      selectedOption ? 'text-white' : 'text-gray-500'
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
                </>
              )}
              {isSubmitted && (
                <TouchableOpacity
                  onPress={handleReset}
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <Text className="font-medium text-gray-700">Try Again</Text>
                </TouchableOpacity>
              )}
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
            Your selected answer: <Text className="font-medium">{selectedOption}</Text>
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
            <Text className="text-sm text-gray-600 mb-2">Selected Option:</Text>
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
          <Text className="font-medium mb-4 text-gray-900">Tips for Multiple Choice Listening (Single Answer)</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Listening Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Listen carefully to the entire audio before making a selection</Text>
                <Text className="text-sm text-gray-600">• Pay attention to key words and phrases mentioned</Text>
                <Text className="text-sm text-gray-600">• Listen for specific details, not just general topics</Text>
                <Text className="text-sm text-gray-600">• Take notes if needed to remember important points</Text>
                <Text className="text-sm text-gray-600">• Listen multiple times if necessary</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Answer Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Read all options before listening</Text>
                <Text className="text-sm text-gray-600">• Select the option that best matches what you heard</Text>
                <Text className="text-sm text-gray-600">• Be careful not to select options that are contradicted</Text>
                <Text className="text-sm text-gray-600">• Consider the context and main ideas discussed</Text>
                <Text className="text-sm text-gray-600">• Review your selection before submitting</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
