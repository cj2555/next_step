import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Play, Pause, Square, Mic, MicOff, Volume2, VolumeX, Clock } from 'lucide-react-native';

interface RetellLectureTaskProps {
  taskContent: string;
  primaryMediaUrl?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  hideInstructions?: boolean;
}

export const RetellLectureTask = ({ 
  taskContent, 
  primaryMediaUrl,
  userAnswer,
  showAnswer,
  onRecordingComplete,
  hideInstructions = false 
}: RetellLectureTaskProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const [preparationTime, setPreparationTime] = useState(10);
  const [responseTime, setResponseTime] = useState(40);
  const [isPreparationPhase, setIsPreparationPhase] = useState(false);
  const [isResponsePhase, setIsResponsePhase] = useState(false);

  const handleRecordingComplete = (audioUrl: string) => {
    setRecordedAudioUrl(audioUrl);
    setIsRecording(false);
    setIsResponsePhase(false);
    onRecordingComplete?.(audioUrl);
  };

  const handlePlayRecording = () => {
    if (!recordedAudioUrl) return;

    if (isPlayingRecording) {
      // Stop audio playback
      setIsPlayingRecording(false);
    } else {
      // Start audio playback
      setIsPlayingRecording(true);
      // Simulate audio duration
      setTimeout(() => {
        setIsPlayingRecording(false);
      }, 3000);
    }
  };

  const handleStartPreparation = () => {
    setIsPreparationPhase(true);
    setPreparationTime(10);
    
    const timer = setInterval(() => {
      setPreparationTime(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsPreparationPhase(false);
          handleStartResponse();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleStartResponse = () => {
    setIsResponsePhase(true);
    setResponseTime(40);
    
    const timer = setInterval(() => {
      setResponseTime(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsResponsePhase(false);
          setIsRecording(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    handleStartResponse();
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setIsResponsePhase(false);
    // Simulate recording completion
    const mockAudioUrl = `recording_${Date.now()}.wav`;
    handleRecordingComplete(mockAudioUrl);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="font-medium mb-2 text-blue-900">Task Instructions</Text>
          <Text className="text-blue-800 leading-relaxed">
            You will hear a lecture. After listening to the lecture, retell the lecture in your own words.
          </Text>
        </View>
      )}

      {/* Audio Player */}
      {primaryMediaUrl && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <View className="flex flex-row items-center mb-3">
            <Volume2 size={20} color="#6b7280" />
            <Text className="font-medium text-gray-900 ml-2">Lecture Audio</Text>
          </View>
          
          <View className="flex flex-row items-center justify-center p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Play Audio', 'Audio playback functionality would be implemented here');
              }}
              className="flex flex-row items-center justify-center w-12 h-12 bg-blue-600 rounded-full"
            >
              <Play size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Timer Display */}
      {(isPreparationPhase || isResponsePhase) && (
        <View className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <View className="flex flex-row items-center justify-center">
            <Clock size={20} color="#d97706" />
            <Text className="font-medium text-yellow-900 ml-2">
              {isPreparationPhase ? 'Preparation Time' : 'Response Time'}
            </Text>
          </View>
          <Text className="text-3xl font-bold text-yellow-800 text-center mt-2">
            {formatTime(isPreparationPhase ? preparationTime : responseTime)}
          </Text>
        </View>
      )}

      {/* Recording Controls */}
      {!isPreparationPhase && !isResponsePhase && !recordedAudioUrl && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Recording Controls</Text>
          
          <View className="flex flex-row items-center justify-center space-x-4">
            <TouchableOpacity
              onPress={handleStartPreparation}
              className="flex flex-row items-center px-6 py-3 bg-green-600 rounded-lg"
            >
              <Play size={20} color="white" />
              <Text className="text-white font-medium ml-2">Start Preparation</Text>
            </TouchableOpacity>
          </View>
          
          <Text className="text-sm text-gray-600 text-center mt-3">
            You will have 10 seconds to prepare, then 40 seconds to record your response
          </Text>
        </View>
      )}

      {/* Recording Phase */}
      {isResponsePhase && (
        <View className="p-4 bg-red-50 rounded-lg border border-red-200">
          <View className="flex flex-row items-center justify-center mb-4">
            <Mic size={20} color="#dc2626" />
            <Text className="font-medium text-red-900 ml-2">Recording in Progress</Text>
          </View>
          
          <View className="flex flex-row items-center justify-center space-x-4">
            <TouchableOpacity
              onPress={handleStopRecording}
              className="flex flex-row items-center px-6 py-3 bg-red-600 rounded-lg"
            >
              <Square size={20} color="white" />
              <Text className="text-white font-medium ml-2">Stop Recording</Text>
            </TouchableOpacity>
          </View>
          
          <Text className="text-sm text-red-600 text-center mt-3">
            Speak clearly and retell the lecture in your own words
          </Text>
        </View>
      )}

      {/* Recording Complete */}
      {recordedAudioUrl && (
        <View className="p-4 bg-green-50 rounded-lg border border-green-200">
          <View className="flex flex-row items-center justify-center mb-4">
            <Mic size={20} color="#10b981" />
            <Text className="font-medium text-green-900 ml-2">Recording Complete</Text>
          </View>
          
          <View className="flex flex-row items-center justify-center space-x-4">
            <TouchableOpacity
              onPress={handlePlayRecording}
              className="flex flex-row items-center px-6 py-3 bg-blue-600 rounded-lg"
            >
              {isPlayingRecording ? (
                <Pause size={20} color="white" />
              ) : (
                <Play size={20} color="white" />
              )}
              <Text className="text-white font-medium ml-2">
                {isPlayingRecording ? 'Pause' : 'Play'} Recording
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => {
                setRecordedAudioUrl(null);
                setIsPlayingRecording(false);
              }}
              className="flex flex-row items-center px-6 py-3 bg-gray-600 rounded-lg"
            >
              <Square size={20} color="white" />
              <Text className="text-white font-medium ml-2">Record Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <Volume2 size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="flex flex-row items-center p-3 bg-white rounded-lg border border-blue-200">
            <TouchableOpacity
              onPress={handlePlayRecording}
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

      {/* Tips Section */}
      {!hideInstructions && (
        <View className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Tips for Re-tell Lecture</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Listening Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Listen carefully to the main ideas and key points</Text>
                <Text className="text-sm text-gray-600">• Take mental notes of the structure and flow</Text>
                <Text className="text-sm text-gray-600">• Pay attention to examples and supporting details</Text>
                <Text className="text-sm text-gray-600">• Note the speaker's conclusion or summary</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Speaking Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Start with the main topic or theme</Text>
                <Text className="text-sm text-gray-600">• Include key points in logical order</Text>
                <Text className="text-sm text-gray-600">• Use your own words, not exact quotes</Text>
                <Text className="text-sm text-gray-600">• Speak clearly and at a natural pace</Text>
                <Text className="text-sm text-gray-600">• Conclude with a summary of the main points</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
