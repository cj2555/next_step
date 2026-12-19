import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Clock, FileText, Heart, Play, Users, BookOpen } from 'lucide-react-native';
import { apiService, MockTest, utils } from '../lib';

interface MockTestsScreenProps {
  onBack: () => void;
  onNavigateToMockTest: (testId: number) => void;
}

const MockTestsScreen: React.FC<MockTestsScreenProps> = ({ 
  onBack, 
  onNavigateToMockTest 
}) => {
  const [fullTests, setFullTests] = useState<MockTest[]>([]);
  const [sectionTests, setSectionTests] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'full' | 'section'>('full');

  useEffect(() => {
    fetchMockTests();
  }, []);

  const fetchMockTests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [fullTestsResponse, sectionTestsResponse] = await Promise.all([
        apiService.getMockTests('full'),
        apiService.getMockTests('section')
      ]);
      
      setFullTests(fullTestsResponse.data);
      setSectionTests(sectionTestsResponse.data);
      
    } catch (err) {
      console.error('Error fetching mock tests:', err);
      setError('Failed to load mock tests');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestClick = (test: MockTest) => {
    onNavigateToMockTest(test.id);
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getTestTypeColor = (testType: string) => {
    return testType === 'full' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
  };

  const getTestTypeText = (testType: string) => {
    return testType === 'full' ? 'Full Test' : 'Section Test';
  };

  const renderMockTestCard = (test: MockTest) => (
    <TouchableOpacity
      key={test.id}
      onPress={() => handleTestClick(test)}
      className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm"
    >
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            {test.title}
          </Text>
          {test.description && (
            <Text className="text-gray-600 text-sm mb-2">
              {test.description}
            </Text>
          )}
        </View>
        <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center">
          <FileText size={24} color="#14B8A6" />
        </View>
      </View>

      <View className="flex-row items-center justify-between mb-3">
        <View className={`px-3 py-1 rounded-full ${getTestTypeColor(test.test_type)}`}>
          <Text className="text-xs font-medium">
            {getTestTypeText(test.test_type)}
          </Text>
        </View>
        
        <View className="flex-row items-center">
          <Clock size={16} color="#6B7280" />
          <Text className="text-gray-500 text-sm ml-1">
            {formatDuration(test.duration_minutes)}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <FileText size={16} color="#6B7280" />
          <Text className="text-gray-500 text-sm ml-1">
            {test.total_questions || 0} questions
          </Text>
        </View>
        
        <View className="flex-row items-center">
          <Play size={16} color="#14B8A6" />
          <Text className="text-teal-600 text-sm font-medium ml-1">
            Start Test
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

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
            onPress={fetchMockTests}
            className="bg-red-100 rounded-lg px-4 py-2"
          >
            <Text className="text-red-600 font-medium">Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const currentTests = activeTab === 'full' ? fullTests : sectionTests;

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
      {/* Header */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={onBack} className="mr-4">
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-semibold text-gray-900">Mock Tests</Text>
          <Text className="text-gray-600 text-sm">Practice with full-length mock tests</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Tab Navigation */}
        <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6">
          <TouchableOpacity
            onPress={() => setActiveTab('full')}
            className={`flex-1 py-3 rounded-lg ${
              activeTab === 'full' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text className={`text-center font-medium ${
              activeTab === 'full' ? 'text-gray-900' : 'text-gray-600'
            }`}>
              Full Tests
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('section')}
            className={`flex-1 py-3 rounded-lg ${
              activeTab === 'section' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text className={`text-center font-medium ${
              activeTab === 'section' ? 'text-gray-900' : 'text-gray-600'
            }`}>
              Section Tests
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            {activeTab === 'full' ? 'Full Mock Tests' : 'Section Tests'}
          </Text>
          <Text className="text-gray-600 text-sm mb-4">
            {activeTab === 'full' 
              ? 'Complete PTE Academic tests covering all sections'
              : 'Practice specific sections of the PTE Academic test'
            }
          </Text>
          
          {currentTests.length === 0 ? (
            <View className="bg-gray-50 rounded-xl p-6 items-center">
              <FileText size={48} color="#9CA3AF" />
              <Text className="text-gray-600 text-center mt-4">
                No {activeTab} tests available
              </Text>
            </View>
          ) : (
            <View>
              {currentTests.map(renderMockTestCard)}
            </View>
          )}
        </View>

        {/* Stats Section */}
        <View className="bg-teal-50 rounded-xl p-4 mb-6">
          <Text className="text-teal-900 font-semibold mb-2">Test Statistics</Text>
          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-2xl font-bold text-teal-900">
                {fullTests.length + sectionTests.length}
              </Text>
              <Text className="text-teal-700 text-sm">Total Tests</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-teal-900">
                {fullTests.length}
              </Text>
              <Text className="text-teal-700 text-sm">Full Tests</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-teal-900">
                {sectionTests.length}
              </Text>
              <Text className="text-teal-700 text-sm">Section Tests</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default MockTestsScreen;
