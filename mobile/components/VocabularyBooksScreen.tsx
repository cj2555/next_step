import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, TextInput } from 'react-native';
import { ArrowLeft, BookOpen, Search, Filter, Star, Clock, Users } from 'lucide-react-native';
import { vocabularyApi, VocabularyBook, utils } from '../lib';

interface VocabularyBooksScreenProps {
  onBack: () => void;
  onNavigateToVocabularyWords: (bookId: number) => void;
}

const VocabularyBooksScreen: React.FC<VocabularyBooksScreenProps> = ({ 
  onBack, 
  onNavigateToVocabularyWords 
}) => {
  const [vocabularyBooks, setVocabularyBooks] = useState<VocabularyBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  useEffect(() => {
    fetchVocabularyBooks();
  }, [selectedCategory, selectedLevel]);

  const fetchVocabularyBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await vocabularyApi.getBooks(1, 20, selectedCategory || undefined, selectedLevel || undefined);
      setVocabularyBooks(response.data);
      
    } catch (err) {
      console.error('Error fetching vocabulary books:', err);
      setError('Failed to load vocabulary books');
      utils.handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookClick = (book: VocabularyBook) => {
    onNavigateToVocabularyWords(book.id);
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'listening': 'bg-blue-100 text-blue-800',
      'reading': 'bg-green-100 text-green-800',
      'general': 'bg-purple-100 text-purple-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getLevelColor = (level: string) => {
    const colors: { [key: string]: string } = {
      'basic': 'bg-yellow-100 text-yellow-800',
      'intermediate': 'bg-orange-100 text-orange-800',
      'advanced': 'bg-red-100 text-red-800',
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  const filteredBooks = vocabularyBooks.filter(book => 
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (book.description && book.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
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
            onPress={fetchVocabularyBooks}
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
          <Text className="text-xl font-semibold text-gray-900">Vocabulary Books</Text>
          <Text className="text-gray-600 text-sm">Expand your vocabulary with curated word lists</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Search and Filters */}
        <View className="mb-6">
          <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 mb-4">
            <Search size={20} color="#9CA3AF" />
            <TextInput
              className="flex-1 ml-3 text-base"
              placeholder="Search vocabulary books..."
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
          </View>

          {/* Filter Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <View className="flex-row space-x-2">
              <TouchableOpacity
                onPress={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full ${
                  selectedCategory === null ? 'bg-teal-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  selectedCategory === null ? 'text-white' : 'text-gray-700'
                }`}>
                  All Categories
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedCategory('listening')}
                className={`px-4 py-2 rounded-full ${
                  selectedCategory === 'listening' ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  selectedCategory === 'listening' ? 'text-white' : 'text-gray-700'
                }`}>
                  Listening
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedCategory('reading')}
                className={`px-4 py-2 rounded-full ${
                  selectedCategory === 'reading' ? 'bg-green-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  selectedCategory === 'reading' ? 'text-white' : 'text-gray-700'
                }`}>
                  Reading
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedCategory('general')}
                className={`px-4 py-2 rounded-full ${
                  selectedCategory === 'general' ? 'bg-purple-600' : 'bg-gray-200'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  selectedCategory === 'general' ? 'text-white' : 'text-gray-700'
                }`}>
                  General
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Vocabulary Books List */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Available Books ({filteredBooks.length})
          </Text>
          
          {filteredBooks.length === 0 ? (
            <View className="bg-gray-50 rounded-xl p-6 items-center">
              <BookOpen size={48} color="#9CA3AF" />
              <Text className="text-gray-600 text-center mt-4">
                No vocabulary books found
              </Text>
            </View>
          ) : (
            <View className="space-y-4">
              {filteredBooks.map((book) => (
                <TouchableOpacity
                  key={book.id}
                  onPress={() => handleBookClick(book)}
                  className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm"
                >
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-gray-900 mb-1">
                        {book.title}
                      </Text>
                      {book.description && (
                        <Text className="text-gray-600 text-sm mb-2">
                          {book.description}
                        </Text>
                      )}
                    </View>
                    <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center">
                      <BookOpen size={24} color="#14B8A6" />
                    </View>
                  </View>

                  <View className="flex-row items-center justify-between">
                    <View className="flex-row space-x-2">
                      <View className={`px-2 py-1 rounded-full ${getCategoryColor(book.category)}`}>
                        <Text className="text-xs font-medium capitalize">
                          {book.category}
                        </Text>
                      </View>
                      <View className={`px-2 py-1 rounded-full ${getLevelColor(book.level)}`}>
                        <Text className="text-xs font-medium capitalize">
                          {book.level}
                        </Text>
                      </View>
                    </View>
                    
                    <View className="flex-row items-center">
                      <Users size={16} color="#6B7280" />
                      <Text className="text-gray-500 text-sm ml-1">
                        {book.total_words} words
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default VocabularyBooksScreen;
