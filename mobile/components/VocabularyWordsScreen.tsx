import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, TextInput } from 'react-native';
import { ArrowLeft, Search, Filter, Volume2, BookOpen, Star, Clock } from 'lucide-react-native';
import { vocabularyApi, VocabularyBook, VocabularyWord, utils } from '../lib';

interface VocabularyWordsScreenProps {
  bookId: number;
  onBack: () => void;
}

const VocabularyWordsScreen: React.FC<VocabularyWordsScreenProps> = ({ 
  bookId, 
  onBack 
}) => {
  const [book, setBook] = useState<VocabularyBook | null>(null);
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<number | null>(null);
  const [partOfSpeechFilter, setPartOfSpeechFilter] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null);
  const [showWordDetails, setShowWordDetails] = useState(false);

  useEffect(() => {
    if (bookId) {
      fetchBook();
      fetchWords();
    }
  }, [bookId, currentPage, searchTerm, difficultyFilter, partOfSpeechFilter]);

  const fetchBook = async () => {
    try {
      const response = await vocabularyApi.getBook(bookId);
      setBook(response.data);
    } catch (err) {
      console.error('Error fetching book:', err);
      setError('Failed to fetch book details');
    }
  };

  const fetchWords = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await vocabularyApi.getWords(
        bookId,
        currentPage,
        20,
        searchTerm || undefined,
        difficultyFilter || undefined,
        partOfSpeechFilter || undefined
      );
      
      setWords(response.data);
      setTotalPages(response.pagination.total_pages);
      
    } catch (err) {
      console.error('Error fetching words:', err);
      setError('Failed to load vocabulary words');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWordClick = (word: VocabularyWord) => {
    setSelectedWord(word);
    setShowWordDetails(true);
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return 'bg-green-100 text-green-800';
    if (difficulty <= 4) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getDifficultyText = (difficulty: number) => {
    if (difficulty <= 2) return 'Easy';
    if (difficulty <= 4) return 'Medium';
    return 'Hard';
  };

  if (loading && words.length === 0) {
    return (
      <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
        <View className="flex-row items-center px-6 py-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Loading...</Text>
        </View>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#14B8A6" />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
        <View className="flex-row items-center px-6 py-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Error</Text>
        </View>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-600 text-center mb-4">{error}</Text>
          <TouchableOpacity 
            onPress={fetchWords}
            className="bg-red-100 rounded-lg px-4 py-2"
          >
            <Text className="text-red-600 font-medium">Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: 50 }}>
      {/* Header */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={onBack} className="mr-4">
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-semibold text-gray-900">
            {book?.title || 'Vocabulary Words'}
          </Text>
          <Text className="text-gray-600 text-sm">
            {book?.description || 'Explore vocabulary words'}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Search and Filters */}
        <View className="mb-6">
          <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 mb-4">
            <Search size={20} color="#9CA3AF" />
            <TextInput
              className="flex-1 ml-3 text-base"
              placeholder="Search words..."
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
          </View>

          {/* Filter Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <View className="flex-row space-x-2">
              <TouchableOpacity
                onPress={() => setDifficultyFilter(null)}
                className={`px-4 py-2 rounded-full ${
                  difficultyFilter === null ? 'bg-teal-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  difficultyFilter === null ? 'text-white' : 'text-gray-700'
                }`}>
                  All Levels
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDifficultyFilter(2)}
                className={`px-4 py-2 rounded-full ${
                  difficultyFilter === 2 ? 'bg-green-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  difficultyFilter === 2 ? 'text-white' : 'text-gray-700'
                }`}>
                  Easy
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDifficultyFilter(4)}
                className={`px-4 py-2 rounded-full ${
                  difficultyFilter === 4 ? 'bg-yellow-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  difficultyFilter === 4 ? 'text-white' : 'text-gray-700'
                }`}>
                  Medium
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDifficultyFilter(5)}
                className={`px-4 py-2 rounded-full ${
                  difficultyFilter === 5 ? 'bg-red-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  difficultyFilter === 5 ? 'text-white' : 'text-gray-700'
                }`}>
                  Hard
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Vocabulary Words List */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Words ({words.length})
          </Text>
          
          {words.length === 0 ? (
            <View className="bg-gray-50 rounded-xl p-6 items-center">
              <BookOpen size={48} color="#9CA3AF" />
              <Text className="text-gray-600 text-center mt-4">
                No words found
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {words.map((word) => (
                <TouchableOpacity
                  key={word.id}
                  onPress={() => handleWordClick(word)}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
                >
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-gray-900 mb-1">
                        {word.word}
                      </Text>
                      <Text className="text-gray-600 text-sm mb-2">
                        {word.definition}
                      </Text>
                      {word.example_sentence && (
                        <Text className="text-gray-500 text-xs italic">
                          "{word.example_sentence}"
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity className="w-8 h-8 bg-teal-100 rounded-full items-center justify-center">
                      <Volume2 size={16} color="#14B8A6" />
                    </TouchableOpacity>
                  </View>

                  <View className="flex-row items-center justify-between">
                    <View className="flex-row space-x-2">
                      <View className={`px-2 py-1 rounded-full ${getDifficultyColor(word.difficulty_level)}`}>
                        <Text className="text-xs font-medium">
                          {getDifficultyText(word.difficulty_level)}
                        </Text>
                      </View>
                      <View className="bg-blue-100 rounded-full px-2 py-1">
                        <Text className="text-blue-800 text-xs font-medium">
                          {word.part_of_speech}
                        </Text>
                      </View>
                    </View>
                    
                    <View className="flex-row items-center">
                      <Star size={14} color="#F59E0B" />
                      <Text className="text-gray-500 text-xs ml-1">
                        Level {word.difficulty_level}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Pagination */}
        {totalPages > 1 && (
          <View className="flex-row justify-center items-center mb-6">
            <TouchableOpacity
              onPress={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg mr-2 ${
                currentPage === 1 ? 'bg-gray-200' : 'bg-teal-600'
              }`}
            >
              <Text className={`font-medium ${
                currentPage === 1 ? 'text-gray-500' : 'text-white'
              }`}>
                Previous
              </Text>
            </TouchableOpacity>
            
            <Text className="text-gray-600 mx-4">
              Page {currentPage} of {totalPages}
            </Text>
            
            <TouchableOpacity
              onPress={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg ml-2 ${
                currentPage === totalPages ? 'bg-gray-200' : 'bg-teal-600'
              }`}
            >
              <Text className={`font-medium ${
                currentPage === totalPages ? 'text-gray-500' : 'text-white'
              }`}>
                Next
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Word Details Modal */}
      {showWordDetails && selectedWord && (
        <View className="absolute inset-0 bg-black/50 items-center justify-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-md">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-gray-900">
                {selectedWord.word}
              </Text>
              <TouchableOpacity
                onPress={() => setShowWordDetails(false)}
                className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
              >
                <Text className="text-gray-600 font-bold">×</Text>
              </TouchableOpacity>
            </View>
            
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-1">Definition:</Text>
              <Text className="text-gray-900 mb-3">{selectedWord.definition}</Text>
              
              {selectedWord.example_sentence && (
                <>
                  <Text className="text-sm font-semibold text-gray-700 mb-1">Example:</Text>
                  <Text className="text-gray-900 italic">"{selectedWord.example_sentence}"</Text>
                </>
              )}
            </View>
            
            <View className="flex-row items-center justify-between">
              <View className="flex-row space-x-2">
                <View className={`px-3 py-1 rounded-full ${getDifficultyColor(selectedWord.difficulty_level)}`}>
                  <Text className="text-xs font-medium">
                    {getDifficultyText(selectedWord.difficulty_level)}
                  </Text>
                </View>
                <View className="bg-blue-100 rounded-full px-3 py-1">
                  <Text className="text-blue-800 text-xs font-medium">
                    {selectedWord.part_of_speech}
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity className="w-10 h-10 bg-teal-100 rounded-full items-center justify-center">
                <Volume2 size={20} color="#14B8A6" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default VocabularyWordsScreen;
