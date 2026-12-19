import React, { useEffect } from 'react';
import { View, Text, Image, SafeAreaView } from 'react-native';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000); // Show splash for 3 seconds

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <SafeAreaView className="flex-1 bg-teal-600">
      <View className="flex-1 justify-center items-center relative">
        {/* Sparkles decoration - Top right area */}
        <View className="absolute top-0 right-[-50px]">
          <Image
            source={require('../assets/sparkels.png')}
            className="w-[400px] h-[400px]"
            resizeMode="contain"
          />
        </View>

        {/* Logo */}
        <View className="items-center">
          <Image 
            source={require('../assets/splashLogo.png')} 
            className="w-[500px] h-[500px]"
            resizeMode="contain"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SplashScreen;
