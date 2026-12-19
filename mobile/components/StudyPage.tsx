import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { 
  Trophy, 
  Target, 
  History, 
  BarChart3, 
  BookOpen, 
  Clock, 
  AlertCircle, 
  Computer,
  Calendar,
  TrendingUp,
  CheckCircle2
} from 'lucide-react-native';
import { apiService } from '../lib';
import { TargetScoreCard } from './TargetScoreCard';
import { SetTargetDialog } from './SetTargetDialog';
import { TargetTrackerData } from './TargetTracker';

const StudyPage = () => {
  const [targetTracker, setTargetTracker] = useState<TargetTrackerData | null>(null);
  const [showSetTargetDialog, setShowSetTargetDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchTargetTracker();
  }, []);

  const fetchTargetTracker = async () => {
    try {
      const response = await apiService.getTargetTracker();
      if (response.success) {
        setTargetTracker(response.data ? { ...response.data } : null);
        setRefreshKey(prev => prev + 1);
      }
    } catch (error) {
      console.error('StudyPage - Error fetching target tracker:', error);
      setTargetTracker(null);
    }
  };

  const historyRecords = [
    { date: '2025-08-16', type: 'Read Aloud', questions: 1 },
    { date: '2025-07-25', type: 'Multiple Choice', questions: 1 },
    { date: '2025-07-20', type: 'Re-tell Lecture', questions: 1 },
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ paddingTop: 80 }}>
      <View className="px-6 space-y-6">
         

        {/* Score Card */}
        <View key={`study-score-card-${targetTracker?.id || refreshKey}`} className="mb-6">
          <TargetScoreCard
            targetTracker={targetTracker}
            onSetTarget={() => setShowSetTargetDialog(true)}
          />
        </View>

        {/* Exam Histories Section */}
        <View className="bg-white rounded-xl border border-gray-200">
          <View className="p-4 border-b border-gray-200">
            <View className="flex-row items-center">
              <History size={20} color="#374151" />
              <Text className="text-lg font-semibold text-gray-900 ml-2">
                Exam Histories
              </Text>
            </View>
          </View>
          <View className="p-4">
            <View className="items-center py-8">
              <AlertCircle size={32} color="#9CA3AF" />
              <Text className="text-gray-500 mt-2">No Data</Text>
            </View>
          </View>
        </View>

        {/* Two Column Layout */}
        <View className="space-y-6">
          {/* Left Column */}
          <View className="space-y-6">
            {/* Study Stats Section */}
            <View className="bg-white rounded-xl border border-gray-200">
              <View className="p-4 border-b border-gray-200">
                <View className="flex-row items-center">
                  <BarChart3 size={20} color="#374151" />
                  <Text className="text-lg font-semibold text-gray-900 ml-2">
                    Study Stats
                  </Text>
                </View>
              </View>
              <View className="p-4 space-y-4">
                <View className="flex-row items-center justify-between">
                  <View className="bg-blue-100 rounded-full px-3 py-1 flex-row items-center">
                    <Calendar size={12} color="#2563EB" />
                    <Text className="text-blue-800 text-xs ml-1">
                      Exam Date: 2025-08-19 (0 Day Left)
                    </Text>
                  </View>
                </View>
                
                <View className="space-y-3">
                  <View className="flex-row justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <Text className="text-sm text-gray-600">Today Practiced:</Text>
                    <Text className="font-semibold">0</Text>
                  </View>
                  <View className="flex-row justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <Text className="text-sm text-gray-600">Total Practiced:</Text>
                    <Text className="font-semibold">3</Text>
                  </View>
                  <View className="flex-row justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <Text className="text-sm text-gray-600">Practice Days:</Text>
                    <Text className="font-semibold">2</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Today's Records Section */}
            <View className="bg-white rounded-xl border border-gray-200">
              <View className="p-6">
                <View className="items-center space-y-4">
                  <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center">
                    <Computer size={32} color="#9CA3AF" />
                  </View>
                  <View>
                    <Text className="text-gray-600">No record today :(</Text>
                    <Text className="text-sm text-gray-500">Practice makes perfect!</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Right Column */}
          <View className="space-y-6">
            {/* History Records Section */}
            <View className="bg-white rounded-xl border border-gray-200">
              <View className="p-4 border-b border-gray-200">
                <View className="flex-row items-center">
                  <BookOpen size={20} color="#374151" />
                  <Text className="text-lg font-semibold text-gray-900 ml-2">
                    History Records
                  </Text>
                </View>
              </View>
              <View className="p-4 space-y-4">
                <View className="space-y-3">
                  {historyRecords.map((record, index) => (
                    <View key={index} className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <View className="flex-row items-center flex-1">
                        <Clock size={16} color="#9CA3AF" />
                        <View className="ml-3">
                          <Text className="font-medium text-sm">{record.date}</Text>
                          <Text className="text-xs text-gray-500">{record.type}</Text>
                        </View>
                      </View>
                      <View className="bg-white border border-gray-200 rounded-full px-2 py-1">
                        <Text className="text-xs text-gray-600">
                          Practiced {record.questions} Qs
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
      <SetTargetDialog
        visible={showSetTargetDialog}
        onClose={() => setShowSetTargetDialog(false)}
        onTargetSet={() => {
          setShowSetTargetDialog(false);
          fetchTargetTracker();
        }}
      />
    </ScrollView>
  );
};

export default StudyPage;