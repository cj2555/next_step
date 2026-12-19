import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator, ScrollView, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, User, Shield, CheckCircle } from 'lucide-react-native';
import { apiService, storageUtils, utils } from '../lib';

interface LoginScreenProps {
  onLogin: () => void;
  onNavigateToRegister: () => void;
  onBack: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onNavigateToRegister, onBack }) => {
  const [email, setEmail] = useState('john.smith@student.com');
  const [password, setPassword] = useState('Abcd@1234');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      
      // Call the login API
      const response = await apiService.login(email, password);

      // Store the token
      await storageUtils.setToken(response.data.token);
      
      // Show success message
      utils.showSuccess('Login successful!');
      
      // Call the onLogin callback to navigate
      onLogin();
      
    } catch (error) {
      console.error('Login error:', error);
      utils.handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert('Google Login', 'Google login functionality would be implemented here');
  };

  const handleFacebookLogin = () => {
    Alert.alert('Facebook Login', 'Facebook login functionality would be implemented here');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 pt-10">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header with gradient background */}
        <LinearGradient
          colors={['#14B8A6', '#0D9488', '#14B8A6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-6 pt-12 pb-8"
        >
          <View className="flex-row items-center mb-6">
            <TouchableOpacity 
              onPress={onBack} 
              className="w-10 h-10 rounded-full bg-white/20 items-center justify-center mr-4"
            >
              <ArrowLeft size={20} color="white" />
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-2xl font-bold text-white">Welcome Back</Text>
              <Text className="text-teal-100 text-base">Sign in to continue your journey</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Main content */}
        <View className="flex-1 px-6 -mt-4">
          {/* Login card */}
          <View className="bg-white rounded-2xl shadow-lg shadow-gray-200 p-6 mb-6">
            <View className="items-center mb-6">
              <View className="w-16 h-16 bg-teal-100 rounded-full items-center justify-center mb-3">
                <User size={32} color="#14B8A6" />
              </View>
              <Text className="text-xl font-bold text-gray-900">Sign In</Text>
              <Text className="text-gray-600 text-center mt-1">
                Enter your credentials to access your account
              </Text>
            </View>

            {/* Email input */}
            <View className="mb-5">
              <Text className="text-sm font-semibold text-gray-700 mb-3">Email Address</Text>
              <View className="flex-row items-center bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-4 focus:border-teal-500">
                <Mail size={20} color="#6B7280" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="Enter your email address"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password input */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">Password</Text>
              <View className="flex-row items-center bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-4">
                <Lock size={20} color="#6B7280" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="Enter your password"
                  placeholderTextColor="#9CA3AF"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  className="p-1"
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Login button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              className={`${
                loading ? 'bg-teal-400' : 'bg-teal-600'
              } rounded-xl py-4 items-center mb-6 shadow-lg shadow-teal-200`}
            >
              {loading ? (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-white text-lg font-bold ml-3">Signing In...</Text>
                </View>
              ) : (
                <Text className="text-white text-lg font-bold">Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Social login */}
          <View className="mb-6">
            <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-gray-200" />
              <Text className="mx-4 text-gray-500 font-medium">Or continue with</Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>

            <View className="flex-row space-x-4">
              <TouchableOpacity
                onPress={handleGoogleLogin}
                className="flex-1 border-2 border-gray-200 rounded-xl py-4 items-center bg-white shadow-sm"
              >
                <Text className="text-gray-700 font-bold text-lg">G</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleFacebookLogin}
                className="flex-1 border-2 border-gray-200 rounded-xl py-4 items-center bg-white shadow-sm"
              >
                <Text className="text-gray-700 font-bold text-lg">f</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Register link */}
          <View className="items-center mb-6">
            <Text className="text-gray-600 text-center">
              Don't have an account?{' '}
              <Text className="text-teal-600 font-bold" onPress={onNavigateToRegister}>
                Create one now
              </Text>
            </Text>
          </View>

          {/* Security features */}
          <View className="bg-teal-50 rounded-xl p-4 mb-6">
            <View className="flex-row items-center mb-2">
              <Shield size={16} color="#14B8A6" />
              <Text className="text-teal-800 font-semibold ml-2 text-sm">Secure Login</Text>
            </View>
            <View className="flex-row items-center">
              <CheckCircle size={14} color="#14B8A6" />
              <Text className="text-teal-700 text-xs ml-2">Your data is encrypted and secure</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View className="px-6 pb-8">
          <Text className="text-xs text-gray-500 text-center leading-relaxed">
            By signing in, you agree to our{' '}
            <Text className="text-teal-600 font-semibold">Terms of Service</Text> and{' '}
            <Text className="text-teal-600 font-semibold">Privacy Policy</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;
