import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { CheckCircle, AlertCircle, FileText, RotateCcw, Check, X, ChevronDown } from 'lucide-react-native';

interface FillInTheBlanksDropdownTaskProps {
  taskContent: string;
  answerOptions?: Record<string, string[]>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

interface Blank {
  id: number;
  placeholder: string;
  answer: string;
  options: string[];
  isCorrect?: boolean;
}

export const FillInTheBlanksDropdownTask = ({ 
  taskContent, 
  answerOptions = {},
  expectedAnswer,
  userAnswer,
  showAnswer,
  onAnswerSubmit,
  hideInstructions = false
}: FillInTheBlanksDropdownTaskProps) => {
  const [blanks, setBlanks] = useState<Blank[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [selectedDropdowns, setSelectedDropdowns] = useState<Record<number, string>>({});

  // Parse the task content and create blanks
  useEffect(() => {
    if (taskContent && answerOptions) {
      // Extract the main text (before any additional content)
      const textParts = taskContent.split('\n\n');
      const mainText = textParts[0];
      
      // Find all blanks (_____) and create blank objects
      const blankMatches = mainText.match(/_{3,}/g) || [];
      const newBlanks: Blank[] = blankMatches.map((_, index) => {
        const blankKey = `blank_${index + 1}`;
        return {
          id: index,
          placeholder: `Blank ${index + 1}`,
          answer: '',
          options: answerOptions[blankKey] || [],
          isCorrect: false
        };
      });
      
      setBlanks(newBlanks);
    }
  }, [taskContent, answerOptions]);

  const handleDropdownChange = (blankId: number, selectedValue: string) => {
    setSelectedDropdowns(prev => ({
      ...prev,
      [blankId]: selectedValue
    }));
    
    setBlanks(prev => prev.map(blank => 
      blank.id === blankId 
        ? { ...blank, answer: selectedValue }
        : blank
    ));
  };

  const handleSubmit = () => {
    const answers = blanks.map(blank => blank.answer).join(',');
    setIsSubmitted(true);
    onAnswerSubmit?.(answers);
  };

  const handleReset = () => {
    setBlanks(prev => prev.map(blank => ({ ...blank, answer: '' })));
    setSelectedDropdowns({});
    setIsSubmitted(false);
    setShowAnswers(false);
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    setShowAnswers(true);
  };

  const renderTextWithBlanks = () => {
    if (!taskContent) return null;

    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];

    return (
      <View className="flex flex-row flex-wrap">
        {parts.map((part, index) => (
          <View key={index} className="flex flex-row flex-wrap">
            <Text className="text-gray-900 leading-relaxed">{part}</Text>
            {index < blankMatches.length && (
              <View className="mx-1">
                <View className="px-3 py-2 bg-gray-50 rounded border border-gray-300 min-w-24">
                  <Text className="text-gray-600 text-center">
                    {blanks[index]?.answer || `Blank ${index + 1}`}
                  </Text>
                </View>
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderTextWithUserAnswers = () => {
    if (!taskContent || !userAnswer) return null;

    const textParts = taskContent.split('\n\n');
    const mainText = textParts[0];
    const userAnswers = userAnswer.split(',');

    const parts = mainText.split(/_{3,}/);
    const blankMatches = mainText.match(/_{3,}/g) || [];

    return (
      <View className="flex flex-row flex-wrap">
        {parts.map((part, index) => (
          <View key={index} className="flex flex-row flex-wrap">
            <Text className="text-gray-900 leading-relaxed">{part}</Text>
            {index < blankMatches.length && (
              <View className="mx-1 px-3 py-1 rounded border-2 border-blue-500 bg-blue-50">
                <Text className="font-medium text-blue-800">
                  {userAnswers[index] || `Blank ${index + 1}`}
                </Text>
              </View>
            )}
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
            Read the following passage and fill in the blanks using the dropdown options provided for each blank.
          </Text>
        </View>
      )}

      {/* Reading Passage */}
      <View className="p-4 bg-white rounded-lg border border-gray-200">
        <View className="flex flex-row items-center mb-4">
          <FileText size={20} color="#6b7280" />
          <Text className="font-medium text-gray-900 ml-2">Reading Passage</Text>
        </View>
        
        <View className="p-4 bg-gray-50 rounded-lg border">
          {isSubmitted || showAnswer ? (
            <View className="text-gray-900 leading-relaxed">
              {renderTextWithUserAnswers()}
            </View>
          ) : (
            <View className="text-gray-900 leading-relaxed">
              {renderTextWithBlanks()}
            </View>
          )}
        </View>
      </View>

      {/* Dropdown Options */}
      {!isSubmitted && !showAnswer && (
        <View className="p-4 bg-white rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Select Answers for Each Blank</Text>
          
          <View className="space-y-4">
            {blanks.map((blank) => (
              <View key={blank.id} className="p-3 bg-gray-50 rounded-lg border">
                <Text className="font-medium text-gray-700 mb-2">
                  Blank {blank.id + 1}:
                </Text>
                
                <View className="flex flex-row flex-wrap gap-2">
                  {blank.options.map((option, optionIndex) => (
                    <TouchableOpacity
                      key={optionIndex}
                      onPress={() => handleDropdownChange(blank.id, option)}
                      className={`px-3 py-2 rounded-lg border ${
                        selectedDropdowns[blank.id] === option
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      <Text className={`font-medium ${
                        selectedDropdowns[blank.id] === option
                          ? 'text-blue-800' 
                          : 'text-gray-700'
                      }`}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {selectedDropdowns[blank.id] && (
                  <View className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                    <Text className="text-sm text-green-800">
                      Selected: <Text className="font-medium">{selectedDropdowns[blank.id]}</Text>
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          <View className="flex flex-row items-center justify-between mt-6">
            <View className="flex flex-row items-center">
              {blanks.every(blank => blank.answer) ? (
                <CheckCircle size={20} color="#10b981" />
              ) : (
                <AlertCircle size={20} color="#9ca3af" />
              )}
              <Text className="text-sm text-gray-600 ml-2">
                {blanks.filter(blank => blank.answer).length} of {blanks.length} blanks filled
              </Text>
            </View>
            
            <View className="flex flex-row space-x-2">
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!blanks.every(blank => blank.answer)}
                className={`px-4 py-2 rounded-lg ${
                  blanks.every(blank => blank.answer) 
                    ? 'bg-blue-600' 
                    : 'bg-gray-300'
                }`}
              >
                <Text className={`font-medium ${
                  blanks.every(blank => blank.answer) 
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
      )}

      {/* Success Message */}
      {isSubmitted && (
        <View className="p-4 bg-green-50 rounded-lg border border-green-200">
          <View className="flex flex-row items-center">
            <CheckCircle size={20} color="#10b981" />
            <Text className="font-medium text-green-900 ml-2">Answer Submitted Successfully!</Text>
          </View>
          <Text className="text-green-800 mt-2">
            All blanks have been filled correctly.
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
            <Text className="text-sm text-gray-600 mb-2">Selected Answers:</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {userAnswer.split(',').map((answer, index) => (
                <View key={index} className="flex flex-row items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                  <Text className="font-medium text-blue-800">{index + 1}.</Text>
                  <Text className="text-blue-700">{answer}</Text>
                </View>
              ))}
            </View>
            <View className="mt-4">
              <Text className="text-sm text-gray-600 mb-2">Text with Answers:</Text>
              <View className="p-3 bg-gray-50 rounded-lg border">
                {renderTextWithUserAnswers()}
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Tips Section */}
      {!hideInstructions && (
        <View className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <Text className="font-medium mb-4 text-gray-900">Tips for Fill in the Blanks (Dropdown)</Text>
          
          <View className="space-y-4">
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Reading Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Read the entire text first to understand the context</Text>
                <Text className="text-sm text-gray-600">• Look for grammatical clues (articles, verb forms, etc.)</Text>
                <Text className="text-sm text-gray-600">• Consider the meaning and flow of the sentence</Text>
                <Text className="text-sm text-gray-600">• Pay attention to word relationships and collocations</Text>
              </View>
            </View>
            
            <View className="p-4 bg-white rounded-lg border border-gray-200">
              <Text className="font-medium mb-2 text-gray-900">Answer Strategy:</Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-600">• Start with the easiest blanks first</Text>
                <Text className="text-sm text-gray-600">• Use process of elimination for remaining options</Text>
                <Text className="text-sm text-gray-600">• Check that your answers make grammatical sense</Text>
                <Text className="text-sm text-gray-600">• Ensure the completed text flows naturally</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
