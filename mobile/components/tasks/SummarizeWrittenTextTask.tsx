import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Send, RotateCcw, FileText } from 'lucide-react-native';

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
  const [answer, setAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (answer.trim().length < 10) {
      Alert.alert('Error', 'Please write at least 10 words for your summary.');
      return;
    }
    
    setIsSubmitted(true);
    onAnswerSubmit?.(answer);
    console.log('Answer submitted:', answer);
  };

  const handleReset = () => {
    setAnswer('');
    setIsSubmitted(false);
  };

  const wordCount = answer.trim().split(/\s+/).filter(word => word.length > 0).length;

  return (
    <View className="mt-4 p-4 bg-gray-50 rounded-lg">
      <Text className="font-medium mb-4 text-gray-900">Summarize Written Text</Text>
      
      {/* Task Content */}
      <View className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
        <Text className="text-sm font-medium mb-2 text-gray-700">Read the text below:</Text>
        <Text className="text-gray-900 leading-relaxed">{taskContent}</Text>
      </View>

      {/* Instructions */}
      {!hideInstructions && (
        <View className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="text-sm text-blue-800">
            <Text className="font-medium">Instructions:</Text> Summarize the text in one sentence. 
            Your response should be between 5-75 words. You have 10 minutes to complete this task.
          </Text>
        </View>
      )}

      {/* Answer Input */}
      <View className="mb-4 p-4 bg-white rounded-lg border border-gray-200">
        <Text className="font-medium mb-2 text-gray-900">Your Summary:</Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-4 text-base min-h-[120px] text-gray-900"
          placeholder="Write your summary here..."
          value={answer}
          onChangeText={setAnswer}
          multiline
          textAlignVertical="top"
          editable={!isSubmitted}
        />
        <View className="flex-row justify-between items-center mt-2">
          <Text className="text-sm text-gray-500">
            Word count: {wordCount}/75
          </Text>
          <Text className="text-sm text-gray-500">
            {75 - wordCount} words remaining
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="flex-row space-x-3">
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitted || answer.trim().length < 10}
          className={`flex-1 rounded-lg py-3 flex-row items-center justify-center ${
            isSubmitted || answer.trim().length < 10 
              ? 'bg-gray-300' 
              : 'bg-teal-600'
          }`}
        >
          <Send size={20} color="white" />
          <Text className="text-white font-medium ml-2">
            {isSubmitted ? 'Submitted' : 'Submit Answer'}
          </Text>
        </TouchableOpacity>
        
        {isSubmitted && (
          <TouchableOpacity
            onPress={handleReset}
            className="bg-gray-200 rounded-lg py-3 px-4 flex-row items-center"
          >
            <RotateCcw size={20} color="#6B7280" />
            <Text className="text-gray-700 font-medium ml-2">Reset</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <FileText size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="p-3 bg-white rounded-lg border border-blue-200">
            <Text className="text-sm text-gray-600 mb-2">Your Summary:</Text>
            <View className="p-3 bg-gray-50 rounded-lg border">
              <Text className="text-gray-900 leading-relaxed">
                {userAnswer}
              </Text>
            </View>
            <View className="mt-3 flex flex-row items-center">
              <Text className="text-sm text-gray-600">
                Word Count: <Text className="font-medium text-blue-800">{userAnswer.trim().split(/\s+/).filter(word => word.length > 0).length}</Text>
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Success Message */}
      {isSubmitted && (
        <View className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
          <Text className="text-sm text-green-800">
            ✓ Your summary has been submitted successfully!
          </Text>
        </View>
      )}
    </View>
  );
};
