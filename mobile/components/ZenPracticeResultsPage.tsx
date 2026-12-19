import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { CheckCircle, Clock, Target, RotateCcw, Home, Trophy } from 'lucide-react-native';

interface PracticeTask {
  id: string;
  task_type: {
    task_name: string;
  };
  task_content: string;
  primary_media_url?: string;
  answer_options?: Record<string, string>;
  expected_answer?: string;
}

interface ZenPracticeResultsPageProps {
  tasks: PracticeTask[];
  userAnswers: Record<number, string>;
  timeSpent: number;
  totalTasks: number;
  onStartNewSession: () => void;
  onGoHome: () => void;
  onReviewTasks: () => void;
}

const ZenPracticeResultsPage: React.FC<ZenPracticeResultsPageProps> = ({ 
  tasks, 
  userAnswers, 
  timeSpent, 
  totalTasks,
  onStartNewSession,
  onGoHome,
  onReviewTasks
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const completedTasks = Object.keys(userAnswers).length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const averageTimePerTask = completedTasks > 0 ? timeSpent / completedTasks : 0;

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="items-center px-6 py-8">
        <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
          <Trophy size={32} color="#10B981" />
        </View>
        <Text className="text-2xl font-bold text-gray-900 mb-2">Session Complete!</Text>
        <Text className="text-gray-600 text-center">
          Great job completing your Zen Practice session
        </Text>
      </View>

      {/* Stats Cards */}
      <View className="px-6 mb-8">
        <View className="flex-row justify-between space-x-4">
          <View className="flex-1 bg-white border border-gray-200 rounded-xl p-4 items-center">
            <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center mb-3">
              <Target size={24} color="#14B8A6" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-1">
              {completedTasks}/{totalTasks}
            </Text>
            <Text className="text-sm text-gray-600 text-center">Tasks Completed</Text>
          </View>

          <View className="flex-1 bg-white border border-gray-200 rounded-xl p-4 items-center">
            <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mb-3">
              <Clock size={24} color="#3B82F6" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-1">
              {formatTime(timeSpent)}
            </Text>
            <Text className="text-sm text-gray-600 text-center">Total Time</Text>
          </View>

          <View className="flex-1 bg-white border border-gray-200 rounded-xl p-4 items-center">
            <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mb-3">
              <CheckCircle size={24} color="#10B981" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-1">
              {Math.round(completionRate)}%
            </Text>
            <Text className="text-sm text-gray-600 text-center">Completion Rate</Text>
          </View>
        </View>
      </View>

      {/* Progress Overview */}
      <View className="px-6 mb-8">
        <View className="bg-white border border-gray-200 rounded-xl p-6">
          <Text className="font-medium text-gray-900 mb-4">Session Overview</Text>
          
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm text-gray-600">Overall Progress</Text>
              <Text className="text-sm text-gray-600">{Math.round(completionRate)}%</Text>
            </View>
            <View className="h-3 bg-gray-200 rounded-full">
              <View 
                className="h-3 bg-teal-500 rounded-full"
                style={{ width: `${completionRate}%` }}
              />
            </View>
          </View>
          
          <View className="flex-row justify-between">
            <View className="flex-1">
              <Text className="text-sm text-gray-600">Average time per task:</Text>
              <Text className="font-medium text-gray-900">
                {Math.round(averageTimePerTask)}s
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-sm text-gray-600">Task types practiced:</Text>
              <Text className="font-medium text-gray-900">
                {new Set(tasks.map(task => task.task_type?.task_name)).size}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Task Breakdown */}
      <View className="px-6 mb-8">
        <View className="bg-white border border-gray-200 rounded-xl p-6">
          <Text className="font-medium text-gray-900 mb-4">Task Breakdown</Text>
          
          <View className="space-y-3">
            {tasks.map((task, index) => (
              <View
                key={task.id}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <View className="flex-row items-center space-x-3">
                  <View className={`w-8 h-8 rounded-full items-center justify-center ${
                    userAnswers[index] 
                      ? 'bg-green-100' 
                      : 'bg-gray-100'
                  }`}>
                    <Text className={`text-sm font-medium ${
                      userAnswers[index] 
                        ? 'text-green-700' 
                        : 'text-gray-500'
                    }`}>
                      {index + 1}
                    </Text>
                  </View>
                  <View>
                    <Text className="font-medium text-gray-900">
                      {task.task_type?.task_name}
                    </Text>
                    <Text className="text-sm text-gray-600">
                      {userAnswers[index] ? 'Completed' : 'Skipped'}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center space-x-2">
                  {userAnswers[index] && (
                    <CheckCircle size={16} color="#10B981" />
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="px-6 pb-8">
        <View className="space-y-3">
          <TouchableOpacity
            onPress={onStartNewSession}
            className="bg-teal-500 rounded-xl py-4 px-6 flex-row items-center justify-center"
          >
            <RotateCcw size={20} color="white" />
            <Text className="text-white font-medium ml-2">Start New Session</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={onReviewTasks}
            className="border border-gray-300 rounded-xl py-4 px-6 flex-row items-center justify-center"
          >
            <Target size={20} color="#6B7280" />
            <Text className="text-gray-700 font-medium ml-2">Review Tasks</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={onGoHome}
            className="border border-gray-300 rounded-xl py-4 px-6 flex-row items-center justify-center"
          >
            <Home size={20} color="#6B7280" />
            <Text className="text-gray-700 font-medium ml-2">Go to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default ZenPracticeResultsPage;
