import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, BookOpen, Clock, Target } from 'lucide-react-native';
import { apiService, TaskType, SkillCategory, utils } from '../lib';

interface TaskTypesScreenProps {
  skillCategoryId: number;
  onBack: () => void;
  onNavigateToPracticeTasks: (taskTypeId: number) => void;
}

const TaskTypesScreen: React.FC<TaskTypesScreenProps> = ({ 
  skillCategoryId, 
  onBack, 
  onNavigateToPracticeTasks 
}) => {
  const [taskTypes, setTaskTypes] = useState<TaskType[]>([]);
  const [skillCategory, setSkillCategory] = useState<SkillCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTaskTypes();
  }, [skillCategoryId]);

  const fetchTaskTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch task types for the skill category
      const taskTypesResponse = await apiService.getTaskTypes(skillCategoryId);
      setTaskTypes(taskTypesResponse.data);
      
      // Fetch skill categories to get the category name
      const skillCategoriesResponse = await apiService.getSkillCategories();
      const category = skillCategoriesResponse.data.find(
        cat => cat.id === skillCategoryId
      );
      setSkillCategory(category || null);
      
    } catch (err) {
      console.error('Error fetching task types:', err);
      setError('Failed to load task types');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskTypeClick = (taskType: TaskType) => {
    onNavigateToPracticeTasks(taskType.id);
  };

  const getTaskTypeIcon = (taskName: string) => {
    const name = taskName.toLowerCase();
    if (name.includes('speaking') || name.includes('oral')) return BookOpen;
    if (name.includes('writing') || name.includes('essay')) return BookOpen;
    if (name.includes('reading') || name.includes('comprehension')) return BookOpen;
    if (name.includes('listening') || name.includes('audio')) return BookOpen;
    return BookOpen;
  };

  if (loading) {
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
            onPress={fetchTaskTypes}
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
          <Text className="text-xl font-semibold text-gray-900 capitalize">
            {skillCategory?.category_name || 'Practice'}
          </Text>
          <Text className="text-gray-600 text-sm">
            {skillCategory?.category_description || 'Choose a task type to practice'}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          Task Types
        </Text>
        
        {taskTypes.length === 0 ? (
          <View className="bg-gray-50 rounded-xl p-6 items-center">
            <BookOpen size={48} color="#9CA3AF" />
            <Text className="text-gray-600 text-center mt-4">
              No task types available for this category
            </Text>
          </View>
        ) : (
          <View className="space-y-4">
            {taskTypes.map((taskType) => {
              const IconComponent = getTaskTypeIcon(taskType.task_name);
              return (
                <TouchableOpacity
                  key={taskType.id}
                  onPress={() => handleTaskTypeClick(taskType)}
                  className="bg-white border border-gray-200 rounded-xl p-4 mb-4"
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center flex-1">
                      <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center mr-4">
                        <IconComponent size={24} color="#14B8A6" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-lg font-semibold text-gray-900">
                          {taskType.task_name}
                        </Text>
                        <Text className="text-gray-600 text-sm mt-1">
                          {taskType.task_description || 'Practice this task type'}
                        </Text>
                        <View className="flex-row items-center mt-2">
                          <Clock size={16} color="#6B7280" />
                          <Text className="text-gray-500 text-sm ml-1">
                            Practice available
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View className="items-center">
                      <Target size={20} color="#14B8A6" />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default TaskTypesScreen;
