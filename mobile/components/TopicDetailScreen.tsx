import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, SafeAreaView, TouchableOpacity } from 'react-native';
import { ArrowLeft, BookOpen } from 'lucide-react-native';
import { apiService } from '../lib';
import RenderHtml from 'react-native-render-html';

interface TopicDetailScreenProps {
  topicNumber: number;
  title: string;
  onGoBack: () => void;
}

const TopicDetailScreen: React.FC<TopicDetailScreenProps> = ({ 
  topicNumber, 
  title, 
  onGoBack 
}) => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTopicContent();
  }, [topicNumber]);

  const fetchTopicContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getGuideTopic(topicNumber);
      
      if (response.success) {
        setContent(response.data.content || '');
      } else {
        setError('Content not found');
      }
    } catch (err) {
      console.error('Error fetching topic content:', err);
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View className="flex-1 justify-center items-center py-12">
          <ActivityIndicator size="large" color="#10B981" />
          <Text className="text-gray-600 mt-4">Loading content...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className="flex-1 justify-center items-center py-12">
          <BookOpen size={64} color="#9CA3AF" />
          <Text className="text-xl font-semibold text-gray-600 mt-4 mb-2">
            No Content Available
          </Text>
          <Text className="text-gray-500 text-center px-6">
            This topic doesn't have any content yet.
          </Text>
        </View>
      );
    }

    if (!content) {
      return (
        <View className="flex-1 justify-center items-center py-12">
          <BookOpen size={64} color="#9CA3AF" />
          <Text className="text-xl font-semibold text-gray-600 mt-4 mb-2">
            No Content Available
          </Text>
          <Text className="text-gray-500 text-center px-6">
            This topic doesn't have any content yet.
          </Text>
        </View>
      );
    }

    return (
      <View className="px-6 py-4">
        <RenderHtml
          contentWidth={300}
          source={{ html: content }}
          tagsStyles={{
            p: { marginBottom: 10, lineHeight: 20 },
            h1: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
            h2: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
            h3: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
            ul: { marginBottom: 10 },
            li: { marginBottom: 5, lineHeight: 18 },
            strong: { fontWeight: 'bold' },
            em: { fontStyle: 'italic' },
            a: { color: '#10B981', textDecorationLine: 'underline' }
          }}
        />
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 pt-12">
        {/* Header */}
        <View className="bg-white px-6 py-4 border-b border-gray-200">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={onGoBack} className="mr-4">
              <ArrowLeft size={24} color="#374151" />
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-gray-900" numberOfLines={2}>
                {title}
              </Text>
              <Text className="text-sm text-gray-500 mt-1">
                Topic #{topicNumber}
              </Text>
            </View>
          </View>
        </View>

        {/* Content */}
        <ScrollView className="flex-1">
          {renderContent()}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default TopicDetailScreen;
