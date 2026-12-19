import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, ActivityIndicator, Linking, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, Bell, Mic, FileText, BookOpen, Headphones, Play, Download, Users, TestTube, MessageSquare, Compass, Pencil, Calendar, Star, Gift, User as UserIcon } from 'lucide-react-native';
import { apiService, SkillCategory, utils, authUtils } from '../lib';
import SearchDropdown from './SearchDropdown';
import { SetTargetDialog } from './SetTargetDialog';
import { TargetScoreCard } from './TargetScoreCard';

interface HomePageProps {
  onNavigateToTaskTypes: (skillCategoryId: number) => void;
  onNavigateToVocabularyBooks?: () => void;
  onNavigateToMockTests?: () => void;
  onNavigateToGuide?: () => void;
  onNavigateToZenPractice?: () => void;
  onNavigateToGroupStudy?: () => void;
  onNavigateToStudy?: () => void;
  onNavigateToShadowing?: () => void;
  onNavigateToNotifications?: () => void;
  onNavigateToSearch?: (path: string) => void;
  onNavigateToVideoCourses?: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigateToTaskTypes, onNavigateToVocabularyBooks, onNavigateToMockTests, onNavigateToGuide, onNavigateToZenPractice, onNavigateToGroupStudy, onNavigateToStudy, onNavigateToShadowing, onNavigateToNotifications, onNavigateToSearch, onNavigateToVideoCourses }) => {
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showSetTargetDialog, setShowSetTargetDialog] = useState(false);
  const [targetTracker, setTargetTracker] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [userName, setUserName] = useState<string>('Student');

  useEffect(() => {
    console.log('===== HomePage mounted =====');
    fetchSkillCategories();
    fetchUnreadCount();
    fetchTargetTracker();
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const userData = await authUtils.getUserData();
      if (userData?.name) {
        setUserName(userData.name);
      } else if (userData?.email) {
        setUserName(userData.email.split('@')[0]);
      }
    } catch (error) {
      console.error('HomePage - Error fetching user data:', error);
    }
  };

  // Debug: Log when targetTracker state changes
  useEffect(() => {
    console.log('===== targetTracker STATE CHANGED =====');
    console.log('targetTracker:', targetTracker);
    if (targetTracker) {
      console.log('Has data - ID:', targetTracker.id, 'Exam Date:', targetTracker.exam_date);
      console.log('Overall:', targetTracker.overall_current, '/', targetTracker.overall_target);
    } else {
      console.log('targetTracker is NULL');
    }
  }, [targetTracker]);

  const fetchSkillCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getSkillCategories();
      setSkillCategories(response.data);
    } catch (err) {
      console.error('Error fetching skill categories:', err);
      setError('Failed to load skill categories');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await apiService.getUnreadNotificationsCount();
      setUnreadCount(response.data.unread_count);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  const fetchTargetTracker = async () => {
    try {
      console.log('HomePage - fetchTargetTracker called');
      const response = await apiService.getTargetTracker();
      console.log('HomePage - fetchTargetTracker response:', JSON.stringify(response));
      console.log('HomePage - response.success:', response.success);
      console.log('HomePage - response.data:', response.data);
      
      if (response.success) {
        // Always set state, even if data is null
        const newTargetTracker = response.data ? { ...response.data } : null;
        console.log('HomePage - Setting targetTracker state to:', JSON.stringify(newTargetTracker));
        setTargetTracker(newTargetTracker);
        console.log('HomePage - State set, triggering refresh key');
        setRefreshKey(prev => prev + 1);
      } else {
        console.log('HomePage - Response not successful:', response);
        setTargetTracker(null);
      }
    } catch (error) {
      console.error('HomePage - Error fetching target tracker:', error);
      setTargetTracker(null);
    }
  };

  const handleSearchPress = () => {
    setShowSearchDropdown(true);
  };

  const handleSearchNavigation = (path: string) => {
    if (onNavigateToSearch) {
      onNavigateToSearch(path);
    }
    setShowSearchDropdown(false);
  };

  const handleSearchClose = () => {
    setShowSearchDropdown(false);
  };

  const getSkillIcon = (categoryName: string) => {
    switch (categoryName.toLowerCase()) {
      case 'speaking':
        return require('../assets/practise_logo/speaking.png');
      case 'writing':
        return require('../assets/practise_logo/writing.png');
      case 'reading':
        return require('../assets/practise_logo/reading.png');
      case 'listening':
        return require('../assets/practise_logo/listening.png');
      default:
        return require('../assets/practise_logo/reading.png');
    }
  };

  const getSkillDescription = (categoryName: string) => {
    switch (categoryName.toLowerCase()) {
      case 'speaking':
        return 'AI Score & Pronunciation';
      case 'writing':
        return 'AI Score & Grammar';
      case 'reading':
        return 'AI Score & Comprehension';
      case 'listening':
        return 'AI Score & Audio Analysis';
      default:
        return 'AI Score & Analysis';
    }
  };

  const getStudyToolIcon = (toolName: string) => {
    switch (toolName.toLowerCase()) {
      case 'vocab books':
        return require('../assets/study-tools-logo/vocab.png');
      case 'shadow reading':
        return require('../assets/study-tools-logo/shadow-reading.png');
      case 'ai score analysis':
        return require('../assets/study-tools-logo/ai-analyssi.png');
      case 'group study':
        return require('../assets/study-tools-logo/group-study.png');
      case 'download materials':
        return require('../assets/study-tools-logo/download-material.png');
      case 'mock tests':
        return require('../assets/study-tools-logo/mock-test.png');
      case 'zen practice':
        return require('../assets/study-tools-logo/zen-test.png');
      default:
        return require('../assets/study-tools-logo/vocab.png');
    }
  };

  const handleSkillCategoryClick = (category: SkillCategory) => {
    onNavigateToTaskTypes(category.id);
  };

  const handleEventPress = async () => {
    const url = 'https://nextsteppte.com/';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open website');
      }
    } catch (error) {
      console.error('Error opening website:', error);
      Alert.alert('Error', 'Failed to open website');
    }
  };

  return (
    <ScrollView className="flex-1 bg-white pt-10">
      {/* Header Section */}
      <View className="flex-row items-center justify-between px-6 py-4 pt-12">
        <View className="flex-row items-center">
          <View className="w-12 h-12 bg-gray-100 rounded-full mr-3 items-center justify-center border border-gray-200">
            <UserIcon size={28} color="#0F172A" />
          </View>
          <View>
            <Text className="text-gray-600 text-sm">Welcome Back,</Text>
            <Text className="text-black text-xl font-bold" numberOfLines={1}>
              {userName}
            </Text>
          </View>
        </View>
        <View className="flex-row space-x-4">
          <TouchableOpacity 
            className="w-8 h-8"
            onPress={handleSearchPress}
          >
            <Search size={24} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity 
            className="w-8 h-8 relative"
            onPress={onNavigateToNotifications}
          >
            <Bell size={24} color="#6B7280" />
            {unreadCount > 0 && (
              <View className="absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 items-center justify-center">
                <Text className="text-white text-xs font-bold">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Score Card */}
      <View key={`score-card-${targetTracker?.id || refreshKey}`} className="mx-6 mb-6">
        <TargetScoreCard
          targetTracker={targetTracker}
          onSetTarget={() => setShowSetTargetDialog(true)}
        />
      </View>

      {/* Practice Section */}
      <View className="mx-6 mb-6">
        <Text className="text-black text-xl font-bold mb-4">Practice</Text>
        {loading ? (
          <View className="flex-row justify-center py-8">
            <ActivityIndicator size="large" color="#14B8A6" />
          </View>
        ) : error ? (
          <View className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
            <Text className="text-red-600 text-center">{error}</Text>
            <TouchableOpacity 
              onPress={fetchSkillCategories}
              className="bg-red-100 rounded-lg px-4 py-2 mt-2"
            >
              <Text className="text-red-600 text-center font-medium">Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {skillCategories.map((category, index) => {
              const iconSource = getSkillIcon(category.category_name);
              const isHighlighted = index === 0 || index === 3; // 1st and 4th items highlighted
              
              if (isHighlighted) {
                return (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => handleSkillCategoryClick(category)}
                    className="w-[48%] mb-4"
                  >
                    <LinearGradient
                      colors={['#14B8A6', '#0D9488', '#14B8A6']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{ borderRadius: 16 }}
                      className="p-4"
                    >
                      <View className="flex-row justify-between items-start mb-3">
                        <Image source={iconSource} style={{ width: 32, height: 32 }} />
                      </View>
                      <Text className="text-white text-lg font-bold mb-1 capitalize">
                        {category.category_name}
                      </Text>
                      <Text className="text-white/80 text-sm">
                        {getSkillDescription(category.category_name)}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              } else {
                return (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => handleSkillCategoryClick(category)}
                    className="bg-white border border-gray-200 rounded-2xl p-4 w-[48%] mb-4"
                  >
                    <View className="flex-row justify-between items-start mb-3">
                      <Image source={iconSource} style={{ width: 32, height: 32 }} />
                    </View>
                    <Text className="text-black text-lg font-bold mb-1 capitalize">
                      {category.category_name}
                    </Text>
                    <Text className="text-gray-600 text-sm">
                      {getSkillDescription(category.category_name)}
                    </Text>
                  </TouchableOpacity>
                );
              }
            })}
          </View>
        )}
      </View>

      {/* Vocabulary Books Section */}
      {onNavigateToVocabularyBooks && (
        <View className="mx-6 mb-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-black text-xl font-bold">Vocabulary Books</Text>
            <TouchableOpacity onPress={onNavigateToVocabularyBooks}>
              <Text className="text-teal-600 font-medium">View All</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            onPress={onNavigateToVocabularyBooks}
            className="bg-white border border-gray-200 rounded-2xl p-4 mb-4"
          >
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center mr-4">
                <BookOpen size={24} color="#8B5CF6" />
              </View>
              <View className="flex-1">
                <Text className="text-black text-lg font-bold mb-1">Expand Your Vocabulary</Text>
                <Text className="text-gray-600 text-sm">
                  Practice with curated word lists and improve your language skills
                </Text>
              </View>
              <View className="w-8 h-8 bg-teal-100 rounded-full items-center justify-center">
                <Play size={16} color="#14B8A6" />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Mock Tests Section */}
      {onNavigateToMockTests && (
        <View className="mx-6 mb-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-black text-xl font-bold">Mock Tests</Text>
            <TouchableOpacity onPress={onNavigateToMockTests}>
              <Text className="text-teal-600 font-medium">View All</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            onPress={onNavigateToMockTests}
            className="bg-white border border-gray-200 rounded-2xl p-4 mb-4"
          >
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center mr-4">
                <TestTube size={24} color="#EF4444" />
              </View>
              <View className="flex-1">
                <Text className="text-black text-lg font-bold mb-1">Practice Mock Tests</Text>
                <Text className="text-gray-600 text-sm">
                  Take full-length and section tests to prepare for your PTE exam
                </Text>
              </View>
              <View className="w-8 h-8 bg-teal-100 rounded-full items-center justify-center">
                <Play size={16} color="#14B8A6" />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Online Course Section */}
      <View className="mx-6 mb-8">
        <TouchableOpacity className="relative overflow-hidden" style={{ borderRadius: 16 }}>
          <LinearGradient
            colors={['#14B8A6', '#0D9488', '#14B8A6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 16, padding: 24 }}
          >
          {/* Background decorative elements */}
          <View className="absolute top-4 right-4 w-8 h-8 bg-teal-400/30 rounded-full"></View>
          <View className="absolute top-12 right-8 w-6 h-6 bg-teal-400/20 rounded-full"></View>
          <View className="absolute bottom-8 right-6 w-4 h-4 bg-teal-400/25 rounded-full"></View>
          
          <View className="relative z-10">
            <Text className="text-white/90 text-sm mb-2">ONLINE COURSE</Text>
            <Text className="text-white text-xl font-bold mb-6 leading-tight">
              Sharpen Your Skills With{'\n'}Professional Online Courses
            </Text>
            <View className="flex-row items-center">
              <TouchableOpacity 
                onPress={onNavigateToVideoCourses}
                className="bg-white rounded-full px-6 py-3 flex-row items-center"
              >
                <Text className="text-teal-600 font-medium mr-2">Join Now</Text>
                <View className="w-6 h-6 bg-teal-600 rounded-full items-center justify-center">
                  <Play size={12} color="white" />
                </View>
              </TouchableOpacity>
            </View>
          </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Events Section */}
      <View className="mx-6 mb-8">
        <Text className="text-black text-xl font-bold mb-4">Events</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {/* Event Card 1 - New Member Discount */}
          <TouchableOpacity onPress={handleEventPress}>
            <LinearGradient
              colors={['#14B8A6', '#0D9488', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 16 }}
              className="p-4 mr-4 w-80 flex-row items-center"
            >
              <View className="w-20 h-20 bg-white/20 rounded-full mr-4 items-center justify-center">
                <Gift size={32} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-lg font-bold mb-1">New Member!</Text>
                <Text className="text-white/90 text-sm mb-3">Get Discount up to 15%</Text>
                <View className="bg-white rounded-lg px-4 py-2 w-32">
                  <Text className="text-teal-600 text-sm font-medium text-center">Learn More</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Event Card 2 - PTE Workshop */}
          <TouchableOpacity onPress={handleEventPress}>
            <LinearGradient
              colors={['#14B8A6', '#0D9488', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 16 }}
              className="p-4 mr-4 w-80 flex-row items-center"
            >
              <View className="w-20 h-20 bg-white/20 rounded-full mr-4 items-center justify-center">
                <Calendar size={32} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-lg font-bold mb-1">PTE Workshop</Text>
                <Text className="text-white/90 text-sm mb-3">Free Live Session</Text>
                <View className="bg-white rounded-lg px-4 py-2 w-32">
                  <Text className="text-teal-600 text-sm font-medium text-center">Join Now</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Event Card 3 - Success Stories */}
          <TouchableOpacity onPress={handleEventPress}>
            <LinearGradient
              colors={['#14B8A6', '#0D9488', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 16 }}
              className="p-4 mr-4 w-80 flex-row items-center"
            >
              <View className="w-20 h-20 bg-white/20 rounded-full mr-4 items-center justify-center">
                <Star size={32} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-lg font-bold mb-1">Success Stories</Text>
                <Text className="text-white/90 text-sm mb-3">Student Achievements</Text>
                <View className="bg-white rounded-lg px-4 py-2 w-32">
                  <Text className="text-teal-600 text-sm font-medium text-center">Read More</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Event Card 4 - Mock Test Challenge */}
          <TouchableOpacity onPress={handleEventPress}>
            <LinearGradient
              colors={['#14B8A6', '#0D9488', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 16 }}
              className="p-4 mr-4 w-80 flex-row items-center"
            >
              <View className="w-20 h-20 bg-white/20 rounded-full mr-4 items-center justify-center">
                <TestTube size={32} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-lg font-bold mb-1">Mock Test Challenge</Text>
                <Text className="text-white/90 text-sm mb-3">Compete & Win Prizes</Text>
                <View className="bg-white rounded-lg px-4 py-2 w-32">
                  <Text className="text-teal-600 text-sm font-medium text-center">Participate</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Event Card 5 - Study Group */}
          <TouchableOpacity onPress={handleEventPress}>
            <LinearGradient
              colors={['#14B8A6', '#0D9488', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 16 }}
              className="p-4 mr-4 w-80 flex-row items-center"
            >
              <View className="w-20 h-20 bg-white/20 rounded-full mr-4 items-center justify-center">
                <Users size={32} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-lg font-bold mb-1">Study Group</Text>
                <Text className="text-white/90 text-sm mb-3">Join Learning Community</Text>
                <View className="bg-white rounded-lg px-4 py-2 w-32">
                  <Text className="text-teal-600 text-sm font-medium text-center">Join Group</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Study Tools Section */}
      <View className="mx-6 mb-8">
        <Text className="text-black text-xl font-bold mb-4">Study Tools</Text>
        <View className="flex-row flex-wrap justify-between">
          {/* Vocab Books */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToVocabularyBooks}
          >
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('vocab books')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">Vocab Books</Text>
          </TouchableOpacity>
          {/* Shadow Reading */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToShadowing}
          >
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('shadow reading')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">Shadow Reading</Text>
          </TouchableOpacity>
          {/* AI Score Analysis */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToStudy}
          >
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('ai score analysis')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">AI Score Analysis</Text>
          </TouchableOpacity>
          {/* Group Study */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToGroupStudy}
          >
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('group study')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">Group Study</Text>
          </TouchableOpacity>
          {/* Download Materials */}
          <TouchableOpacity className="w-[30%] items-center mb-6">
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('download materials')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">Download Materials</Text>
          </TouchableOpacity>
          {/* Mock Tests */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToMockTests}
          >
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('mock tests')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">Mock Tests</Text>
          </TouchableOpacity>
          {/* Zen Practice */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToZenPractice}
          >
            <View className="w-20 h-20 items-center justify-center mb-2">
              <Image source={getStudyToolIcon('zen practice')} style={{ width: 48, height: 48 }} />
            </View>
            <Text className="text-center text-sm">Zen Practice</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Guide Section */}
      <View className="mx-6 mb-8">
        <Text className="text-black text-xl font-bold mb-4">Guide</Text>
        <View className="flex-row flex-wrap justify-between">
          {/* PTE Guide */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToGuide}
          >
            <View className="w-16 h-16 rounded-full bg-teal-100 items-center justify-center mb-2">
              <Compass size={32} color="#374151" />
            </View>
            <Text className="text-center text-sm">PTE Guide</Text>
          </TouchableOpacity>
          {/* Speaking */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToGuide}
          >
            <View className="w-16 h-16 rounded-full bg-teal-100 items-center justify-center mb-2">
                <Headphones size={32} color="#374151" />
            </View>
            <Text className="text-center text-sm">Speaking</Text>
          </TouchableOpacity>
          {/* Writing */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToGuide}
          >
            <View className="w-16 h-16 rounded-full bg-teal-100 items-center justify-center mb-2">
              <Pencil size={32} color="#374151" />
            </View>
            <Text className="text-center text-sm">Writing</Text>
          </TouchableOpacity>
          {/* Reading */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToGuide}
          >
            <View className="w-16 h-16 rounded-full bg-teal-100 items-center justify-center mb-2">
              <BookOpen size={32} color="#374151" />
            </View>
            <Text className="text-center text-sm">Reading</Text>
          </TouchableOpacity>
          {/* Listening */}
          <TouchableOpacity 
            className="w-[30%] items-center mb-6"
            onPress={onNavigateToGuide}
          >
            <View className="w-16 h-16 rounded-full bg-teal-100 items-center justify-center mb-2">
              <Headphones size={32} color="#374151" />
            </View>
            <Text className="text-center text-sm">Listening</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Dropdown */}
      {showSearchDropdown && (
        <SearchDropdown
          onNavigate={handleSearchNavigation}
          onClose={handleSearchClose}
        />
      )}

      {/* Set Target Dialog */}
      <SetTargetDialog
        visible={showSetTargetDialog}
        onClose={() => setShowSetTargetDialog(false)}
        onTargetSet={async () => {
          // Refresh target tracker data
          console.log('HomePage - onTargetSet called, refreshing...');
          setShowSetTargetDialog(false);
          // Wait a bit for dialog to close, then refresh
          setTimeout(async () => {
            await fetchTargetTracker();
          }, 500);
        }}
      />
    </ScrollView>
  );
};

export default HomePage;
