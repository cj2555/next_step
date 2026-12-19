import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Mic, MicOff, Play, Square, Trash2 } from 'lucide-react-native';
import { Audio } from 'expo-av';

interface VoiceRecorderProps {
  onRecordingComplete?: (audioUri: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  showPlayback?: boolean;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export const VoiceRecorder = ({ 
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  showPlayback = true,
  className = "",
  size = "default"
}: VoiceRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUri, setRecordedAudioUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  const startRecording = async () => {
    try {
      // Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant microphone permission to record audio.');
        return;
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
      onRecordingStart?.();
      
      console.log('Recording started');
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      
      setRecordedAudioUri(uri);
      setIsRecording(false);
      setRecording(null);
      onRecordingStop?.();
      onRecordingComplete?.(uri);
      
      console.log('Recording stopped and saved to', uri);
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  const playRecording = async () => {
    if (!recordedAudioUri) return;

    try {
      if (sound) {
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: recordedAudioUri },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.error('Failed to play recording:', error);
      Alert.alert('Error', 'Failed to play recording');
    }
  };

  const stopPlayback = async () => {
    if (sound) {
      await sound.stopAsync();
      setIsPlaying(false);
    }
  };

  const deleteRecording = async () => {
    if (sound) {
      await sound.unloadAsync();
      setSound(null);
    }
    setRecordedAudioUri(null);
    setIsPlaying(false);
  };

  const buttonSize = size === "sm" ? "w-12 h-12" : size === "lg" ? "w-20 h-20" : "w-16 h-16";
  const iconSize = size === "sm" ? 16 : size === "lg" ? 32 : 24;

  return (
    <View className={className}>
      <View className="items-center justify-center">
        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          className={`${buttonSize} rounded-full items-center justify-center ${
            isRecording ? 'bg-red-500' : 'bg-teal-600'
          }`}
        >
          {isRecording ? (
            <Square size={iconSize} color="white" />
          ) : (
            <Mic size={iconSize} color="white" />
          )}
        </TouchableOpacity>
      </View>
      
      {/* Audio Playback Section */}
      {showPlayback && recordedAudioUri && (
        <View className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-2 text-gray-900">Your Recording</Text>
          
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={isPlaying ? stopPlayback : playRecording}
              className="flex-row items-center bg-gray-100 rounded-lg px-4 py-2"
            >
              {isPlaying ? (
                <Square size={16} color="#6B7280" />
              ) : (
                <Play size={16} color="#6B7280" />
              )}
              <Text className="text-gray-700 font-medium ml-2">
                {isPlaying ? 'Stop' : 'Play'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={deleteRecording}
              className="flex-row items-center bg-red-100 rounded-lg px-4 py-2"
            >
              <Trash2 size={16} color="#EF4444" />
              <Text className="text-red-600 font-medium ml-2">Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};
