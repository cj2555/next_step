import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { Target, TrendingUp, CheckCircle2, Settings } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { apiService } from '../lib/apiService';

export interface TargetTrackerData {
  id: number;
  exam_date: string;
  overall_target: number;
  speaking_target: number;
  writing_target: number;
  reading_target: number;
  listening_target: number;
  overall_current: number;
  speaking_current: number;
  writing_current: number;
  reading_current: number;
  listening_current: number;
  is_active: boolean;
}

interface TargetTrackerProps {
  showSetTargetButton?: boolean;
  onSetTarget?: () => void;
  refreshTrigger?: number; // When this changes, component will refresh
}

export const TargetTracker: React.FC<TargetTrackerProps> = ({ 
  showSetTargetButton = true, 
  onSetTarget,
  refreshTrigger
}) => {
  const [targetTracker, setTargetTracker] = useState<TargetTrackerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTargetTracker();
  }, [refreshTrigger]);

  const fetchTargetTracker = async () => {
    try {
      setLoading(true);
      const response = await apiService.getTargetTracker();
      if (response.success && response.data) {
        setTargetTracker(response.data);
      }
    } catch (error) {
      console.error('Error fetching target tracker:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetTarget = () => {
    if (onSetTarget) {
      onSetTarget();
    }
  };

  const calculateDaysLeft = (examDate: string) => {
    const today = new Date();
    const exam = new Date(examDate);
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getScores = () => {
    const data = targetTracker || {
      id: 0,
      exam_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      overall_target: 90,
      speaking_target: 25,
      writing_target: 25,
      reading_target: 25,
      listening_target: 25,
      overall_current: 0,
      speaking_current: 0,
      writing_current: 0,
      reading_current: 0,
      listening_current: 0,
      is_active: false,
    };
    
    return [
      { 
        label: "Overall", 
        score: data.overall_current, 
        target: data.overall_target, 
        remaining: data.overall_target - data.overall_current,
        completed: data.overall_current >= data.overall_target 
      },
      { 
        label: "Speaking", 
        score: data.speaking_current, 
        target: data.speaking_target, 
        remaining: data.speaking_target - data.speaking_current,
        completed: data.speaking_current >= data.speaking_target 
      },
      { 
        label: "Writing", 
        score: data.writing_current, 
        target: data.writing_target, 
        remaining: data.writing_target - data.writing_current,
        completed: data.writing_current >= data.writing_target 
      },
      { 
        label: "Reading", 
        score: data.reading_current, 
        target: data.reading_target, 
        remaining: data.reading_target - data.reading_current,
        completed: data.reading_current >= data.reading_target 
      },
      { 
        label: "Listening", 
        score: data.listening_current, 
        target: data.listening_target, 
        remaining: data.listening_target - data.listening_current,
        completed: data.listening_current >= data.listening_target 
      },
    ];
  };

  if (loading) {
    return (
      <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <View className="animate-pulse space-y-4">
          <View className="h-4 bg-gray-200 rounded w-1/3"></View>
          <View className="h-20 bg-gray-200 rounded"></View>
          <View className="flex-row gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={i} className="h-16 bg-gray-200 rounded flex-1"></View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  const scores = getScores();
  const totalRemaining = scores.reduce((sum, item) => sum + item.remaining, 0);
  const completedCount = scores.filter(item => item.completed).length;
  const daysLeft = calculateDaysLeft(targetTracker?.exam_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

  return (
    <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
      {/* Header Section */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center space-x-2">
          <Target size={16} color="#14B8A6" />
          <Text className="text-base font-semibold text-gray-800">Target Tracker</Text>
        </View>
        <View className="flex-row items-center space-x-2">
          <View className="items-end">
            <Text className="text-xs text-gray-500">Exam Date: {targetTracker?.exam_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}</Text>
            <View className="bg-[#04656D] px-2 py-1 rounded-full mt-1">
              <Text className="text-white text-xs font-medium">
                {daysLeft} Days Left
              </Text>
            </View>
          </View>
          {showSetTargetButton && (
            <TouchableOpacity 
              onPress={handleSetTarget}
              className="border border-[#04656D] px-3 py-1 rounded-lg"
            >
              <View className="flex-row items-center">
                <Settings size={12} color="#04656D" />
                <Text className="text-[#04656D] text-xs font-medium ml-1">Edit</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Progress Overview */}
      <View className="bg-gray-50 rounded-lg p-3 mb-4 border border-gray-100">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-xs text-gray-600">Progress: {completedCount}/{scores.length} completed</Text>
          <Text className="text-xs text-gray-600">{totalRemaining} points remaining</Text>
        </View>
        <View className="w-full bg-gray-200 rounded-full h-2">
          <LinearGradient
            colors={['#04656D', '#034a52']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ 
              height: 8, 
              borderRadius: 4,
              width: `${(completedCount / scores.length) * 100}%` 
            }}
          />
        </View>
      </View>
      
      {/* Score Cards Grid */}
      <View className="flex-row gap-2">
        {scores.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            className="bg-gray-50 rounded-lg p-2 flex-1 border border-gray-100"
          >
            <View className="items-center space-y-1">
              <Text className="text-lg font-bold text-gray-800">
                {item.score}
              </Text>
              <Text className="text-xs text-gray-600 font-medium">
                {item.label}
              </Text>
              {/* Tracking Elements */}
              <View className="flex-row items-center justify-center space-x-1">
                {item.completed ? (
                  <CheckCircle2 size={12} color="#10B981" />
                ) : (
                  <TrendingUp size={12} color="#04656D" />
                )}
                <Text className="text-xs text-gray-600">
                  {item.completed ? 'Complete' : `${item.remaining} to go`}
                </Text>
              </View>
              {/* Target Indicator */}
              <Text className="text-xs text-gray-500">
                Target: {item.target}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

