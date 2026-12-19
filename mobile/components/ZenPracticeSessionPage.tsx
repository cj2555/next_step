import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { TaskComponentFactory } from './tasks/TaskComponentFactory';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Target } from 'lucide-react-native';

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

interface ZenPracticeSessionPageProps {
  tasks: PracticeTask[];
  currentTaskIndex: number;
  totalTasks: number;
  onBack: () => void;
  onNavigateToResults: (tasks: PracticeTask[], userAnswers: Record<number, string>, timeSpent: number, totalTasks: number) => void;
}

const ZenPracticeSessionPage: React.FC<ZenPracticeSessionPageProps> = ({ 
  tasks, 
  currentTaskIndex, 
  totalTasks, 
  onBack, 
  onNavigateToResults 
}) => {
  const [currentIndex, setCurrentIndex] = useState(currentTaskIndex);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showAnswers, setShowAnswers] = useState(false);
  const [sessionStartTime] = useState(Date.now());
  const [timeSpent, setTimeSpent] = useState(0);

  const currentTask = tasks[currentIndex];
  const progress = ((currentIndex + 1) / totalTasks) * 100;
  const isLastTask = currentIndex === totalTasks - 1;
  const isFirstTask = currentIndex === 0;

  // Update time spent every second
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - sessionStartTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSubmit = (answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentIndex]: answer
    }));
  };

  const handleNext = () => {
    if (isLastTask) {
      // Session completed
      onNavigateToResults(tasks, userAnswers, timeSpent, totalTasks);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstTask) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleShowAnswers = () => {
    setShowAnswers(true);
  };

  if (!currentTask) {
    return (
      <View className="flex-1 bg-white px-6 py-8">
        <View className="items-center">
          <Text className="text-xl font-bold text-gray-900 mb-4">No Tasks Available</Text>
          <Text className="text-gray-600 mb-6 text-center">
            It seems there are no practice tasks available. Please try again.
          </Text>
          <TouchableOpacity onPress={onBack} className="bg-teal-500 rounded-lg px-6 py-3">
            <Text className="text-white font-medium">Back to Zen Practice</Text>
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
            <Text className="text-gray-600 ml-2">Back to Zen Practice</Text>
          </TouchableOpacity>
          
          <View className="flex-row items-center space-x-4">
            <View className="flex-row items-center">
              <Clock size={16} color="#6B7280" />
              <Text className="text-gray-600 ml-1 text-sm">{formatTime(timeSpent)}</Text>
            </View>
            <View className="flex-row items-center">
              <Target size={16} color="#6B7280" />
              <Text className="text-gray-600 ml-1 text-sm">Task {currentIndex + 1} of {totalTasks}</Text>
            </View>
          </View>
        </View>

        {/* Progress Bar */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-600">Progress</Text>
            <Text className="text-sm text-gray-600">{Math.round(progress)}%</Text>
          </View>
          <View className="h-2 bg-gray-200 rounded-full">
            <View 
              className="h-2 bg-teal-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </View>
        </View>
      </View>

      {/* Task Content */}
      <ScrollView className="flex-1 px-6">
        <View className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <TaskComponentFactory
            taskType={currentTask.task_type?.task_name || ''}
            taskContent={currentTask.task_content || ''}
            primaryMediaUrl={currentTask.primary_media_url || undefined}
            answerOptions={currentTask.answer_options || undefined}
            expectedAnswer={currentTask.expected_answer || undefined}
            userAnswer={userAnswers[currentIndex]}
            showAnswer={showAnswers}
            onAnswerSubmit={handleAnswerSubmit}
            hideInstructions={false}
          />
        </View>
      </ScrollView>

      {/* Navigation */}
      <View className="px-6 py-4 border-t border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={handlePrevious}
            disabled={isFirstTask}
            className={`flex-row items-center px-4 py-2 rounded-lg border ${
              isFirstTask ? 'border-gray-300 bg-gray-100' : 'border-gray-300 bg-white'
            }`}
          >
            <ArrowLeft size={16} color={isFirstTask ? "#9CA3AF" : "#6B7280"} />
            <Text className={`ml-2 font-medium ${
              isFirstTask ? 'text-gray-400' : 'text-gray-700'
            }`}>
              Previous
            </Text>
          </TouchableOpacity>

          <View className="flex-row items-center space-x-2">
            {!showAnswers && (
              <TouchableOpacity
                onPress={handleShowAnswers}
                className="flex-row items-center px-4 py-2 border border-gray-300 rounded-lg bg-white"
              >
                <CheckCircle size={16} color="#6B7280" />
                <Text className="ml-2 font-medium text-gray-700">Show Answer</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={handleNext}
              className="flex-row items-center px-4 py-2 bg-teal-500 rounded-lg"
            >
              <Text className="text-white font-medium mr-2">
                {isLastTask ? 'Complete Session' : 'Next'}
              </Text>
              {!isLastTask && <ArrowRight size={16} color="white" />}
              {isLastTask && <CheckCircle size={16} color="white" />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Task Navigation Dots */}
        <View className="flex-row justify-center mt-4">
          <View className="flex-row space-x-2">
            {tasks.map((_, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full ${
                  index === currentIndex
                    ? 'bg-teal-500'
                    : index < currentIndex
                    ? 'bg-teal-200'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

export default ZenPracticeSessionPage;
