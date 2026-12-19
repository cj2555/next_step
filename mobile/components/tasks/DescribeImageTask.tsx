import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { Play, Volume2 } from 'lucide-react-native';
import { VoiceRecorder } from '../audio';

interface DescribeImageTaskProps {
  taskContent: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const DescribeImageTask = ({ taskContent, userAnswer, showAnswer, onRecordingComplete, hideInstructions = false }: DescribeImageTaskProps) => {

  return (
    <View className="mt-4 p-4 bg-gray-50 rounded-lg">
      <Text className="font-medium mb-4 text-gray-900">Describe Image Task</Text>
      
      {/* Image Display Section */}
      <View className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
        <Text className="font-medium mb-3 text-gray-900">Look at the image below:</Text>
        <View className="flex items-center justify-center p-8 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
          <View className="items-center">
            <View className="w-64 h-48 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg items-center justify-center mb-4">
              <Text className="text-white text-lg font-medium">Sample Image</Text>
            </View>
            <Text className="text-sm text-gray-500">
              [Dummy image placeholder - replace with actual image]
            </Text>
          </View>
        </View>
      </View>
      
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-2 text-gray-900">Task Instructions:</Text>
          <Text className="text-gray-900 leading-relaxed">
            {taskContent || "Look at the image and describe what you see in detail. You have 40 seconds to prepare and 40 seconds to speak."}
          </Text>
        </View>
      )}
      
      {/* Voice Recording Section */}
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <Text className="font-medium mb-3 text-gray-900">Record your description:</Text>
        <View className="flex items-center justify-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <VoiceRecorder
            onRecordingComplete={onRecordingComplete}
            size="lg"
          />
          <Text className="text-gray-600 text-center mt-4">
            Tap to start recording your description
          </Text>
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
    </View>
  );
};
