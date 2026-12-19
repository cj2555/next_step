import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Mic, Play, Pause, Volume2, Clock, Target, ArrowLeft } from 'lucide-react-native';
import { apiClient } from '../lib';

interface PracticeTask {
  id: number;
  task_content: string;
  primary_media_url?: string;
  task_type: {
    task_name: string;
  };
  student_response?: {
    id: number;
    student_answer: string;
    response_submitted_at: string;
    status: string;
  };
}

interface ShadowingPageProps {
  onBack: () => void;
}

const ShadowingPage: React.FC<ShadowingPageProps> = ({ onBack }) => {
  const [tasks, setTasks] = useState<PracticeTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [shadowingMode, setShadowingMode] = useState<'listen' | 'shadow' | 'compare'>('listen');

  const currentTask = tasks[currentTaskIndex];

  useEffect(() => {
    fetchReadAloudTasks();
  }, []);

  const fetchReadAloudTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch Read Aloud tasks specifically for shadowing
      const response = await apiClient.get('/practice-tasks?task_type_id=1&per_page=50'); // Assuming Read Aloud has task_type_id=1
      
      if (response.success && response.data) {
        setTasks(response.data);
      } else {
        throw new Error('Failed to fetch tasks');
      }
    } catch (err) {
      console.error('Error fetching Read Aloud tasks:', err);
      setError('Failed to load shadowing tasks');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = () => {
    if (currentTask?.primary_media_url) {
      setIsPlaying(true);
      // In a real implementation, you would use a proper audio player
      setTimeout(() => setIsPlaying(false), 3000);
    }
  };

  const handleStartShadowing = () => {
    setShadowingMode('shadow');
    setIsRecording(true);
    // In a real implementation, you would start recording
    setTimeout(() => {
      setIsRecording(false);
      setShadowingMode('compare');
    }, 3000);
  };

  const handleNextTask = () => {
    if (currentTaskIndex < tasks.length - 1) {
      setCurrentTaskIndex(prev => prev + 1);
      setShadowingMode('listen');
    }
  };

  const handlePreviousTask = () => {
    if (currentTaskIndex > 0) {
      setCurrentTaskIndex(prev => prev - 1);
      setShadowingMode('listen');
    }
  };

  const getModeDescription = () => {
    switch (shadowingMode) {
      case 'listen':
        return 'Listen carefully to the audio and understand the pronunciation, rhythm, and intonation.';
      case 'shadow':
        return 'Now repeat after the speaker. Try to match their pronunciation, rhythm, and pace.';
      case 'compare':
        return 'Compare your recording with the original. Notice the differences and practice again.';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white px-6 py-8">
        <View className="flex-1 justify-center items-center">
          <View className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
          <Text className="text-gray-600">Loading shadowing tasks...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-white px-6 py-8">
        <View className="flex-1 justify-center items-center">
          <Text className="text-xl font-bold text-gray-900 mb-4">Error Loading Tasks</Text>
          <Text className="text-gray-600 mb-6 text-center">{error}</Text>
          <TouchableOpacity onPress={fetchReadAloudTasks} className="bg-teal-500 rounded-lg px-6 py-3">
            <Text className="text-white font-medium">Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (tasks.length === 0) {
    return (
      <View className="flex-1 bg-white px-6 py-8">
        <View className="flex-1 justify-center items-center">
          <Text className="text-xl font-bold text-gray-900 mb-4">No Shadowing Tasks Available</Text>
          <Text className="text-gray-600 mb-6 text-center">There are no Read Aloud tasks available for shadowing practice.</Text>
          <TouchableOpacity onPress={onBack} className="bg-teal-500 rounded-lg px-6 py-3">
            <Text className="text-white font-medium">Go to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 py-4 pt-12">
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity onPress={onBack} className="flex-row items-center">
            <ArrowLeft size={24} color="#6B7280" />
            <Text className="text-gray-600 ml-2">Back to Dashboard</Text>
          </TouchableOpacity>
          <View className="bg-gray-100 rounded-full px-3 py-1">
            <Text className="text-sm text-gray-700">
              Task {currentTaskIndex + 1} of {tasks.length}
            </Text>
          </View>
        </View>

        <View className="mb-4">
          <Text className="text-2xl font-bold text-gray-900 mb-2">Shadowing Practice</Text>
          <Text className="text-gray-600">Improve your pronunciation by shadowing Read Aloud tasks</Text>
        </View>

        {/* Progress Bar */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between text-sm text-gray-600 mb-2">
            <Text className="text-sm text-gray-600">Progress</Text>
            <Text className="text-sm text-gray-600">{Math.round(((currentTaskIndex + 1) / tasks.length) * 100)}%</Text>
          </View>
          <View className="w-full bg-gray-200 rounded-full h-2">
            <View 
              className="bg-teal-500 h-2 rounded-full"
              style={{ width: `${((currentTaskIndex + 1) / tasks.length) * 100}%` }}
            />
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Current Task */}
        {currentTask && (
          <View className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <View className="flex-row items-center mb-4">
              <Mic size={20} color="#6B7280" />
              <Text className="font-medium text-gray-900 ml-2">Read Aloud - Shadowing Practice</Text>
            </View>

            {/* Mode Indicator */}
            <View className="mb-6">
              <View className="flex-row items-center space-x-4 mb-4">
                <View className={`flex-row items-center px-3 py-2 rounded-lg ${
                  shadowingMode === 'listen' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  <Volume2 size={16} color={shadowingMode === 'listen' ? "#1D4ED8" : "#6B7280"} />
                  <Text className={`ml-2 text-sm ${
                    shadowingMode === 'listen' ? 'text-blue-800' : 'text-gray-600'
                  }`}>
                    Listen
                  </Text>
                </View>
                <View className={`flex-row items-center px-3 py-2 rounded-lg ${
                  shadowingMode === 'shadow' ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Mic size={16} color={shadowingMode === 'shadow' ? "#16A34A" : "#6B7280"} />
                  <Text className={`ml-2 text-sm ${
                    shadowingMode === 'shadow' ? 'text-green-800' : 'text-gray-600'
                  }`}>
                    Shadow
                  </Text>
                </View>
                <View className={`flex-row items-center px-3 py-2 rounded-lg ${
                  shadowingMode === 'compare' ? 'bg-purple-100' : 'bg-gray-100'
                }`}>
                  <Target size={16} color={shadowingMode === 'compare' ? "#7C3AED" : "#6B7280"} />
                  <Text className={`ml-2 text-sm ${
                    shadowingMode === 'compare' ? 'text-purple-800' : 'text-gray-600'
                  }`}>
                    Compare
                  </Text>
                </View>
              </View>
              <Text className="text-gray-600 text-sm">{getModeDescription()}</Text>
            </View>

            {/* Task Content */}
            <View className="bg-gray-50 rounded-lg p-4 mb-6">
              <Text className="font-medium text-gray-900 mb-3">Text to Read:</Text>
              <Text className="text-gray-700 leading-relaxed text-base">
                {currentTask.task_content}
              </Text>
            </View>

            {/* Audio Player */}
            {currentTask.primary_media_url && (
              <View className="mb-6">
                <Text className="font-medium text-gray-900 mb-3">Audio:</Text>
                <View className="flex-row items-center justify-center p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <TouchableOpacity
                    onPress={handlePlayAudio}
                    disabled={isPlaying}
                    className="flex-row items-center bg-teal-500 rounded-lg px-4 py-2"
                  >
                    {isPlaying ? (
                      <Pause size={20} color="white" />
                    ) : (
                      <Play size={20} color="white" />
                    )}
                    <Text className="text-white font-medium ml-2">
                      {isPlaying ? 'Playing...' : 'Play Audio'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Shadowing Controls */}
            <View className="items-center">
              {shadowingMode === 'listen' && (
                <TouchableOpacity onPress={handleStartShadowing} className="bg-teal-500 rounded-lg px-6 py-3 flex-row items-center">
                  <Mic size={20} color="white" />
                  <Text className="text-white font-medium ml-2">Start Shadowing</Text>
                </TouchableOpacity>
              )}
              
              {shadowingMode === 'shadow' && (
                <View className="items-center">
                  <View className="w-16 h-16 bg-red-500 rounded-full items-center justify-center mb-4">
                    <Mic size={32} color="white" />
                  </View>
                  <Text className="text-red-600 font-medium">Recording... Speak now!</Text>
                </View>
              )}
              
              {shadowingMode === 'compare' && (
                <View className="items-center">
                  <Text className="text-green-600 font-medium mb-4">Recording Complete!</Text>
                  <TouchableOpacity onPress={() => setShadowingMode('listen')} className="bg-gray-500 rounded-lg px-4 py-2">
                    <Text className="text-white font-medium">Practice Again</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Navigation */}
      <View className="px-6 py-4 border-t border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={handlePreviousTask}
            disabled={currentTaskIndex === 0}
            className={`flex-row items-center px-4 py-2 rounded-lg border ${
              currentTaskIndex === 0 ? 'border-gray-300 bg-gray-100' : 'border-gray-300 bg-white'
            }`}
          >
            <Text className={`font-medium ${
              currentTaskIndex === 0 ? 'text-gray-400' : 'text-gray-700'
            }`}>
              Previous Task
            </Text>
          </TouchableOpacity>
          
          <View className="flex-row space-x-2">
            {tasks.map((_, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setCurrentTaskIndex(index)}
                className={`w-3 h-3 rounded-full ${
                  index === currentTaskIndex
                    ? 'bg-teal-500'
                    : index < currentTaskIndex
                    ? 'bg-teal-200'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </View>
          
          <TouchableOpacity
            onPress={handleNextTask}
            disabled={currentTaskIndex === tasks.length - 1}
            className={`flex-row items-center px-4 py-2 rounded-lg ${
              currentTaskIndex === tasks.length - 1 ? 'bg-gray-300' : 'bg-teal-500'
            }`}
          >
            <Text className={`font-medium ${
              currentTaskIndex === tasks.length - 1 ? 'text-gray-500' : 'text-white'
            }`}>
              Next Task
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ShadowingPage;
