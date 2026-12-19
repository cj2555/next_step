import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Play, BookOpen, Clock, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { apiService, VideoCourse, CourseVideo } from '../lib/apiService';

interface VideoCoursesScreenProps {
  onBack: () => void;
  onNavigateToCourseVideos: (course: VideoCourse) => void;
}

const VideoCoursesScreen: React.FC<VideoCoursesScreenProps> = ({ onBack, onNavigateToCourseVideos }) => {
  const [videoCourses, setVideoCourses] = useState<VideoCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVideoCourses();
  }, []);

  const fetchVideoCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getVideoCourses();
      setVideoCourses(response.data);
    } catch (err) {
      console.error('Error fetching video courses:', err);
      setError('Failed to load video courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCoursePress = (course: VideoCourse) => {
    onNavigateToCourseVideos(course);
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
          <Text className="text-black text-xl font-bold">Video Courses</Text>
          <View className="w-8" />
        </View>

        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#14B8A6" />
          <Text className="text-gray-600 mt-4">Loading courses...</Text>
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
          <Text className="text-black text-xl font-bold">Video Courses</Text>
          <View className="w-8" />
        </View>

        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-600 text-center mb-4">{error}</Text>
          <TouchableOpacity 
            onPress={fetchVideoCourses}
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
        <Text className="text-black text-xl font-bold">Video Courses</Text>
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
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-4">
              <BookOpen size={24} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xl font-bold">Professional Online Courses</Text>
              <Text className="text-white/80 text-sm">Sharpen your skills with expert-led video lessons</Text>
            </View>
          </View>
          <Text className="text-white/90 text-sm">
            Access comprehensive video courses designed to improve your PTE performance across all skill areas.
          </Text>
        </LinearGradient>
      </View>

      {/* Courses List */}
      <View className="mx-6 mb-8">
        <Text className="text-black text-xl font-bold mb-4">Available Courses</Text>
        <View className="py-2">
          {videoCourses.map((course, index) => (
            <TouchableOpacity
              key={course.id}
              onPress={() => handleCoursePress(course)}
              className={`bg-white border border-gray-200 rounded-2xl p-4 shadow-sm ${index > 0 ? 'mt-4' : ''}`}
            >
              <View className="flex-row items-center">
                <View className="w-16 h-16 bg-teal-100 rounded-xl items-center justify-center mr-4">
                  <BookOpen size={24} color="#14B8A6" />
                </View>
                <View className="flex-1">
                  <Text className="text-black text-lg font-bold mb-1">{course.title}</Text>
                  <Text className="text-gray-600 text-sm mb-2" numberOfLines={2}>
                    {course.description}
                  </Text>
                  <View className="flex-row items-center">
                    <View className="flex-row items-center mr-4">
                      <Play size={14} color="#6B7280" />
                      <Text className="text-gray-500 text-xs ml-1">Video Course</Text>
                    </View>
                    <View className="flex-row items-center">
                      <Clock size={14} color="#6B7280" />
                      <Text className="text-gray-500 text-xs ml-1">Self-paced</Text>
                    </View>
                  </View>
                </View>
                <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center">
                  <ChevronRight size={16} color="#6B7280" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {videoCourses.length === 0 && (
          <View className="bg-gray-50 rounded-2xl p-8 items-center">
            <BookOpen size={48} color="#9CA3AF" />
            <Text className="text-gray-500 text-lg font-medium mt-4">No courses available</Text>
            <Text className="text-gray-400 text-sm text-center mt-2">
              Check back later for new video courses
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default VideoCoursesScreen;
