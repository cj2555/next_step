import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Target, Calendar, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { apiService } from '../lib/apiService';

interface SetTargetDialogProps {
  visible: boolean;
  onClose: () => void;
  onTargetSet: () => void;
}

export const SetTargetDialog: React.FC<SetTargetDialogProps> = ({ 
  visible, 
  onClose, 
  onTargetSet 
}) => {
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [formData, setFormData] = useState({
    exam_date: '',
    overall_target: 90,
    speaking_target: 25,
    writing_target: 25,
    reading_target: 25,
    listening_target: 25,
  });

  const handleSubmit = async () => {
    if (!formData.exam_date) {
      Alert.alert('Error', 'Please select an exam date');
      return;
    }

    if (formData.exam_date <= new Date().toISOString().split('T')[0]) {
      Alert.alert('Error', 'Exam date must be in the future');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.createTargetTracker(formData);
      
      if (response.success) {
        console.log('SetTargetDialog - Target created successfully:', JSON.stringify(response.data));
        Alert.alert('Success', 'Target set successfully!');
        // Reset form first
        setFormData({
          exam_date: '',
          overall_target: 90,
          speaking_target: 25,
          writing_target: 25,
          reading_target: 25,
          listening_target: 25,
        });
        // Close dialog first
        onClose();
        // Trigger refresh callback after a short delay to ensure backend has processed
        setTimeout(() => {
          console.log('SetTargetDialog - Calling onTargetSet callback');
          onTargetSet();
        }, 300);
      }
    } catch (error) {
      console.error('Error setting target:', error);
      Alert.alert('Error', 'Failed to set target. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: field.includes('_target') ? parseInt(value) || 0 : value
    }));
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setSelectedDate(selectedDate);
      const dateString = selectedDate.toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        exam_date: dateString
      }));
    }
  };

  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <View className="flex-row items-center space-x-2">
            <Target size={20} color="#04656D" />
            <Text className="text-lg font-semibold text-gray-900">Set Your PTE Targets</Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-4">
          {/* Exam Date */}
          <View className="mb-4">
            <View className="flex-row items-center mb-2">
              <Calendar size={16} color="#6B7280" />
              <Text className="text-sm font-medium text-gray-700 ml-2">Exam Date</Text>
            </View>
            <TouchableOpacity
              onPress={showDatePickerModal}
              className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
            >
              <Text className={`text-gray-900 ${formData.exam_date ? '' : 'text-gray-500'}`}>
                {formData.exam_date || 'Select exam date'}
              </Text>
              <Calendar size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Overall Target */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Overall Target Score</Text>
            <TextInput
              value={formData.overall_target.toString()}
              onChangeText={(value) => handleInputChange('overall_target', value)}
              placeholder="90"
              className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              keyboardType="numeric"
            />
          </View>

          {/* Section Targets */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-3">Section Targets</Text>
            
            <View className="space-y-3">
              <View>
                <Text className="text-sm text-gray-600 mb-1">Speaking</Text>
                <TextInput
                  value={formData.speaking_target.toString()}
                  onChangeText={(value) => handleInputChange('speaking_target', value)}
                  placeholder="25"
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  keyboardType="numeric"
                />
              </View>
              
              <View>
                <Text className="text-sm text-gray-600 mb-1">Writing</Text>
                <TextInput
                  value={formData.writing_target.toString()}
                  onChangeText={(value) => handleInputChange('writing_target', value)}
                  placeholder="25"
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  keyboardType="numeric"
                />
              </View>
              
              <View>
                <Text className="text-sm text-gray-600 mb-1">Reading</Text>
                <TextInput
                  value={formData.reading_target.toString()}
                  onChangeText={(value) => handleInputChange('reading_target', value)}
                  placeholder="25"
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  keyboardType="numeric"
                />
              </View>
              
              <View>
                <Text className="text-sm text-gray-600 mb-1">Listening</Text>
                <TextInput
                  value={formData.listening_target.toString()}
                  onChangeText={(value) => handleInputChange('listening_target', value)}
                  placeholder="25"
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View className="p-4 border-t border-gray-200">
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 border border-gray-300 rounded-lg py-3"
            >
              <Text className="text-center text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              className="flex-1 rounded-lg py-3"
            >
              <LinearGradient
                colors={['#04656D', '#034a52']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="rounded-lg py-3"
              >
                <View className="flex-row items-center justify-center">
                  {loading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="text-white font-medium text-center">
                      Set Target
                    </Text>
                  )}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}
    </Modal>
  );
};
