import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Clock } from 'lucide-react-native';
import { apiService, PracticeTask, utils } from '../lib';
import { TaskComponentFactory } from './tasks';

// Time mapping for different task types (in seconds)
const TASK_TIME_MAPPING: Record<string, { prepareTime: number; taskTime: number }> = {
  'read-aloud': { prepareTime: 30, taskTime: 40 },
  'repeat-sentence': { prepareTime: 0, taskTime: 15 },
  'describe-image': { prepareTime: 25, taskTime: 40 },
  'retell-lecture': { prepareTime: 10, taskTime: 40 },
  'answer-short-question': { prepareTime: 0, taskTime: 10 },
  'summarize-written-text': { prepareTime: 0, taskTime: 600 },
  'write-essay': { prepareTime: 0, taskTime: 1200 },
  'summarize-spoken-text': { prepareTime: 0, taskTime: 600 },
  'multiple-choice-single': { prepareTime: 0, taskTime: 120 },
  'multiple-choice-multiple': { prepareTime: 0, taskTime: 120 },
  'fill-in-blanks': { prepareTime: 0, taskTime: 120 },
  'reorder-paragraphs': { prepareTime: 0, taskTime: 120 },
  'highlight-correct-summary': { prepareTime: 0, taskTime: 90 },
  'select-missing-word': { prepareTime: 0, taskTime: 20 },
  'highlight-incorrect-words': { prepareTime: 0, taskTime: 60 },
  'write-from-dictation': { prepareTime: 0, taskTime: 60 }
};

interface TaskPracticeScreenProps {
  taskTypeId: number;
  taskId: number;
  onBack: () => void;
  onNavigateToTask: (taskId: number) => void;
}

const TaskPracticeScreen: React.FC<TaskPracticeScreenProps> = ({ 
  taskTypeId, 
  taskId, 
  onBack, 
  onNavigateToTask 
}) => {
  const [currentTask, setCurrentTask] = useState<PracticeTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [aiScore, setAiScore] = useState<number | null>(null);
  
  // Timer states
  const [currentPhase, setCurrentPhase] = useState<'prepare' | 'task' | 'completed'>('prepare');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [prepareTime, setPrepareTime] = useState(0);
  const [taskTime, setTaskTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchTask();
  }, [taskTypeId, taskId]);

  const fetchTask = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getPracticeTask(taskTypeId, taskId);
      setCurrentTask(response.data);
      
      // Set user answer if already submitted
      if (response.data.student_response?.student_answer) {
        setUserAnswer(response.data.student_response.student_answer);
        setSubmitted(true);
      }
      
      // Initialize timer based on task type
      const taskType = response.data.task_type?.toLowerCase().replace(/\s+/g, '-') || '';
      const timeConfig = TASK_TIME_MAPPING[taskType] || { prepareTime: 0, taskTime: 300 };
      setPrepareTime(timeConfig.prepareTime);
      setTaskTime(timeConfig.taskTime);
      
      // Start with prepare phase if prepareTime > 0, otherwise start with task phase
      if (timeConfig.prepareTime > 0) {
        setCurrentPhase('prepare');
        setTimeRemaining(timeConfig.prepareTime);
      } else {
        setCurrentPhase('task');
        setTimeRemaining(timeConfig.taskTime);
      }
      
      // Auto-start timer
      setIsTimerRunning(true);
      
    } catch (err) {
      console.error('Error fetching task:', err);
      setError('Failed to load task');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  // Timer effect
  useEffect(() => {
    if (isTimerRunning && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Timer finished - transition to next phase
            if (currentPhase === 'prepare') {
              setCurrentPhase('task');
              setTimeRemaining(taskTime);
              return taskTime;
            } else {
              setCurrentPhase('completed');
              setIsTimerRunning(false);
              return 0;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerRunning, timeRemaining, currentPhase, taskTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmitAnswer = async (answer?: string) => {
    const answerToSubmit = answer || userAnswer;
    
    if (!answerToSubmit.trim()) {
      Alert.alert('Error', 'Please enter your answer');
      return;
    }

    try {
      setSubmitting(true);
      
      const response = await apiService.submitTaskAnswer(taskId, answerToSubmit);
      
      if (response.success) {
        setSubmitted(true);
        setUserAnswer(answerToSubmit);
        utils.showSuccess('Answer submitted successfully!');
        
        // Get AI score if available
        if (currentTask?.supports_ai_scoring) {
          try {
            const scoreResponse = await apiService.getAIScore(taskId);
            setAiScore(scoreResponse.score);
          } catch (scoreError) {
            console.error('Error fetching AI score:', scoreError);
          }
        }
      }
      
    } catch (err) {
      console.error('Error submitting answer:', err);
      utils.handleApiError(err);
    } finally {
      setSubmitting(false);
    }
  };


  if (loading) {
    return (
      <View className="flex-1 bg-white">
        <View className="flex-row items-center px-6 py-4 pt-12">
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

  if (error || !currentTask) {
    return (
      <View className="flex-1 bg-white">
        <View className="flex-row items-center px-6 py-4 pt-12">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Error</Text>
        </View>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-600 text-center mb-4">
            {error || 'Task not found'}
          </Text>
          <TouchableOpacity 
            onPress={fetchTask}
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
            {currentTask.task_type}
          </Text>
          <Text className="text-gray-600 text-sm">Practice Task</Text>
        </View>
      </View>

      {/* Timer Display */}
      <View className="px-6 mb-4">
        <View className="bg-white rounded-xl border border-gray-200 p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Clock size={20} color="#6B7280" />
              <Text className="text-lg font-semibold text-gray-900 ml-2">
                {currentPhase === 'prepare' ? 'Prepare Time' : 
                 currentPhase === 'task' ? 'Task Time' : 'Completed'}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-2xl font-mono font-bold text-teal-600">
                {formatTime(timeRemaining)}
              </Text>
              {currentPhase === 'prepare' && (
                <Text className="text-sm text-gray-500 ml-2">
                  / {formatTime(prepareTime)}
                </Text>
              )}
              {currentPhase === 'task' && (
                <Text className="text-sm text-gray-500 ml-2">
                  / {formatTime(taskTime)}
                </Text>
              )}
            </View>
          </View>
          <View className="mt-2">
            <View className={`rounded-full px-3 py-1 self-start ${
              currentPhase === 'prepare' ? 'bg-yellow-100' : 
              currentPhase === 'task' ? 'bg-teal-100' : 'bg-gray-100'
            }`}>
              <Text className={`text-sm font-medium ${
                currentPhase === 'prepare' ? 'text-yellow-800' : 
                currentPhase === 'task' ? 'text-teal-800' : 'text-gray-800'
              }`}>
                {currentPhase === 'prepare' ? 'Preparation Phase' : 
                 currentPhase === 'task' ? 'Task Phase' : 'Time Up'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Task Component Factory */}
        <TaskComponentFactory
          taskType={currentTask.task_type}
          taskContent={currentTask.task_content}
          primaryMediaUrl={currentTask.media_files?.[0]?.file_url || undefined}
          answerOptions={currentTask.answer_options || undefined}
          expectedAnswer={currentTask.expected_answer || undefined}
          userAnswer={currentTask.student_response?.student_answer || undefined}
          showAnswer={submitted}
          onRecordingComplete={(audioUrl) => {
            console.log('Recording completed:', audioUrl);
            setUserAnswer(audioUrl);
          }}
          onAnswerSubmit={(answer) => {
            handleSubmitAnswer(answer);
          }}
          hideInstructions={false}
        />

        {/* Submitted Status */}
        {submitted && (
          <View className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
            <View className="flex-row items-center">
              <Text className="text-green-800 font-medium">
                ✓ Answer Submitted Successfully!
              </Text>
            </View>
            {aiScore !== null && (
              <Text className="text-green-700 text-sm mt-2">
                AI Score: {aiScore}/100
              </Text>
            )}
          </View>
        )}

      </ScrollView>
    </View>
  );
};

export default TaskPracticeScreen;
