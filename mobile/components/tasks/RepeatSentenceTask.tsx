import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Play, Volume2 } from 'lucide-react-native';
import { VoiceRecorder, TextToSpeech } from '../audio';

interface RepeatSentenceTaskProps {
  taskContent: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const RepeatSentenceTask = ({ taskContent, userAnswer, showAnswer, onRecordingComplete, hideInstructions = false }: RepeatSentenceTaskProps) => {
  const handlePlayAnswer = () => {
    if (userAnswer) {
      // In React Native, you would use a library like react-native-sound or expo-av
      // For now, we'll just show an alert
      Alert.alert('Play Audio', 'Audio playback functionality would be implemented here');
    }
  };

  return (
    <View className="mt-4 space-y-6">
      {/* Audio Play Section */}
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="font-medium text-gray-900">Listen to the sentence:</Text>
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
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <Text className="font-medium mb-3 text-gray-900">Record your response:</Text>
        <View className="flex items-center justify-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <VoiceRecorder
            onRecordingComplete={onRecordingComplete}
            size="lg"
          />
          <Text className="text-gray-600 text-center mt-4">
            Tap to start recording your response
          </Text>
        </View>
      </View>

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <Volume2 size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="flex flex-row items-center p-3 bg-white rounded-lg border border-blue-200">
            <TouchableOpacity
              onPress={handlePlayAnswer}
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
            <Text className="font-medium">Instructions:</Text> Listen to the sentence and repeat it exactly. 
            You have 15 seconds to complete this task. Speak clearly and at a natural pace.
          </Text>
        </View>
      )}
    </View>
  );
};
