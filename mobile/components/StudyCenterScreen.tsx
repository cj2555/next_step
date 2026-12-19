import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Brain, BarChart3, Target, TrendingUp, FileText, Clock, Award } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SetTargetDialog } from './SetTargetDialog';
import { apiService } from '../lib/apiService';

interface StudyCenterScreenProps {
  onBack: () => void;
}

const StudyCenterScreen: React.FC<StudyCenterScreenProps> = ({ onBack }) => {
  const [loading, setLoading] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null);
  const [showSetTargetDialog, setShowSetTargetDialog] = useState(false);
  const [targetTracker, setTargetTracker] = useState<any>(null);

  useEffect(() => {
    fetchTargetTracker();
  }, []);

  const fetchTargetTracker = async () => {
    try {
      const response = await apiService.getTargetTracker();
      if (response.success && response.data) {
        setTargetTracker(response.data);
      }
    } catch (error) {
      console.error('Error fetching target tracker:', error);
    }
  };

  const analysisTypes = [
    {
      id: 'overall',
      title: 'Overall Performance',
      description: 'Complete analysis of your PTE performance',
      icon: BarChart3,
      color: 'bg-blue-100',
      iconColor: '#3B82F6'
    },
    {
      id: 'speaking',
      title: 'Speaking Analysis',
      description: 'Pronunciation, fluency, and content analysis',
      icon: Brain,
      color: 'bg-green-100',
      iconColor: '#10B981'
    },
    {
      id: 'writing',
      title: 'Writing Analysis',
      description: 'Grammar, vocabulary, and structure analysis',
      icon: FileText,
      color: 'bg-purple-100',
      iconColor: '#8B5CF6'
    },
    {
      id: 'reading',
      title: 'Reading Analysis',
      description: 'Comprehension and speed analysis',
      icon: Target,
      color: 'bg-orange-100',
      iconColor: '#F59E0B'
    },
    {
      id: 'listening',
      title: 'Listening Analysis',
      description: 'Audio comprehension and note-taking analysis',
      icon: Clock,
      color: 'bg-pink-100',
      iconColor: '#EC4899'
    }
  ];

  const recentScores = [
    { test: 'Mock Test 1', date: '2024-01-15', overall: 78, speaking: 82, writing: 75, reading: 80, listening: 76 },
    { test: 'Practice Test 2', date: '2024-01-12', overall: 75, speaking: 78, writing: 72, reading: 77, listening: 73 },
    { test: 'Mock Test 3', date: '2024-01-10', overall: 81, speaking: 85, writing: 78, reading: 82, listening: 79 }
  ];

  const handleAnalysisSelect = (analysisId: string) => {
    setSelectedAnalysis(analysisId);
    // Here you would typically navigate to a detailed analysis screen
    Alert.alert('Analysis Selected', `You selected ${analysisId} analysis. This would show detailed AI insights.`);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 pt-12">
        <TouchableOpacity onPress={onBack} className="flex-row items-center">
          <ArrowLeft size={24} color="#374151" />
          <Text className="text-gray-600 text-lg ml-2">Back</Text>
        </TouchableOpacity>
        <Text className="text-black text-xl font-bold">AI Analysis Center</Text>
        <View className="w-8" />
      </View>

      {/* Welcome Section */}
      <View className="mx-6 mb-6">
        <LinearGradient
          colors={['#14B8A6', '#0D9488', '#14B8A6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 16 }}
          className="p-6"
        >
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center flex-1">
              <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-4">
                <Brain size={24} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-xl font-bold">AI-Powered Analysis</Text>
                <Text className="text-white/80 text-sm">Get detailed insights into your performance</Text>
              </View>
            </View>
            <TouchableOpacity 
              className="bg-white/20 rounded-full px-4 py-2"
              onPress={() => setShowSetTargetDialog(true)}
            >
              <Text className="text-white text-sm font-medium">Set Exam Target</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-white/90 text-sm mb-4">
            Our AI analyzes your practice sessions and provides personalized recommendations to improve your PTE scores.
          </Text>
          
          {/* Score Display */}
          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">
                {targetTracker?.overall_current || 0}
              </Text>
              <Text className="text-white/80 text-sm">Overall</Text>
            </View>
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">
                {targetTracker?.speaking_current || 0}
              </Text>
              <Text className="text-white/80 text-sm">Speaking</Text>
            </View>
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">
                {targetTracker?.writing_current || 0}
              </Text>
              <Text className="text-white/80 text-sm">Writing</Text>
            </View>
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">
                {targetTracker?.reading_current || 0}
              </Text>
              <Text className="text-white/80 text-sm">Reading</Text>
            </View>
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">
                {targetTracker?.listening_current || 0}
              </Text>
              <Text className="text-white/80 text-sm">Listening</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Analysis Types */}
      <View className="mx-6 mb-6">
        <Text className="text-black text-xl font-bold mb-4">Choose Analysis Type</Text>
        <View className="space-y-3">
          {analysisTypes.map((analysis) => {
            const IconComponent = analysis.icon;
            return (
              <TouchableOpacity
                key={analysis.id}
                onPress={() => handleAnalysisSelect(analysis.id)}
                className={`${analysis.color} rounded-2xl p-4 border border-gray-200`}
              >
                <View className="flex-row items-center">
                  <View className="w-12 h-12 bg-white rounded-full items-center justify-center mr-4">
                    <IconComponent size={24} color={analysis.iconColor} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-black text-lg font-bold mb-1">{analysis.title}</Text>
                    <Text className="text-gray-600 text-sm">{analysis.description}</Text>
                  </View>
                  <View className="w-8 h-8 bg-white rounded-full items-center justify-center">
                    <Text className="text-gray-400 text-lg">›</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Recent Scores */}
      <View className="mx-6 mb-6">
        <Text className="text-black text-xl font-bold mb-4">Recent Performance</Text>
        <View className="space-y-3">
          {recentScores.map((score, index) => (
            <View key={index} className="bg-white border border-gray-200 rounded-2xl p-4">
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-black text-lg font-bold">{score.test}</Text>
                <Text className="text-gray-500 text-sm">{score.date}</Text>
              </View>
              
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-gray-600">Overall</Text>
                <Text className={`font-bold ${getScoreColor(score.overall)}`}>{score.overall}</Text>
              </View>
              
              <View className="flex-row justify-between">
                <View className="flex-row space-x-4">
                  <View className="items-center">
                    <Text className="text-gray-500 text-xs">Speaking</Text>
                    <Text className={`font-bold ${getScoreColor(score.speaking)}`}>{score.speaking}</Text>
                  </View>
                  <View className="items-center">
                    <Text className="text-gray-500 text-xs">Writing</Text>
                    <Text className={`font-bold ${getScoreColor(score.writing)}`}>{score.writing}</Text>
                  </View>
                  <View className="items-center">
                    <Text className="text-gray-500 text-xs">Reading</Text>
                    <Text className={`font-bold ${getScoreColor(score.reading)}`}>{score.reading}</Text>
                  </View>
                  <View className="items-center">
                    <Text className="text-gray-500 text-xs">Listening</Text>
                    <Text className={`font-bold ${getScoreColor(score.listening)}`}>{score.listening}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* AI Insights */}
      <View className="mx-6 mb-8">
        <Text className="text-black text-xl font-bold mb-4">AI Insights</Text>
        <View className="bg-gradient-to-r from-blue-50 to-purple-50 border border-gray-200 rounded-2xl p-4">
          <View className="flex-row items-center mb-3">
            <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center mr-3">
              <TrendingUp size={16} color="#3B82F6" />
            </View>
            <Text className="text-black text-lg font-bold">Performance Trend</Text>
          </View>
          <Text className="text-gray-600 text-sm mb-3">
            Your speaking scores have improved by 15% over the last 3 tests. Focus on writing to see similar improvements.
          </Text>
          <View className="flex-row items-center">
            <Award size={16} color="#F59E0B" />
            <Text className="text-yellow-600 text-sm font-medium ml-2">Keep up the great work!</Text>
          </View>
        </View>
      </View>

      {/* Set Target Dialog */}
      <SetTargetDialog
        visible={showSetTargetDialog}
        onClose={() => setShowSetTargetDialog(false)}
        onTargetSet={() => {
          // Refresh target tracker data
          fetchTargetTracker();
          setShowSetTargetDialog(false);
        }}
      />
    </ScrollView>
  );
};

export default StudyCenterScreen;
