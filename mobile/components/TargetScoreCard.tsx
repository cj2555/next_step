import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TargetTrackerData } from './TargetTracker';

interface TargetScoreCardProps {
  targetTracker: TargetTrackerData | null;
  onSetTarget: () => void;
}

const formatNumber = (value?: number | null) => {
  if (value === undefined || value === null) {
    return 0;
  }
  return value;
};

export const TargetScoreCard: React.FC<TargetScoreCardProps> = ({
  targetTracker,
  onSetTarget,
}) => {
  const displayDate = targetTracker?.exam_date
    ? new Date(targetTracker.exam_date).toLocaleDateString()
    : null;

  return (
    <LinearGradient
      colors={['#14B8A6', '#0D9488', '#14B8A6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 16 }}
      className="p-6"
    >
      <View className="flex-row justify-between items-center mb-6">
        <View>
          <Text className="text-white text-xl font-bold">Score</Text>
          {displayDate && (
            <Text className="text-white/60 text-xs mt-1">
              Exam: {displayDate}
            </Text>
          )}
        </View>
        <TouchableOpacity
          className="bg-white/20 rounded-full px-4 py-2"
          onPress={onSetTarget}
        >
          <Text className="text-white text-sm font-medium">Set Exam Target</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-between">
        {[
          {
            label: 'Overall',
            current: targetTracker?.overall_current,
            target: targetTracker?.overall_target,
          },
          {
            label: 'Speaking',
            current: targetTracker?.speaking_current,
            target: targetTracker?.speaking_target,
          },
          {
            label: 'Writing',
            current: targetTracker?.writing_current,
            target: targetTracker?.writing_target,
          },
          {
            label: 'Reading',
            current: targetTracker?.reading_current,
            target: targetTracker?.reading_target,
          },
          {
            label: 'Listening',
            current: targetTracker?.listening_current,
            target: targetTracker?.listening_target,
          },
        ].map((item) => (
          <View key={item.label} className="items-center">
            <Text className="text-white text-2xl font-bold">
              {formatNumber(item.current)}
            </Text>
            <Text className="text-white/80 text-sm">{item.label}</Text>
            {item.target !== undefined && item.target !== null && (
              <Text className="text-white/60 text-xs">
                Target: {item.target}
              </Text>
            )}
          </View>
        ))}
      </View>
    </LinearGradient>
  );
};

