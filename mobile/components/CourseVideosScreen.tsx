import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Linking } from 'react-native';
import { ArrowLeft, Play, Clock, BookOpen, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { apiService, VideoCourse, CourseVideo } from '../lib/apiService';

interface CourseVideosScreenProps {
  course: VideoCourse;
  onBack: () => void;
}

const CourseVideosScreen: React.FC<CourseVideosScreenProps> = ({ course, onBack }) => {
  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourseVideos();
  }, [course.id]);

  const fetchCourseVideos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getCourseVideos(course.id);
      setVideos(response.data.videos);
    } catch (err) {
      console.error('Error fetching course videos:', err);
      setError('Failed to load course videos');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoPress = async (video: CourseVideo) => {
    try {
      // Open the video URL in the device's default browser or video player
      const supported = await Linking.canOpenURL(video.video_url);
      if (supported) {
        await Linking.openURL(video.video_url);
      } else {
        Alert.alert('Error', 'Cannot open video URL');
      }
    } catch (error) {
      console.error('Error opening video:', error);
      Alert.alert('Error', 'Failed to open video');
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 pt-12">
          <TouchableOpacity onPress={onBack} className="flex-row items-center">
            <ArrowLeft size={24} color="#374151" />
            <Text className="text-gray-600 text-lg ml-2">Back</Text>
          </TouchableOpacity>
          <Text className="text-black text-lg font-bold" numberOfLines={1}>{course.title}</Text>
          <View className="w-8" />
        </View>

        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#14B8A6" />
          <Text className="text-gray-600 mt-4">Loading videos...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 pt-12">
          <TouchableOpacity onPress={onBack} className="flex-row items-center">
            <ArrowLeft size={24} color="#374151" />
            <Text className="text-gray-600 text-lg ml-2">Back</Text>
          </TouchableOpacity>
          <Text className="text-black text-lg font-bold" numberOfLines={1}>{course.title}</Text>
          <View className="w-8" />
        </View>

        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-600 text-center mb-4">{error}</Text>
          <TouchableOpacity 
            onPress={fetchCourseVideos}
            className="bg-teal-600 rounded-lg px-6 py-3"
          >
            <Text className="text-white font-medium">Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 pt-12">
        <TouchableOpacity onPress={onBack} className="flex-row items-center">
          <ArrowLeft size={24} color="#374151" />
          <Text className="text-gray-600 text-lg ml-2">Back</Text>
        </TouchableOpacity>
        <Text className="text-black text-lg font-bold" numberOfLines={1}>{course.title}</Text>
        <View className="w-8" />
      </View>

      {/* Course Info Section */}
      <View className="mx-6 mb-6">
        <LinearGradient
          colors={['#14B8A6', '#0D9488', '#14B8A6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 16 }}
          className="p-6"
        >
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-4">
              <BookOpen size={24} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xl font-bold">{course.title}</Text>
              <Text className="text-white/80 text-sm">{videos.length} Video Lessons</Text>
            </View>
          </View>
          <Text className="text-white/90 text-sm mb-4">
            {course.description}
          </Text>
          <View className="flex-row items-center">
            <View className="flex-row items-center mr-4">
              <Play size={16} color="white" />
              <Text className="text-white/80 text-sm ml-2">Video Course</Text>
            </View>
            <View className="flex-row items-center">
              <Clock size={16} color="white" />
              <Text className="text-white/80 text-sm ml-2">Self-paced</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Videos List */}
      <View className="mx-6 mb-8">
        <Text className="text-black text-xl font-bold mb-4">Course Videos</Text>
        <View className="py-2">
          {videos.map((video, index) => (
            <TouchableOpacity
              key={video.id}
              onPress={() => handleVideoPress(video)}
              className={`bg-white border border-gray-200 rounded-2xl p-4 shadow-sm ${index > 0 ? 'mt-3' : ''}`}
            >
              <View className="flex-row items-center">
                <View className="w-12 h-12 bg-teal-100 rounded-xl items-center justify-center mr-4">
                  <Play size={20} color="#14B8A6" />
                </View>
                <View className="flex-1">
                  <Text className="text-black text-lg font-bold mb-1">{video.title}</Text>
                  <Text className="text-gray-600 text-sm mb-2" numberOfLines={2}>
                    {video.description}
                  </Text>
                  <View className="flex-row items-center">
                    {video.duration_seconds && (
                      <View className="flex-row items-center mr-4">
                        <Clock size={14} color="#6B7280" />
                        <Text className="text-gray-500 text-xs ml-1">
                          {formatDuration(video.duration_seconds)}
                        </Text>
                      </View>
                    )}
                    {video.task_type && (
                      <View className="flex-row items-center">
                        <Text className="text-gray-500 text-xs bg-gray-100 px-2 py-1 rounded">
                          {video.task_type.task_name}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center">
                  <ChevronRight size={16} color="#6B7280" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {videos.length === 0 && (
          <View className="bg-gray-50 rounded-2xl p-8 items-center">
            <Play size={48} color="#9CA3AF" />
            <Text className="text-gray-500 text-lg font-medium mt-4">No videos available</Text>
            <Text className="text-gray-400 text-sm text-center mt-2">
              This course doesn't have any videos yet
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default CourseVideosScreen;
