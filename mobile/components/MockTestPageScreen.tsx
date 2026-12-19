import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Clock, Play, Pause, SkipForward, AlertCircle, CheckCircle } from 'lucide-react-native';
import { apiService, MockTest, PracticeTask, utils } from '../lib';
import { TaskComponentFactory } from './tasks/TaskComponentFactory';

interface MockTestPageScreenProps {
  testId: number;
  onBack: () => void;
}

const MockTestPageScreen: React.FC<MockTestPageScreenProps> = ({ 
  testId, 
  onBack 
}) => {
  const [mockTest, setMockTest] = useState<MockTest | null>(null);
  const [practiceTasks, setPracticeTasks] = useState<PracticeTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTask, setCurrentTask] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const [answer, setAnswer] = useState("");
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);

  const currentTaskData = practiceTasks[currentTask];

  useEffect(() => {
    fetchMockTest();
  }, [testId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleNextTask();
            return 0;
          }
          return prev - 1;
        });
        
        setTotalTimeRemaining(prev => Math.max(0, prev - 1));
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, isPaused, timeRemaining]);

  const fetchMockTest = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getMockTest(testId);
      setMockTest(response.data);
      setPracticeTasks(response.data.practice_tasks || []);
      setTotalTimeRemaining((response.data.duration_minutes || 180) * 60);
      
    } catch (err) {
      console.error('Error fetching mock test:', err);
      setError('Failed to load mock test');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const startTest = () => {
    setTestStarted(true);
    setIsRunning(true);
    if (currentTaskData) {
      setTimeRemaining(120); // 2 minutes per task
    }
  };

  const handleNextTask = () => {
    if (answer.trim()) {
      setCompletedTasks(prev => [...prev, currentTask]);
    }
    
    if (currentTask < practiceTasks.length - 1) {
      setCurrentTask(prev => prev + 1);
      setAnswer("");
      setTimeRemaining(120); // Reset timer for next task
    } else {
      // Test completed
      setIsRunning(false);
      Alert.alert('Test Completed', 'You have completed the mock test!');
    }
  };

  const handlePreviousTask = () => {
    if (currentTask > 0) {
      setCurrentTask(prev => prev - 1);
      setAnswer("");
      setTimeRemaining(120);
    }
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const handleRecordingComplete = (audioUrl: string) => {
    setAnswer(audioUrl);
  };

  const handleAnswerSubmit = (submittedAnswer: string) => {
    setAnswer(submittedAnswer);
  };

  const getProgressPercentage = () => {
    return ((currentTask + 1) / practiceTasks.length) * 100;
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
            onPress={fetchMockTest}
            className="bg-red-100 rounded-lg px-4 py-2"
          >
            <Text className="text-red-600 font-medium">Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!testStarted) {
    return (
      <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
        {/* Header */}
        <View className="flex-row items-center px-6 py-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-xl font-semibold text-gray-900">
              {mockTest?.title || 'Mock Test'}
            </Text>
            <Text className="text-gray-600 text-sm">Ready to start</Text>
          </View>
        </View>

        <ScrollView className="flex-1 px-6">
          {/* Test Info */}
          <View className="bg-teal-50 rounded-xl p-6 mb-6">
            <Text className="text-teal-900 text-lg font-bold mb-4">Test Information</Text>
            
            <View className="space-y-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-teal-800 font-medium">Duration:</Text>
                <Text className="text-teal-900">
                  {mockTest?.duration_minutes ? `${mockTest.duration_minutes} minutes` : 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row items-center justify-between">
                <Text className="text-teal-800 font-medium">Total Questions:</Text>
                <Text className="text-teal-900">
                  {mockTest?.total_questions || practiceTasks.length}
                </Text>
              </View>
              
              <View className="flex-row items-center justify-between">
                <Text className="text-teal-800 font-medium">Test Type:</Text>
                <Text className="text-teal-900 capitalize">
                  {mockTest?.test_type || 'Mock Test'}
                </Text>
              </View>
            </View>
          </View>

          {/* Instructions */}
          <View className="bg-gray-50 rounded-xl p-6 mb-6">
            <Text className="text-gray-900 text-lg font-bold mb-4">Instructions</Text>
            <View className="space-y-2">
              <Text className="text-gray-700 text-sm">
                • Read each question carefully before answering
              </Text>
              <Text className="text-gray-700 text-sm">
                • You can navigate between questions using the Next/Previous buttons
              </Text>
              <Text className="text-gray-700 text-sm">
                • The timer will automatically advance to the next question when time runs out
              </Text>
              <Text className="text-gray-700 text-sm">
                • Make sure to submit your answer before moving to the next question
              </Text>
            </View>
          </View>

          {/* Start Button */}
          <TouchableOpacity
            onPress={startTest}
            className="bg-teal-600 rounded-xl py-4 items-center mb-6"
          >
            <View className="flex-row items-center">
              <Play size={24} color="white" className="mr-2" />
              <Text className="text-white text-lg font-semibold">Start Mock Test</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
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
            {mockTest?.title || 'Mock Test'}
          </Text>
          <Text className="text-gray-600 text-sm">
            Question {currentTask + 1} of {practiceTasks.length}
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View className="px-6 mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm text-gray-600">Progress</Text>
          <Text className="text-sm text-gray-600">{Math.round(getProgressPercentage())}%</Text>
        </View>
        <View className="w-full bg-gray-200 rounded-full h-2">
          <View 
            className="bg-teal-600 h-2 rounded-full"
            style={{ width: `${getProgressPercentage()}%` }}
          />
        </View>
      </View>

      {/* Timer */}
      <View className="px-6 mb-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Clock size={20} color="#6B7280" />
            <Text className="text-gray-700 ml-2">
              Task Time: {formatTime(timeRemaining)}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Clock size={20} color="#14B8A6" />
            <Text className="text-teal-600 ml-2">
              Total: {formatTime(totalTimeRemaining)}
            </Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View className="px-6 mb-4">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={handlePreviousTask}
            disabled={currentTask === 0}
            className={`px-4 py-2 rounded-lg ${
              currentTask === 0 ? 'bg-gray-200' : 'bg-gray-600'
            }`}
          >
            <Text className={`font-medium ${
              currentTask === 0 ? 'text-gray-500' : 'text-white'
            }`}>
              Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={togglePause}
            className="bg-orange-500 px-4 py-2 rounded-lg"
          >
            <View className="flex-row items-center">
              {isPaused ? (
                <Play size={16} color="white" />
              ) : (
                <Pause size={16} color="white" />
              )}
              <Text className="text-white font-medium ml-2">
                {isPaused ? 'Resume' : 'Pause'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNextTask}
            className="bg-teal-600 px-4 py-2 rounded-lg"
          >
            <View className="flex-row items-center">
              <Text className="text-white font-medium mr-2">Next</Text>
              <SkipForward size={16} color="white" />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Task Content */}
      <ScrollView className="flex-1 px-6">
        {currentTaskData && (
          <TaskComponentFactory
            taskType={currentTaskData.task_type?.task_name || currentTaskData.task_type || ''}
            taskContent={currentTaskData.task_content}
            primaryMediaUrl={currentTaskData.media_files?.[0]?.file_url}
            answerOptions={currentTaskData.answer_options}
            expectedAnswer={currentTaskData.expected_answer}
            onRecordingComplete={handleRecordingComplete}
            onAnswerSubmit={handleAnswerSubmit}
            hideInstructions={true}
          />
        )}
      </ScrollView>
    </View>
  );
};

export default MockTestPageScreen;
