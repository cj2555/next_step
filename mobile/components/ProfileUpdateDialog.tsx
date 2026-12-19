import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X, Eye, EyeOff } from 'lucide-react-native';
import { apiService } from '../lib';

interface ProfileUpdateDialogProps {
  visible: boolean;
  onClose: () => void;
  userData: {
    id: number;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
  };
  onProfileUpdated: (updatedUser: any) => void;
}

const ProfileUpdateDialog: React.FC<ProfileUpdateDialogProps> = ({
  visible,
  onClose,
  userData,
  onProfileUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [loading, setLoading] = useState(false);
  
  // Profile fields
  const [name, setName] = useState(userData.name);
  
  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Update form fields when userData changes
  useEffect(() => {
    setName(userData.name);
  }, [userData]);


  const handleProfileUpdate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (name === userData.name) {
      Alert.alert('Info', 'No changes to update');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.updateProfile({
        name: name.trim(),
      });

      if (response.success) {
        onProfileUpdated(response.user);
        Alert.alert('Success', 'Profile updated successfully');
        onClose();
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.updatePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      if (response.success) {
        Alert.alert('Success', 'Password updated successfully');
        // Clear password fields
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        onClose();
      }
    } catch (error: any) {
      console.error('Error updating password:', error);
      Alert.alert('Error', error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName(userData.name);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setActiveTab('profile');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 bg-white"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <Text className="text-xl font-bold text-gray-900">Update Profile</Text>
          <TouchableOpacity onPress={handleClose} className="p-2">
            <X size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View className="flex-row border-b border-gray-200">
          <TouchableOpacity
            className={`flex-1 py-4 px-6 ${
              activeTab === 'profile' ? 'border-b-2 border-teal-500' : ''
            }`}
            onPress={() => setActiveTab('profile')}
          >
            <Text
              className={`text-center font-medium ${
                activeTab === 'profile' ? 'text-teal-600' : 'text-gray-500'
              }`}
            >
              Profile Info
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`flex-1 py-4 px-6 ${
              activeTab === 'password' ? 'border-b-2 border-teal-500' : ''
            }`}
            onPress={() => setActiveTab('password')}
          >
            <Text
              className={`text-center font-medium ${
                activeTab === 'password' ? 'text-teal-600' : 'text-gray-500'
              }`}
            >
              Password
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6">
          {activeTab === 'profile' ? (
            <View className="space-y-6">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  autoCapitalize="words"
                />
              </View>

              <TouchableOpacity
                onPress={handleProfileUpdate}
                disabled={loading}
                className="bg-teal-500 rounded-lg py-4 px-6 mt-6"
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white text-center font-semibold text-lg">
                    Update Name
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-6">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Current Password</Text>
                <View className="relative">
                  <TextInput
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Enter current password"
                    secureTextEntry={!showCurrentPassword}
                    className="border border-gray-300 rounded-lg px-4 py-3 pr-12 text-gray-900"
                  />
                  <TouchableOpacity
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-3"
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={20} color="#6B7280" />
                    ) : (
                      <Eye size={20} color="#6B7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">New Password</Text>
                <View className="relative">
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new password"
                    secureTextEntry={!showNewPassword}
                    className="border border-gray-300 rounded-lg px-4 py-3 pr-12 text-gray-900"
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-3"
                  >
                    {showNewPassword ? (
                      <EyeOff size={20} color="#6B7280" />
                    ) : (
                      <Eye size={20} color="#6B7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Confirm New Password</Text>
                <View className="relative">
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    secureTextEntry={!showConfirmPassword}
                    className="border border-gray-300 rounded-lg px-4 py-3 pr-12 text-gray-900"
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} color="#6B7280" />
                    ) : (
                      <Eye size={20} color="#6B7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                onPress={handlePasswordUpdate}
                disabled={loading}
                className="bg-teal-500 rounded-lg py-4 px-6 mt-6"
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white text-center font-semibold text-lg">
                    Update Password
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ProfileUpdateDialog;
