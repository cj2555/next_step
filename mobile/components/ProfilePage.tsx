import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Image, ActivityIndicator, Switch, Linking, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, ChevronRight, Crown, BookOpen, Bell, LogOut } from 'lucide-react-native';
import { apiService, utils } from '../lib';
import ProfileUpdateDialog from './ProfileUpdateDialog';

interface ProfilePageProps {
  onLogout?: () => void;
  onNavigateToVocabularyBooks?: () => void;
  onNavigateToStudy?: () => void;
}

interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
}

const ProfilePage = ({ onLogout, onNavigateToVocabularyBooks, onNavigateToStudy }: ProfilePageProps) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showProfileDialog, setShowProfileDialog] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getCurrentUser();
      setUserData(response.data);
      
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Failed to load user data');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            if (onLogout) {
              onLogout();
            }
          },
        },
      ]
    );
  };

  const handleProfileUpdated = (updatedUser: any) => {
    setUserData(updatedUser);
    setShowProfileDialog(false);
  };

  const handleProfileInfoPress = () => {
    setShowProfileDialog(true);
  };

  const handleVocabBooksPress = () => {
    if (onNavigateToVocabularyBooks) {
      onNavigateToVocabularyBooks();
    }
  };

  const handleStudyHubPress = () => {
    if (onNavigateToStudy) {
      onNavigateToStudy();
    }
  };

  const handleHelpPress = async () => {
    const url = 'https://nextsteppte.com/faqs/';
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening help URL:', error);
      Alert.alert('Error', 'Could not open help page');
    }
  };

  const handleContactUsPress = async () => {
    const url = 'https://nextsteppte.com/contact-us/';
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening contact URL:', error);
      Alert.alert('Error', 'Could not open contact page');
    }
  };

  const handleAboutPress = async () => {
    const url = 'https://nextsteppte.com/about-us/';
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening about URL:', error);
      Alert.alert('Error', 'Could not open about page');
    }
  };

  const handleShareAppPress = async () => {
    const url = 'https://nextsteppte.com/';
    try {
      await Share.share({
        message: `Check out Next Step PTE - Your PTE preparation companion! ${url}`,
        url: url,
        title: 'Next Step PTE',
      });
    } catch (error) {
      console.error('Error sharing app:', error);
      Alert.alert('Error', 'Could not share app');
    }
  };

  const handlePrivacyPolicyPress = async () => {
    const url = 'https://nextsteppte.com/';
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening privacy policy URL:', error);
      Alert.alert('Error', 'Could not open privacy policy page');
    }
  };

  const handleTermsOfUsePress = async () => {
    const url = 'https://nextsteppte.com/';
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening terms of use URL:', error);
      Alert.alert('Error', 'Could not open terms of use page');
    }
  };

  const menuItems = [
    { title: 'Profile information', hasArrow: true, onPress: handleProfileInfoPress },
    { title: 'Vocab Books', hasArrow: true, onPress: handleVocabBooksPress },
    { title: 'Help (Q & A)', hasArrow: true, onPress: handleHelpPress },
    { title: 'Contact Us', hasArrow: true, onPress: handleContactUsPress },
    { title: 'About Next Step PTE', hasArrow: true, onPress: handleAboutPress },
    { title: 'Share App', hasArrow: true, onPress: handleShareAppPress },
    { title: 'Privacy Policy', hasArrow: true, onPress: handlePrivacyPolicyPress },
    { title: 'Terms of Use', hasArrow: true, onPress: handleTermsOfUsePress },
    { title: 'Push notification', hasArrow: false, isToggle: true },
    { title: 'Logout', hasArrow: false, isLogout: true },
  ];

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#14B8A6" />
        <Text className="text-gray-600 mt-4">Loading profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-white justify-center items-center px-6">
        <Text className="text-red-600 text-center mb-4">{error}</Text>
        <TouchableOpacity 
          onPress={fetchUserData}
          className="bg-red-100 rounded-lg px-4 py-2"
        >
          <Text className="text-red-600 font-medium">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 mt-12 border-b border-gray-200">
        <TouchableOpacity className="flex-row items-center">
          <ArrowLeft size={24} color="#374151" />
          <Text className="ml-2 text-lg font-semibold text-gray-800">Profile</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1">
        {/* User Profile Card */}
        <View className="mx-6 mt-6 mb-4">
          <LinearGradient
            colors={['#14B8A6', '#0D9488', '#14B8A6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 8 }}
            className="p-6 flex-row items-center"
          >
            <View className="flex-1">
              <Text className="text-white text-2xl font-bold mb-1">Hi {userData?.name || 'User'}</Text>
              <Text className="text-white text-sm opacity-90">{userData?.email || 'user@example.com'}</Text>
            </View>
            <View className="w-16 h-16 bg-gray-200 rounded-full items-center justify-center overflow-hidden">
              <Image 
                source={require('../assets/profilepic.png')}
                className="w-16 h-16 rounded-full"
              />
            </View>
          </LinearGradient>
        </View>

        {/* Feature Cards */}
        <View className="mx-6 mb-6">
          <View className="flex-row">
            {/* VIP Center Card */}
            <View className="flex-1 bg-gray-100 rounded-lg p-4 mr-3">
              <View className="flex-row items-center">
                <Text className="text-2xl mr-3">👑</Text>
                <View className="flex-1">
                  <Text className="text-black font-semibold">VIP Center</Text>
                  <Text className="text-gray-500 text-sm">Upgrade Now</Text>
                </View>
              </View>
            </View>

            {/* Study Hub Card */}
            <TouchableOpacity 
              className="flex-1 bg-gray-100 rounded-lg p-4 ml-3"
              onPress={handleStudyHubPress}
            >
              <View className="flex-row items-center">
                <Text className="text-2xl mr-3">📖🔍</Text>
                <View className="flex-1">
                  <Text className="text-black font-semibold">Study Hub</Text>
                  <Text className="text-gray-500 text-sm">AI Study Tips</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* My Courses Card */}
        <View className="mx-6 mb-6">
          <LinearGradient
            colors={['#14B8A6', '#0D9488', '#14B8A6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 8 }}
            className="p-4 flex-row items-center"
          >
            <Text className="text-2xl mr-4">📖</Text>
            <View className="flex-1">
              <Text className="text-white font-semibold">My Courses</Text>
              <Text className="text-white text-sm opacity-90">View or Purchase courses</Text>
            </View>
            <ChevronRight size={20} color="white" />
          </LinearGradient>
        </View>

        {/* Menu Items */}
        <View className="mx-6">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`py-4 flex-row items-center justify-between ${
                index < menuItems.length - 1 ? 'border-b border-gray-200' : ''
              }`}
              onPress={item.isLogout ? handleLogout : item.onPress || (() => console.log(`${item.title} pressed`))}
            >
              <Text className={`flex-1 ${item.isLogout ? 'text-red-600' : 'text-black'}`}>
                {item.title}
              </Text>
              {item.isToggle ? (
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#E5E7EB', true: '#14B8A6' }}
                  thumbColor={notificationsEnabled ? '#FFFFFF' : '#FFFFFF'}
                />
              ) : item.hasArrow ? (
                <ChevronRight size={20} color="#9CA3AF" />
              ) : null}
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View className="mx-6 py-6 items-center">
          <Text className="text-gray-500 text-sm">
            Made ❤️ by <Text className="font-bold">HEYY ALI</Text>
          </Text>
        </View>
      </ScrollView>

      {/* Profile Update Dialog */}
      <ProfileUpdateDialog
        visible={showProfileDialog}
        onClose={() => setShowProfileDialog(false)}
        userData={userData || { id: 0, name: '', email: '', role: '', is_active: false }}
        onProfileUpdated={handleProfileUpdated}
      />
    </View>
  );
};

export default ProfilePage;