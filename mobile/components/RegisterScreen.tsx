import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';

interface RegisterScreenProps {
  onRegister: () => void;
  onNavigateToLogin: () => void;
  onBack: () => void;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ onRegister, onNavigateToLogin, onBack }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = () => {
    if (!fullName || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    onRegister();
  };

  const handleGoogleRegister = () => {
    Alert.alert('Google Registration', 'Google registration functionality would be implemented here');
  };

  const handleFacebookRegister = () => {
    Alert.alert('Facebook Registration', 'Facebook registration functionality would be implemented here');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 mt-10">
        {/* Header */}
        <View className="flex-row items-center py-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Create new account</Text>
        </View>

        {/* Description */}
        <Text className="text-base text-gray-600 mb-8">
          Begin with creating new free account. This helps you keep your learning way easier.
        </Text>

        {/* Social registration */}
        <View className="mb-6">
          <View className="flex-row space-x-3 mb-4">
            <TouchableOpacity
              onPress={handleGoogleRegister}
              className="flex-1 border border-gray-300 rounded-xl py-4 items-center"
            >
              <Text className="text-gray-700 font-semibold">G</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleFacebookRegister}
              className="flex-1 border border-gray-300 rounded-xl py-4 items-center"
            >
              <Text className="text-gray-700 font-semibold">f</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center mb-4">
            <View className="flex-1 h-px bg-gray-300" />
            <Text className="mx-4 text-gray-500">Or, register with email</Text>
            <View className="flex-1 h-px bg-gray-300" />
          </View>
        </View>

        {/* Registration form */}
        <View className="flex-1">
          {/* Full name input */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Full name</Text>
            <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3">
              <User size={20} color="#6B7280" />
              <TextInput
                className="flex-1 ml-3 text-base"
                placeholder="Type your name"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Email input */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Email address</Text>
            <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3">
              <Mail size={20} color="#6B7280" />
              <TextInput
                className="flex-1 ml-3 text-base"
                placeholder="Type your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Password input */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
            <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3">
              <Lock size={20} color="#6B7280" />
              <TextInput
                className="flex-1 ml-3 text-base"
                placeholder="Type your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={20} color="#6B7280" /> : <Eye size={20} color="#6B7280" />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Sign up button */}
          <TouchableOpacity
            onPress={handleRegister}
            className="bg-teal-600 rounded-xl py-4 items-center mb-6"
          >
            <Text className="text-white text-lg font-semibold">Sign up</Text>
          </TouchableOpacity>

          {/* Login link */}
          <View className="items-center">
            <Text className="text-gray-600">
              Already have an account?{' '}
              <Text className="text-teal-600 font-semibold" onPress={onNavigateToLogin}>
                Login
              </Text>
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View className="pb-4">
          <Text className="text-xs text-gray-500 text-center">
            By using NextStepPte, you agree to the{' '}
            <Text className="text-teal-600">Terms</Text> and{' '}
            <Text className="text-teal-600">Privacy Policy</Text>.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default RegisterScreen;
