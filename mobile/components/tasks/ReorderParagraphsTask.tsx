import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { CheckCircle, AlertCircle, FileText, RotateCcw, Check, X, ArrowUp, ArrowDown } from 'lucide-react-native';

interface ReorderParagraphsTaskProps {
  taskContent: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

interface Paragraph {
  id: string;
  content: string;
  isCorrect?: boolean;
  source?: 'left' | 'right';
}

export const ReorderParagraphsTask = ({ 
  taskContent, 
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: ReorderParagraphsTaskProps) => {
  const [leftPanel, setLeftPanel] = useState<Paragraph[]>([]);
  const [rightPanel, setRightPanel] = useState<Paragraph[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [draggedItem, setDraggedItem] = useState<Paragraph | null>(null);

  // Initialize panels with shuffled paragraphs
  useEffect(() => {
    if (answerOptions) {
      const paragraphs: Paragraph[] = Object.entries(answerOptions).map(([key, value]) => ({
        id: key,
        content: value
      }));
      
      // Shuffle the paragraphs for the left panel
      const shuffled = [...paragraphs].sort(() => Math.random() - 0.5);
      setLeftPanel(shuffled);
      setRightPanel([]);
    }
  }, [answerOptions]);

  const handleMoveToRight = (paragraph: Paragraph) => {
    setLeftPanel(prev => prev.filter(p => p.id !== paragraph.id));
    setRightPanel(prev => [...prev, { ...paragraph, source: 'right' }]);
  };

  const handleMoveToLeft = (paragraph: Paragraph) => {
    setRightPanel(prev => prev.filter(p => p.id !== paragraph.id));
    setLeftPanel(prev => [...prev, { ...paragraph, source: 'left' }]);
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      setRightPanel(prev => {
        const newPanel = [...prev];
        [newPanel[index - 1], newPanel[index]] = [newPanel[index], newPanel[index - 1]];
        return newPanel;
      });
    }
  };

  const handleMoveDown = (index: number) => {
    setRightPanel(prev => {
      if (index < prev.length - 1) {
        const newPanel = [...prev];
        [newPanel[index], newPanel[index + 1]] = [newPanel[index + 1], newPanel[index]];
        return newPanel;
      }
      return prev;
    });
  };

  const handleSubmit = () => {
    const order = rightPanel.map(p => p.id).join(',');
    setIsSubmitted(true);
    onAnswerSubmit?.(order);
  };

  const handleReset = () => {
    if (answerOptions) {
      const paragraphs: Paragraph[] = Object.entries(answerOptions).map(([key, value]) => ({
        id: key,
        content: value
      }));
      
      const shuffled = [...paragraphs].sort(() => Math.random() - 0.5);
      setLeftPanel(shuffled);
      setRightPanel([]);
      setIsSubmitted(false);
      setShowAnswers(false);
    }
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    setShowAnswers(true);
  };

  const renderParagraphs = (paragraphs: Paragraph[], isLeftPanel: boolean) => {
    return (
      <View className="space-y-2">
        {paragraphs.map((paragraph, index) => (
          <View key={paragraph.id} className="p-3 bg-white rounded-lg border border-gray-200">
            <View className="flex flex-row items-start justify-between">
              <View className="flex-1">
                <Text className="text-sm text-gray-900 leading-relaxed">{paragraph.content}</Text>
              </View>
              
              <View className="flex flex-row items-center ml-2">
                {isLeftPanel ? (
                  <TouchableOpacity
                    onPress={() => handleMoveToRight(paragraph)}
                    className="p-2 bg-blue-600 rounded-lg"
                  >
                    <ArrowUp size={16} color="white" />
                  </TouchableOpacity>
                ) : (
                  <View className="flex flex-row items-center space-x-1">
                    <TouchableOpacity
                      onPress={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className={`p-1 rounded ${
                        index === 0 ? 'bg-gray-300' : 'bg-gray-600'
                      }`}
                    >
                      <ArrowUp size={14} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleMoveDown(index)}
                      disabled={index === paragraphs.length - 1}
                      className={`p-1 rounded ${
                        index === paragraphs.length - 1 ? 'bg-gray-300' : 'bg-gray-600'
                      }`}
                    >
                      <ArrowDown size={14} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleMoveToLeft(paragraph)}
                      className="p-2 bg-red-600 rounded-lg ml-1"
                    >
                      <X size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View className="mt-4 space-y-6">
      {/* Task Instructions */}
      {!hideInstructions && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Text className="font-medium mb-2 text-blue-900">Task Instructions</Text>
          <Text className="text-blue-800 leading-relaxed">
            Read the paragraphs and arrange them in the correct order by moving them from the left panel to the right panel.
          </Text>
        </View>
      )}

      {/* Two Panel Layout */}
      <View className="flex flex-row space-x-4">
        {/* Left Panel - Available Paragraphs */}
        <View className="flex-1">
          <View className="p-4 bg-white rounded-lg border border-gray-200">
            <View className="flex flex-row items-center mb-4">
              <FileText size={20} color="#6b7280" />
              <Text className="font-medium text-gray-900 ml-2">Available Paragraphs</Text>
            </View>
            
            {leftPanel.length > 0 ? (
              renderParagraphs(leftPanel, true)
            ) : (
              <View className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <Text className="text-center text-gray-500 italic">All paragraphs have been moved</Text>
              </View>
            )}
          </View>
        </View>

        {/* Right Panel - Ordered Paragraphs */}
        <View className="flex-1">
          <View className="p-4 bg-white rounded-lg border border-gray-200">
            <View className="flex flex-row items-center mb-4">
              <CheckCircle size={20} color="#6b7280" />
              <Text className="font-medium text-gray-900 ml-2">Correct Order</Text>
            </View>
            
            {rightPanel.length > 0 ? (
              <View className="space-y-2">
                {rightPanel.map((paragraph, index) => (
                  <View key={paragraph.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <View className="flex flex-row items-start justify-between">
                      <View className="flex-1">
                        <View className="flex flex-row items-center mb-2">
                          <View className="w-6 h-6 bg-green-600 rounded-full items-center justify-center mr-2">
                            <Text className="text-white font-bold text-xs">{index + 1}</Text>
                          </View>
                          <Text className="font-medium text-green-800">Step {index + 1}</Text>
                        </View>
                        <Text className="text-sm text-gray-900 leading-relaxed">{paragraph.content}</Text>
                      </View>
                      
                      <View className="flex flex-row items-center ml-2">
                        <TouchableOpacity
                          onPress={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className={`p-1 rounded ${
                            index === 0 ? 'bg-gray-300' : 'bg-gray-600'
                          }`}
                        >
                          <ArrowUp size={14} color="white" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleMoveDown(index)}
                          disabled={index === rightPanel.length - 1}
                          className={`p-1 rounded ${
                            index === rightPanel.length - 1 ? 'bg-gray-300' : 'bg-gray-600'
                          }`}
                        >
                          <ArrowDown size={14} color="white" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleMoveToLeft(paragraph)}
                          className="p-2 bg-red-600 rounded-lg ml-1"
                        >
                          <X size={16} color="white" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <Text className="text-center text-gray-500 italic">Drag paragraphs here to arrange them</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Progress and Actions */}
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <View className="flex flex-row items-center justify-between mb-4">
          <View className="flex flex-row items-center">
            {rightPanel.length > 0 ? (
              <CheckCircle size={20} color="#10b981" />
            ) : (
              <AlertCircle size={20} color="#9ca3af" />
            )}
            <Text className="text-sm text-gray-600 ml-2">
              {rightPanel.length} of {leftPanel.length + rightPanel.length} paragraphs arranged
            </Text>
          </View>
          
          <View className="flex flex-row space-x-2">
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={rightPanel.length === 0}
              className={`px-4 py-2 rounded-lg ${
                rightPanel.length > 0 
                  ? 'bg-blue-600' 
                  : 'bg-gray-300'
              }`}
            >
              <Text className={`font-medium ${
                rightPanel.length > 0 
                  ? 'text-white' 
                  : 'text-gray-500'
              }`}>
                Submit Answer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleReset}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <Text className="font-medium text-gray-700">Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Success Message */}
      {isSubmitted && (
        <View className="p-4 bg-green-50 rounded-lg border border-green-200">
          <View className="flex flex-row items-center">
            <CheckCircle size={20} color="#10b981" />
            <Text className="font-medium text-green-900 ml-2">Answer Submitted Successfully!</Text>
          </View>
          <Text className="text-green-800 mt-2">
            Paragraph order: {rightPanel.map(p => p.id).join(', ')}
          </Text>
        </View>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <View className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <View className="flex flex-row items-center mb-3">
            <FileText size={20} color="#2563eb" />
            <Text className="font-medium text-blue-900 ml-2">Your Answer</Text>
          </View>
          <View className="p-3 bg-white rounded-lg border border-blue-200">
            <Text className="text-sm text-gray-600 mb-2">Paragraph Order:</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {userAnswer.split(',').map((paragraphId, index) => (
                <View key={paragraphId} className="flex flex-row items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                  <Text className="font-medium text-blue-800">{index + 1}.</Text>
                  <Text className="text-blue-700">{paragraphId}</Text>
                </View>
              ))}
            </View>
            {answerOptions && (
              <View className="mt-4">
                <Text className="text-sm text-gray-600 mb-2">Paragraph Content:</Text>
                <View className="space-y-2">
                  {userAnswer.split(',').map((paragraphId, index) => {
                    const paragraph = answerOptions[paragraphId];
                    return (
                      <View key={paragraphId} className="p-3 bg-gray-50 rounded-lg border">
                        <View className="flex flex-row items-start gap-2">
                          <Text className="font-bold text-teal-600 text-sm mt-1">{index + 1}.</Text>
                          <Text className="text-gray-900 text-sm leading-relaxed flex-1">{paragraph}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <View className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Tips for Reorder Paragraphs</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Reading Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Read all paragraphs first to understand the overall topic</Text>
                <Text className="text-sm text-gray-600">• Look for logical connections between paragraphs</Text>
                <Text className="text-sm text-gray-600">• Identify topic sentences and supporting details</Text>
                <Text className="text-sm text-gray-600">• Pay attention to transition words and phrases</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Ordering Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Start with the paragraph that introduces the topic</Text>
                <Text className="text-sm text-gray-600">• Look for chronological or logical sequence</Text>
                <Text className="text-sm text-gray-600">• Consider cause and effect relationships</Text>
                <Text className="text-sm text-gray-600">• End with a conclusion or summary paragraph</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
