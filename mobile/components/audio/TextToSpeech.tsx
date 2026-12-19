import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, Alert } from 'react-native';
import { Volume2, VolumeX } from 'lucide-react-native';
import * as Speech from 'expo-speech';

interface TextToSpeechProps {
  text: string;
  lang?: string;
  rate?: number;
  autoPlay?: boolean;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export const TextToSpeech = ({ 
  text, 
  lang = 'en-US', 
  rate = 0.8, 
  autoPlay = false,
  className = "",
  size = "default"
}: TextToSpeechProps) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (autoPlay && text) {
      handleSpeak();
    }

    return () => {
      if (isSpeaking) {
        Speech.stop();
        setIsSpeaking(false);
      }
    };
  }, [text, autoPlay]);

  const handleSpeak = async () => {
    if (!text) return;

    try {
      if (isSpeaking) {
        Speech.stop();
        setIsSpeaking(false);
        return;
      }

      setIsSpeaking(true);
      
      await Speech.speak(text, {
        language: lang,
        rate: rate,
        onStart: () => setIsSpeaking(true),
        onDone: () => setIsSpeaking(false),
        onError: () => {
          setIsSpeaking(false);
          Alert.alert('Error', 'Failed to play audio');
        },
        onStopped: () => setIsSpeaking(false),
      });
    } catch (error) {
      console.error('TextToSpeech error:', error);
      setIsSpeaking(false);
      Alert.alert('Error', 'Failed to play audio');
    }
  };

  const iconSize = size === "sm" ? 16 : size === "lg" ? 24 : 20;
  const buttonSize = size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10";

  return (
    <TouchableOpacity
      onPress={handleSpeak}
      className={`${buttonSize} rounded-full items-center justify-center ${
        isSpeaking ? 'bg-teal-100' : 'bg-gray-100'
      } ${className}`}
    >
      {isSpeaking ? (
        <VolumeX size={iconSize} color="#14B8A6" />
      ) : (
        <Volume2 size={iconSize} color="#6B7280" />
      )}
    </TouchableOpacity>
  );
};
