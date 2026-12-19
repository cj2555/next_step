import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Play, Volume2 } from 'lucide-react-native';
import { VoiceRecorder, TextToSpeech } from '../audio';

interface AnswerShortQuestionTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const AnswerShortQuestionTask = ({ 
  taskContent, 
  primaryMediaUrl,
  userAnswer,
  showAnswer,
  onRecordingComplete,
  hideInstructions = false
}: AnswerShortQuestionTaskProps) => {

  return (
    <View className="mt-4 p-4 bg-gray-50 rounded-lg">
      <Text className="font-medium mb-4 text-gray-900">Answer Short Question</Text>
      
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="font-medium mb-2 text-blue-900">Task Instructions</Text>
          <Text className="text-blue-800 leading-relaxed">
            {taskContent || "You will hear a question. Please give a simple and short answer. Often just one or a few words is enough."}
          </Text>
        </View>
      )}

      {/* Audio Question Section */}
      <View className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="font-medium text-gray-900">Listen to the Question</Text>
          <TextToSpeech 
            text={taskContent} 
            size="lg"
            autoPlay={true}
          />
        </View>
        
        <View className="p-4 bg-gray-50 rounded-lg">
          <Text className="text-lg text-gray-900 leading-relaxed">
            {taskContent}
          </Text>
        </View>
      </View>

      {/* Recording Section */}
      <View className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
        <Text className="font-medium mb-4 text-gray-900">Record Your Answer</Text>
        
        <View className="space-y-4">
          <Text className="text-sm text-gray-600">
            After listening to the question, tap the microphone button to start recording your short answer.
          </Text>
          
          <View className="flex items-center justify-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <VoiceRecorder
              onRecordingComplete={onRecordingComplete}
              size="lg"
            />
          </View>
        </View>
      </View>

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <Volume2 size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="flex flex-row items-center p-3 bg-white rounded-lg border border-blue-200">
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Play Audio', 'Audio playback functionality would be implemented here');
              }}
              className="flex flex-row items-center px-4 py-2 bg-blue-600 rounded-lg"
            >
              <Play size={16} color="white" />
              <Text className="text-white ml-2">Play Recording</Text>
            </TouchableOpacity>
            <Text className="text-sm text-gray-600 ml-3">
              Tap to listen to your recorded answer
            </Text>
          </View>
        </View>
      )}

      {/* Instructions */}
      {!hideInstructions && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="text-sm text-blue-800">
            <Text className="font-medium">Instructions:</Text> Answer the question in one word or a few words. 
            You have 10 seconds to complete this task.
          </Text>
        </View>
      )}
    </View>
  );
};
