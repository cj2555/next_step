import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Home, BookOpen, MessageSquare, User } from 'lucide-react-native';
import HomePage from './HomePage';
import StudyPage from './StudyPage';
import CommunityPage from './CommunityPage';
import ProfilePage from './ProfilePage';

interface AuthenticatedLayoutProps {
  onLogout?: () => void;
}

const AuthenticatedLayout = ({ onLogout }: AuthenticatedLayoutProps) => {
  const [activeTab, setActiveTab] = useState('Home');

  const renderContent = () => {
    switch (activeTab) {
      case 'Home':
        return <HomePage />;
      case 'Study':
        return <StudyPage />;
      case 'Community':
        return <CommunityPage />;
      case 'Profile':
        return <ProfilePage onLogout={onLogout} onNavigateToStudy={() => setActiveTab('Study')} />;
      default:
        return <HomePage />;
    }
  };

  const navigationItems = [
    { id: 'Home', label: 'Home', icon: Home },
    { id: 'Study', label: 'Study', icon: BookOpen },
    { id: 'Community', label: 'Community', icon: MessageSquare },
    { id: 'Profile', label: 'Profile', icon: User },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Main Content */}
      <View className="flex-1">
        {renderContent()}
      </View>

      {/* Bottom Navigation */}
      <View className="bg-white border-t border-gray-200 px-6 py-4 pb-8">
        <View className="flex-row justify-between items-center">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                className="items-center"
                onPress={() => setActiveTab(item.id)}
              >
                <View className="w-8 h-8 mb-1">
                  <IconComponent 
                    size={24} 
                    color={activeTab === item.id ? '#14B8A6' : '#6B7280'} 
                  />
                </View>
                <Text
                  className={`text-xs font-medium ${
                    activeTab === item.id ? 'text-teal-500' : 'text-gray-500'
                  }`}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AuthenticatedLayout;
