import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Check, X } from 'lucide-react-native';

interface MultipleChoiceMultipleAnswersTaskProps {
  taskContent: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const MultipleChoiceMultipleAnswersTask = ({ 
  taskContent, 
  answerOptions = {},
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: MultipleChoiceMultipleAnswersTaskProps) => {
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  const options = Object.entries(answerOptions);

  const handleOptionToggle = (optionKey: string) => {
    if (isSubmitted) return;
    
    setSelectedAnswers(prev => 
      prev.includes(optionKey) 
        ? prev.filter(key => key !== optionKey)
        : [...prev, optionKey]
    );
  };

  const handleSubmit = () => {
    if (selectedAnswers.length === 0) {
      Alert.alert('Error', 'Please select at least one answer.');
      return;
    }
    
    setIsSubmitted(true);
    const answer = selectedAnswers.join(',');
    onAnswerSubmit?.(answer);
    console.log('Answer submitted:', answer);
  };

  const handleCheckAnswers = () => {
    if (!expectedAnswer) return;
    
    const correctAnswers = expectedAnswer.split(',');
    setShowAnswers(true);
  };

  const handleReset = () => {
    setSelectedAnswers([]);
    setIsSubmitted(false);
    setShowAnswers(false);
  };

  const isCorrect = (optionKey: string) => {
    if (!showAnswers || !expectedAnswer) return null;
    const correctAnswers = expectedAnswer.split(',');
    return correctAnswers.includes(optionKey);
  };

  return (
    <View className="mt-4 p-4 bg-gray-50 rounded-lg">
      <Text className="font-medium mb-4 text-gray-900">Multiple Choice - Multiple Answers</Text>
      
      {/* Task Content */}
      <View className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
        <Text className="text-gray-900 leading-relaxed">{taskContent}</Text>
      </View>

      {/* Instructions */}
      {!hideInstructions && (
        <View className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="text-sm text-blue-800">
            <Text className="font-medium">Instructions:</Text> Select all correct answers. 
            You can choose multiple options. You have 2-3 minutes to complete this task.
          </Text>
        </View>
      )}

      {/* Answer Options */}
      <View className="mb-6 space-y-3">
        {options.map(([key, value]) => {
          const isSelected = selectedAnswers.includes(key);
          const isCorrectAnswer = isCorrect(key);
          
          return (
            <TouchableOpacity
              key={key}
              onPress={() => handleOptionToggle(key)}
              disabled={isSubmitted}
              className={`p-4 rounded-lg border-2 ${
                isSubmitted
                  ? isCorrectAnswer === true
                    ? 'bg-green-50 border-green-300'
                    : isCorrectAnswer === false
                    ? 'bg-red-50 border-red-300'
                    : 'bg-gray-50 border-gray-300'
                  : isSelected
                  ? 'bg-teal-50 border-teal-300'
                  : 'bg-white border-gray-300'
              }`}
            >
              <View className="flex-row items-center">
                <View className={`w-6 h-6 rounded-full border-2 mr-3 items-center justify-center ${
                  isSubmitted
                    ? isCorrectAnswer === true
                      ? 'bg-green-500 border-green-500'
                      : isCorrectAnswer === false
                      ? 'bg-red-500 border-red-500'
                      : 'bg-gray-300 border-gray-300'
                    : isSelected
                    ? 'bg-teal-500 border-teal-500'
                    : 'bg-white border-gray-300'
                }`}>
                  {isSelected && (
                    <Check size={16} color="white" />
                  )}
                  {isSubmitted && isCorrectAnswer === false && (
                    <X size={16} color="white" />
                  )}
                </View>
                <Text className={`flex-1 ${
                  isSubmitted
                    ? isCorrectAnswer === true
                      ? 'text-green-800'
                      : isCorrectAnswer === false
                      ? 'text-red-800'
                      : 'text-gray-600'
                    : isSelected
                    ? 'text-teal-800'
                    : 'text-gray-900'
                }`}>
                  {value}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Action Buttons */}
      <View className="flex-row space-x-3">
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitted || selectedAnswers.length === 0}
          className={`flex-1 rounded-lg py-3 ${
            isSubmitted || selectedAnswers.length === 0
              ? 'bg-gray-300'
              : 'bg-teal-600'
          }`}
        >
          <Text className="text-white font-medium text-center">
            {isSubmitted ? 'Submitted' : 'Submit Answer'}
          </Text>
        </TouchableOpacity>
        
        {isSubmitted && (
          <>
            <TouchableOpacity
              onPress={handleCheckAnswers}
              className="bg-blue-600 rounded-lg py-3 px-4"
            >
              <Text className="text-white font-medium">Check Answers</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleReset}
              className="bg-gray-200 rounded-lg py-3 px-4"
            >
              <Text className="text-gray-700 font-medium">Reset</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <Check size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="p-3 bg-white rounded-lg border border-blue-200">
            <Text className="text-sm text-gray-600 mb-2">Selected Options:</Text>
            <View className="space-y-2">
              {userAnswer.split(',').map((optionKey) => {
                const optionText = answerOptions?.[optionKey];
                return (
                  <View key={optionKey} className="flex flex-row items-start p-3 bg-blue-100 rounded-lg">
                    <Check size={16} color="#2563eb" className="mt-1 mr-3" />
                    <View className="flex-1">
                      <Text className="font-medium text-blue-800">{optionKey}:</Text>
                      <Text className="text-blue-700">{optionText}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* Success Message */}
      {isSubmitted && (
        <View className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
          <Text className="text-sm text-green-800">
            ✓ Your answers have been submitted successfully!
          </Text>
        </View>
      )}
    </View>
  );
};
