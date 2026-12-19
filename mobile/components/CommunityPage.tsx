import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  MessageSquare, 
  Heart, 
  Share, 
  Bookmark, 
  Plus, 
  Search, 
  Filter,
  Users,
  TrendingUp,
  Award,
  Clock,
  ChevronRight
} from 'lucide-react-native';

const CommunityPage = () => {
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'All Posts' },
    { id: 'trending', label: 'Trending' },
    { id: 'questions', label: 'Questions' },
    { id: 'tips', label: 'Study Tips' }
  ];

  const communityPosts = [
    {
      id: 1,
      user: {
        name: 'Sarah Johnson',
        avatar: 'https://via.placeholder.com/40x40/4A90E2/FFFFFF?text=S',
        role: 'Student'
      },
      content: 'Just scored 85 in my PTE practice test! The speaking section was challenging but I managed to improve my pronunciation. Any tips for the reading section?',
      time: '2 hours ago',
      likes: 24,
      comments: 8,
      isLiked: false,
      isBookmarked: false,
      category: 'Achievement'
    },
    {
      id: 2,
      user: {
        name: 'Mike Chen',
        avatar: 'https://via.placeholder.com/40x40/14B8A6/FFFFFF?text=M',
        role: 'Teacher'
      },
      content: 'Pro tip: For the "Describe Image" task, always start with the main subject, then move to details, and end with a conclusion. This structure helps you score better!',
      time: '4 hours ago',
      likes: 42,
      comments: 15,
      isLiked: true,
      isBookmarked: true,
      category: 'Study Tip'
    },
    {
      id: 3,
      user: {
        name: 'Emma Wilson',
        avatar: 'https://via.placeholder.com/40x40/8B5CF6/FFFFFF?text=E',
        role: 'Student'
      },
      content: 'Struggling with the listening section. Any recommended practice materials? I need to improve my note-taking skills.',
      time: '6 hours ago',
      likes: 12,
      comments: 23,
      isLiked: false,
      isBookmarked: false,
      category: 'Question'
    }
  ];

  const trendingTopics = [
    { title: 'PTE Speaking Tips', posts: 156 },
    { title: 'Writing Templates', posts: 89 },
    { title: 'Listening Practice', posts: 67 },
    { title: 'Reading Strategies', posts: 45 }
  ];

  const communityStats = [
    { label: 'Active Members', value: '2.4K', icon: Users },
    { label: 'Posts Today', value: '127', icon: MessageSquare },
    { label: 'Questions Solved', value: '89', icon: Award },
    { label: 'Study Tips Shared', value: '34', icon: TrendingUp }
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ paddingTop: 80 }}>
      <View className="px-6 space-y-6">
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Community</Text>
            <Text className="text-gray-600">Connect with fellow learners</Text>
          </View>
          <TouchableOpacity className="bg-teal-600 rounded-full p-3">
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-white rounded-xl px-4 py-3 border border-gray-200">
          <Search size={20} color="#9CA3AF" />
          <TextInput 
            className="flex-1 ml-3 text-base"
            placeholder="Search posts, topics, or users..."
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity>
            <Filter size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Community Stats */}
        <View className="bg-white rounded-xl p-4 border border-gray-200">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Community Stats</Text>
          <View className="flex-row flex-wrap justify-between">
            {communityStats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <View key={index} className="items-center w-[48%] mb-3">
                  <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center mb-2">
                    <IconComponent size={20} color="#14B8A6" />
                  </View>
                  <Text className="text-2xl font-bold text-gray-900">{stat.value}</Text>
                  <Text className="text-xs text-gray-600 text-center">{stat.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Trending Topics */}
        <View className="bg-white rounded-xl p-4 border border-gray-200">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-gray-900">Trending Topics</Text>
            <TouchableOpacity>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
          <View className="space-y-2">
            {trendingTopics.map((topic, index) => (
              <TouchableOpacity key={index} className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg">
                <Text className="text-sm font-medium text-gray-900">{topic.title}</Text>
                <Text className="text-xs text-gray-500">{topic.posts} posts</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tab Navigation */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full mr-2 ${
                activeTab === tab.id ? 'bg-teal-600' : 'bg-white border border-gray-200'
              }`}
            >
              <Text className={`text-sm font-medium ${
                activeTab === tab.id ? 'text-white' : 'text-gray-600'
              }`}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Community Posts */}
        <View className="space-y-4">
          {communityPosts.map((post) => (
            <View key={post.id} className="bg-white rounded-xl p-4 border border-gray-200">
              {/* Post Header */}
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-gray-300 rounded-full mr-3">
                    <Image 
                      source={{ uri: post.user.avatar }}
                      className="w-10 h-10 rounded-full"
                    />
                  </View>
                  <View>
                    <Text className="font-semibold text-gray-900">{post.user.name}</Text>
                    <View className="flex-row items-center">
                      <Text className="text-xs text-gray-500">{post.user.role}</Text>
                      <Text className="text-xs text-gray-400 mx-1">•</Text>
                      <Text className="text-xs text-gray-500">{post.time}</Text>
                    </View>
                  </View>
                </View>
                <View className="bg-teal-100 rounded-full px-2 py-1">
                  <Text className="text-xs text-teal-600 font-medium">{post.category}</Text>
                </View>
              </View>

              {/* Post Content */}
              <Text className="text-gray-900 mb-4 leading-relaxed">{post.content}</Text>

              {/* Post Actions */}
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center space-x-4">
                  <TouchableOpacity className="flex-row items-center">
                    <Heart size={16} color={post.isLiked ? "#EF4444" : "#9CA3AF"} />
                    <Text className="text-sm text-gray-600 ml-1">{post.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className="flex-row items-center">
                    <MessageSquare size={16} color="#9CA3AF" />
                    <Text className="text-sm text-gray-600 ml-1">{post.comments}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Share size={16} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity>
                  <Bookmark size={16} color={post.isBookmarked ? "#14B8A6" : "#9CA3AF"} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Create Post Button */}
        <TouchableOpacity className="bg-teal-600 rounded-xl p-4 flex-row items-center justify-center mb-6">
          <Plus size={20} color="white" />
          <Text className="text-white font-semibold ml-2">Create New Post</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default CommunityPage;
