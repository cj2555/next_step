import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Target, Play, Settings, Clock, ArrowLeft } from 'lucide-react-native';
import { apiService } from '../lib';

interface ZenPracticePageProps {
  onBack: () => void;
  onNavigateToSession: (tasks: any[], currentTaskIndex: number, totalTasks: number) => void;
}

const ZenPracticePage: React.FC<ZenPracticePageProps> = ({ onBack, onNavigateToSession }) => {
  const [taskCount, setTaskCount] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartPractice = async () => {
    setIsLoading(true);
    
    try {
      // Fetch random practice tasks from backend using apiService
      const response = await apiService.getRandomTasks(taskCount, 'all');

      // Navigate to practice session with tasks
      onNavigateToSession(response.data || response, 0, taskCount);
    } catch (error) {
      console.error('Error starting practice session:', error);
      // For demo purposes, create mock tasks
      const mockTasks = Array.from({ length: taskCount }, (_, index) => ({
        id: `task-${index + 1}`,
        task_type: {
          task_name: ['Read Aloud', 'Repeat Sentence', 'Describe Image', 'Answer Short Question', 'Summarize Written Text'][index % 5]
        },
        task_content: `This is practice task ${index + 1} content.`,
        primary_media_url: index % 3 === 0 ? 'https://example.com/audio.mp3' : undefined,
        answer_options: index % 2 === 0 ? { 'A': 'Option A', 'B': 'Option B', 'C': 'Option C' } : undefined,
        expected_answer: 'Sample answer'
      }));
      
      onNavigateToSession(mockTasks, 0, taskCount);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSliderChange = (value: number) => {
    setTaskCount(value);
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 pt-12">
        <TouchableOpacity onPress={onBack} className="flex-row items-center">
          <ArrowLeft size={24} color="#6B7280" />
          <Text className="text-gray-600 ml-2">Back</Text>
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900">Zen Practice</Text>
        <View className="w-8" />
      </View>

      <View className="px-6 py-4">
        {/* Title Section */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 bg-teal-100 rounded-full items-center justify-center mb-4">
            <Target size={32} color="#14B8A6" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2">Zen Practice</Text>
          <Text className="text-gray-600 text-center">
            Practice with randomly selected tasks to improve your PTE skills
          </Text>
        </View>

        {/* Settings Card */}
        <View className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
          <View className="flex-row items-center mb-4">
            <Settings size={20} color="#6B7280" />
            <Text className="text-gray-900 font-medium ml-2">Practice Settings</Text>
          </View>
          
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-sm font-medium text-gray-700">Number of Tasks</Text>
              <Text className="text-lg font-semibold text-teal-600">{taskCount}</Text>
            </View>
            
            {/* Custom Slider */}
            <View className="px-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-xs text-gray-500">1</Text>
                <Text className="text-xs text-gray-500">20</Text>
              </View>
              <View className="h-2 bg-gray-200 rounded-full">
                <View 
                  className="h-2 bg-teal-500 rounded-full"
                  style={{ width: `${((taskCount - 1) / 19) * 100}%` }}
                />
              </View>
              <View className="flex-row justify-between mt-2">
                {[1, 5, 10, 15, 20].map((value) => (
                  <TouchableOpacity
                    key={value}
                    onPress={() => setTaskCount(value)}
                    className={`w-8 h-8 rounded-full items-center justify-center ${
                      taskCount === value ? 'bg-teal-500' : 'bg-gray-200'
                    }`}
                  >
                    <Text className={`text-xs font-medium ${
                      taskCount === value ? 'text-white' : 'text-gray-600'
                    }`}>
                      {value}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View className="flex-row justify-between">
            <View className="flex-row items-center">
              <Clock size={16} color="#6B7280" />
              <Text className="text-gray-600 ml-2">Estimated time:</Text>
              <Text className="font-medium text-gray-900 ml-1">
                {Math.ceil(taskCount * 2.5)} minutes
              </Text>
            </View>
            <View className="flex-row items-center">
              <Target size={16} color="#6B7280" />
              <Text className="text-gray-600 ml-2">Task types:</Text>
              <Text className="font-medium text-gray-900 ml-1">Mixed</Text>
            </View>
          </View>
        </View>

        {/* Start Button */}
        <TouchableOpacity
          onPress={handleStartPractice}
          disabled={isLoading}
          className={`rounded-xl py-4 px-6 ${
            isLoading ? 'bg-gray-300' : 'bg-teal-500'
          }`}
        >
          <View className="flex-row items-center justify-center">
            {isLoading ? (
              <View className="flex-row items-center">
                <View className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                <Text className="text-white font-medium">Starting Practice...</Text>
              </View>
            ) : (
              <View className="flex-row items-center">
                <Play size={20} color="white" />
                <Text className="text-white font-medium ml-2">Start Zen Practice</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Info Card */}
        <View className="mt-6 p-4 bg-gray-50 rounded-xl">
          <Text className="font-medium text-gray-900 mb-2">How Zen Practice Works</Text>
          <View className="space-y-1">
            <Text className="text-sm text-gray-600">• Random tasks are selected from all PTE task types</Text>
            <Text className="text-sm text-gray-600">• Practice at your own pace with no time pressure</Text>
            <Text className="text-sm text-gray-600">• Get instant feedback on your performance</Text>
            <Text className="text-sm text-gray-600">• Track your progress and improvement over time</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default ZenPracticePage;
