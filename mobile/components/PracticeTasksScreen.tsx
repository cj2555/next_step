import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Play, Clock, Target, CheckCircle, Circle } from 'lucide-react-native';
import { apiService, PracticeTask, TaskType, utils } from '../lib';

interface PracticeTasksScreenProps {
  taskTypeId: number;
  onBack: () => void;
  onNavigateToTaskPractice: (taskId: number) => void;
}

const PracticeTasksScreen: React.FC<PracticeTasksScreenProps> = ({ 
  taskTypeId, 
  onBack, 
  onNavigateToTaskPractice 
}) => {
  const [practiceTasks, setPracticeTasks] = useState<PracticeTask[]>([]);
  const [taskType, setTaskType] = useState<TaskType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(false);

  useEffect(() => {
    fetchPracticeTasks();
  }, [taskTypeId, currentPage]);

  const fetchPracticeTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch task type details first
      const taskTypesResponse = await apiService.getTaskTypes();
      const foundTaskType = taskTypesResponse.data.find(
        type => type.id === taskTypeId
      );
      setTaskType(foundTaskType || null);

      // Fetch practice tasks
      const response = await apiService.getPracticeTasks(taskTypeId, currentPage);
      setPracticeTasks(response.data);
      setHasMorePages(response.pagination.has_more_pages);
      
    } catch (err) {
      console.error('Error fetching practice tasks:', err);
      setError('Failed to load practice tasks');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskClick = (task: PracticeTask) => {
    onNavigateToTaskPractice(task.id);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={20} color="#10B981" />;
      case 'in_progress':
        return <Clock size={20} color="#F59E0B" />;
      default:
        return <Circle size={20} color="#6B7280" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'in_progress':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const loadMoreTasks = () => {
    if (hasMorePages && !loading) {
      setCurrentPage(prev => prev + 1);
    }
  };

  if (loading && practiceTasks.length === 0) {
    return (
      <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
        <View className="flex-row items-center px-6 py-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Loading...</Text>
        </View>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#14B8A6" />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
        <View className="flex-row items-center px-6 py-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Error</Text>
        </View>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-600 text-center mb-4">{error}</Text>
          <TouchableOpacity 
            onPress={fetchPracticeTasks}
            className="bg-red-100 rounded-lg px-4 py-2"
          >
            <Text className="text-red-600 font-medium">Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
      {/* Header */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={onBack} className="mr-4">
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-semibold text-gray-900">
            {taskType?.task_name || 'Practice Tasks'}
          </Text>
          <Text className="text-gray-600 text-sm">
            {taskType?.task_description || 'Choose a task to practice'}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          Practice Tasks ({practiceTasks.length})
        </Text>
        
        {practiceTasks.length === 0 ? (
          <View className="bg-gray-50 rounded-xl p-6 items-center">
            <Target size={48} color="#9CA3AF" />
            <Text className="text-gray-600 text-center mt-4">
              No practice tasks available
            </Text>
          </View>
        ) : (
          <View className="space-y-4">
            {practiceTasks.map((task) => (
              <TouchableOpacity
                key={task.id}
                onPress={() => handleTaskClick(task)}
                className="bg-white border border-gray-200 rounded-xl p-4 mb-4"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center mr-4">
                      <Play size={24} color="#14B8A6" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-gray-900">
                        Task {task.id}
                      </Text>
                      <Text className="text-gray-600 text-sm mt-1" numberOfLines={2}>
                        {task.task_content}
                      </Text>
                      <View className="flex-row items-center mt-2">
                        {getStatusIcon(task.student_response?.status || 'not_started')}
                        <Text className={`text-sm ml-2 ${getStatusColor(task.student_response?.status || 'not_started')}`}>
                          {getStatusText(task.student_response?.status || 'not_started')}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View className="items-center">
                    <Target size={20} color="#14B8A6" />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            
            {/* Load More Button */}
            {hasMorePages && (
              <TouchableOpacity
                onPress={loadMoreTasks}
                disabled={loading}
                className="bg-teal-100 rounded-xl p-4 items-center mb-4"
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#14B8A6" />
                ) : (
                  <Text className="text-teal-600 font-medium">Load More Tasks</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default PracticeTasksScreen;
