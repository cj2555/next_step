import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, SafeAreaView } from 'react-native';
import { ChevronRight, ChevronDown, BookOpen, MessageCircle, PenTool, Eye, Headphones } from 'lucide-react-native';
import { apiService } from '../lib';

interface GuideScreenProps {
  onNavigateToTopic: (topicNumber: number, title: string) => void;
}

const GuideScreen: React.FC<GuideScreenProps> = ({ onNavigateToTopic }) => {
  const [expandedSections, setExpandedSections] = useState<string[]>(['pte-guide']);
  const [loading, setLoading] = useState(false);

  const guideSections = [
    {
      id: 'pte-guide',
      title: 'PTE Guide',
      icon: BookOpen,
      content: {
        title: 'PTE Academic Guide',
        description: 'Complete guide to PTE Academic test format, scoring, and preparation strategies.'
      }
    },
    {
      id: 'speaking',
      title: 'Speaking Guide',
      icon: MessageCircle,
      content: {
        title: 'Speaking Skills',
        description: 'Master PTE Speaking tasks with expert tips and practice strategies.',
        topics: [
          { title: 'Speaking Skills', number: 1 },
          { title: 'How to tune your microphone', number: 2 },
          { title: 'Read Aloud', number: 3 },
          { title: 'Repeat Sentence', number: 4 },
          { title: 'Describe Image', number: 5 },
          { title: 'Retell Lecture', number: 6 },
          { title: 'Respond to a Situation (Core)', number: 7 },
          { title: 'Answer Short Question', number: 8 },
          { title: 'PTE Speaking Courses', number: 9 },
          { title: 'PTE Speaking Classes', number: 10 }
        ]
      }
    },
    {
      id: 'writing',
      title: 'Writing Guide',
      icon: PenTool,
      content: {
        title: 'Writing Skills',
        description: 'Excel in PTE Writing tasks with comprehensive guides and practice materials.',
        topics: [
          { title: 'Writing Skills', number: 1 },
          { title: 'Summarize Written Text', number: 2 },
          { title: 'Write Essay', number: 3 },
          { title: 'Summarize Written Text (Core)', number: 4 },
          { title: 'Write Email (Core)', number: 5 },
          { title: 'PTE Writing Courses', number: 6 },
          { title: 'PTE Writing Classes', number: 7 }
        ]
      }
    },
    {
      id: 'reading',
      title: 'Reading Guide',
      icon: Eye,
      content: {
        title: 'Reading Skills',
        description: 'Improve your PTE Reading performance with targeted strategies and practice.',
        topics: [
          { title: 'Reading Skills', number: 1 },
          { title: 'Fill in Blank Dropdown', number: 2 },
          { title: 'Multiple Choice (Multiple)', number: 3 },
          { title: 'Re-order Paragraphs', number: 4 },
          { title: 'Fill in Blank (D & D)', number: 5 },
          { title: 'Multiple Choice (Single)', number: 6 },
          { title: 'PTE Reading Courses', number: 7 },
          { title: 'PTE Reading Classes', number: 8 }
        ]
      }
    },
    {
      id: 'listening',
      title: 'Listening Guide',
      icon: Headphones,
      content: {
        title: 'Listening Skills',
        description: 'Enhance your PTE Listening abilities with proven techniques and practice exercises.',
        topics: [
          { title: 'Listening Skills', number: 1 },
          { title: 'Summarize Spoken Text', number: 2 },
          { title: 'Summarize Spoken Text (Core)', number: 3 },
          { title: 'Multiple Choice (Multiple)', number: 4 },
          { title: 'Fill in Blank', number: 5 },
          { title: 'Highlight Correct Summary', number: 6 },
          { title: 'Multiple Choice (Single)', number: 7 },
          { title: 'Select Missing Word', number: 8 },
          { title: 'Highlight Incorrect Words', number: 9 },
          { title: 'Write From Dictation', number: 10 },
          { title: 'PTE Listening Courses', number: 11 },
          { title: 'PTE Listening Classes', number: 12 }
        ]
      }
    }
  ];

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleTopicClick = (topicNumber: number, title: string) => {
    onNavigateToTopic(topicNumber, title);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 pt-12 ">
        <View className="bg-white px-6 py-4 border-b border-gray-200">
          <Text className="text-2xl font-bold text-gray-900">Study Guide</Text>
          <Text className="text-gray-600 mt-1">Comprehensive PTE preparation guides</Text>
        </View>

        <ScrollView className="flex-1 px-4 pt-12 pb-6">
          {guideSections.map((section) => (
            <View key={section.id} className="mb-4">
              <TouchableOpacity
                onPress={() => toggleSection(section.id)}
                className="bg-white rounded-lg p-4 shadow-sm border border-gray-200"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <section.icon size={24} color="#10B981" />
                    <Text className="text-lg font-semibold text-gray-900 ml-3">
                      {section.title}
                    </Text>
                  </View>
                  {section.content.topics ? (
                    expandedSections.includes(section.id) ? (
                      <ChevronDown size={20} color="#6B7280" />
                    ) : (
                      <ChevronRight size={20} color="#6B7280" />
                    )
                  ) : (
                    <ChevronRight size={20} color="#6B7280" />
                  )}
                </View>
              </TouchableOpacity>

              {/* Topics */}
              {section.content.topics && expandedSections.includes(section.id) && (
                <View className="mt-2 ml-4 space-y-1">
                  {section.content.topics.map((topic, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleTopicClick(topic.number, topic.title)}
                      className="bg-gray-50 rounded-lg p-3 mb-1"
                    >
                      <View className="flex-row items-center">
                        <View className="w-2 h-2 bg-gray-400 rounded-full mr-3" />
                        <Text className="font-medium text-gray-500 mr-2">#{topic.number}</Text>
                        <Text className="text-gray-700 flex-1">{topic.title}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default GuideScreen;
