import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Image } from 'react-native';

interface OnboardingScreenProps {
  onStartLearning: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onStartLearning }) => {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 relative">
        {/* Background decorative shape */}
        <View className="absolute top-0 right-0 w-80 h-96 bg-teal-600 rounded-bl-full opacity-20" />
        
        {/* Main content */}
        <View className="flex-1 px-6 pt-12">
          {/* Image section */}
          <View className="items-center mb-8">
            <View className="w-80 h-[38rem] rounded-3xl overflow-hidden mb-6">
              <Image 
                source={require('../assets/getstarted_woman.png')}
                className="w-full h-full"
                resizeMode="cover"
              />
            </View>
          </View>

          {/* Text content */}
          <View className="px-4">
            <Text className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
              Start learning anywhere, and build your bright career.
            </Text>
            
            <Text className="text-lg text-gray-600 mb-6">
              Practice PTE Academic & PTE Core with AI Scorings for FREE
            </Text>
            
            {/* Decorative squiggle */}
            <View className="mb-8">
              <View className="w-16 h-1 bg-teal-600 rounded-full" />
            </View>
          </View>
        </View>

        {/* Bottom button */}
        <View className="px-6 pb-8">
          <TouchableOpacity
            onPress={onStartLearning}
            className="bg-teal-600 rounded-2xl py-4 items-center"
          >
            <Text className="text-white text-lg font-semibold">Start Learning</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default OnboardingScreen;
