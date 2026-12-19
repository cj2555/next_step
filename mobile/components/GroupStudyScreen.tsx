import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Alert, Clipboard } from 'react-native';
import { ArrowLeft, Copy, MessageCircle, Users, Share2 } from 'lucide-react-native';

interface GroupStudyScreenProps {
  onBack: () => void;
}

const GroupStudyScreen: React.FC<GroupStudyScreenProps> = ({ onBack }) => {
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const telegramLink = 'https://t.me/nextsteppte_group';
  const whatsappLink = 'https://chat.whatsapp.com/nextsteppte_group';

  const copyToClipboard = async (link: string, platform: string) => {
    try {
      await Clipboard.setString(link);
      setCopiedLink(platform);
      Alert.alert('Copied!', `${platform} link copied to clipboard`);
      
      // Reset copied state after 2 seconds
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (error) {
      Alert.alert('Error', 'Failed to copy link');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 mt-12 border-b border-gray-200">
        <TouchableOpacity onPress={onBack} className="flex-row items-center">
          <ArrowLeft size={24} color="#374151" />
          <Text className="ml-2 text-lg font-semibold text-gray-800">Group Study</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 py-6">
        {/* Welcome Section */}
        <View className="mb-8">
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-full bg-blue-100 items-center justify-center mr-4">
              <Users size={24} color="#3B82F6" />
            </View>
            <Text className="text-2xl font-bold text-gray-800">Join Our Study Group</Text>
          </View>
          
          <Text className="text-gray-600 text-base leading-6">
            Connect with fellow PTE test takers and enhance your preparation through collaborative learning.
          </Text>
        </View>

        {/* What We Do Section */}
        <View className="mb-8">
          <Text className="text-xl font-bold text-gray-800 mb-4">In the group, we will:</Text>
          
          <View className="space-y-4">
            <View className="flex-row items-start">
              <View className="w-6 h-6 rounded-full bg-green-100 items-center justify-center mr-3 mt-1">
                <Text className="text-green-600 font-bold text-sm">1</Text>
              </View>
              <Text className="flex-1 text-gray-700 text-base leading-6">
                Share and discuss PTE study tips
              </Text>
            </View>
            
            <View className="flex-row items-start">
              <View className="w-6 h-6 rounded-full bg-green-100 items-center justify-center mr-3 mt-1">
                <Text className="text-green-600 font-bold text-sm">2</Text>
              </View>
              <Text className="flex-1 text-gray-700 text-base leading-6">
                Learn from peer test takers
              </Text>
            </View>
            
            <View className="flex-row items-start">
              <View className="w-6 h-6 rounded-full bg-green-100 items-center justify-center mr-3 mt-1">
                <Text className="text-green-600 font-bold text-sm">3</Text>
              </View>
              <Text className="flex-1 text-gray-700 text-base leading-6">
                Discuss the latest trends in PTE exam
              </Text>
            </View>
          </View>
        </View>

        {/* How to Join Section */}
        <View className="mb-8">
          <Text className="text-xl font-bold text-gray-800 mb-4">How to join?</Text>
          <Text className="text-gray-600 text-base mb-6">
            Copy the link below and open it in the browser: (Long press to copy link)
          </Text>

          {/* Telegram Link */}
          <View className="bg-gray-50 rounded-lg p-4 mb-4">
            <View className="flex-row items-center mb-2">
              <MessageCircle size={20} color="#0088CC" />
              <Text className="ml-2 font-semibold text-gray-800">Telegram:</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-blue-600 text-sm mr-2" numberOfLines={1}>
                {telegramLink}
              </Text>
              <TouchableOpacity
                onPress={() => copyToClipboard(telegramLink, 'Telegram')}
                className={`px-3 py-2 rounded-lg ${
                  copiedLink === 'Telegram' ? 'bg-green-100' : 'bg-blue-100'
                }`}
              >
                <View className="flex-row items-center">
                  <Copy size={16} color={copiedLink === 'Telegram' ? '#10B981' : '#3B82F6'} />
                  <Text className={`ml-1 text-sm font-medium ${
                    copiedLink === 'Telegram' ? 'text-green-600' : 'text-blue-600'
                  }`}>
                    {copiedLink === 'Telegram' ? 'Copied!' : 'Copy'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* WhatsApp Link */}
          <View className="bg-gray-50 rounded-lg p-4">
            <View className="flex-row items-center mb-2">
              <MessageCircle size={20} color="#25D366" />
              <Text className="ml-2 font-semibold text-gray-800">WhatsApp:</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-green-600 text-sm mr-2" numberOfLines={1}>
                {whatsappLink}
              </Text>
              <TouchableOpacity
                onPress={() => copyToClipboard(whatsappLink, 'WhatsApp')}
                className={`px-3 py-2 rounded-lg ${
                  copiedLink === 'WhatsApp' ? 'bg-green-100' : 'bg-green-100'
                }`}
              >
                <View className="flex-row items-center">
                  <Copy size={16} color={copiedLink === 'WhatsApp' ? '#10B981' : '#25D366'} />
                  <Text className={`ml-1 text-sm font-medium ${
                    copiedLink === 'WhatsApp' ? 'text-green-600' : 'text-green-600'
                  }`}>
                    {copiedLink === 'WhatsApp' ? 'Copied!' : 'Copy'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Benefits Section */}
        <View className="bg-blue-50 rounded-lg p-6 mb-6">
          <Text className="text-lg font-bold text-gray-800 mb-4">Why Join Our Group?</Text>
          <View className="space-y-3">
            <View className="flex-row items-center">
              <View className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
              <Text className="text-gray-700">Get instant help with difficult questions</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
              <Text className="text-gray-700">Share study materials and resources</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
              <Text className="text-gray-700">Stay motivated with peer support</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
              <Text className="text-gray-700">Get updates on exam changes and tips</Text>
            </View>
          </View>
        </View>

        {/* Call to Action */}
        <View className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6">
          <Text className="text-white text-lg font-bold mb-2">Ready to Start Learning Together?</Text>
          <Text className="text-blue-100 text-base mb-4">
            Join our community of successful PTE test takers and accelerate your preparation journey.
          </Text>
          <TouchableOpacity className="bg-white rounded-lg py-3 px-6">
            <Text className="text-blue-600 font-semibold text-center">Join Now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default GroupStudyScreen;
