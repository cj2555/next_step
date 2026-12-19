import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { Search, X, BookOpen, TestTube, MessageSquare, Compass, Mic, FileText, Headphones, Users } from 'lucide-react-native';

interface SearchItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  navigationPath: string;
  category: string;
}

interface SearchDropdownProps {
  onNavigate: (path: string) => void;
  onClose: () => void;
}

const SearchDropdown: React.FC<SearchDropdownProps> = ({ onNavigate, onClose }) => {
  const [searchText, setSearchText] = useState('');
  const [filteredItems, setFilteredItems] = useState<SearchItem[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  // Predefined search items with navigation paths
  const searchItems: SearchItem[] = [
    // Practice Tasks
    {
      id: 'speaking-tasks',
      title: 'Speaking Tasks',
      description: 'Practice speaking exercises',
      icon: 'mic',
      navigationPath: 'task-types',
      category: 'Practice'
    },
    {
      id: 'writing-tasks',
      title: 'Writing Tasks',
      description: 'Practice writing exercises',
      icon: 'file-text',
      navigationPath: 'task-types',
      category: 'Practice'
    },
    {
      id: 'reading-tasks',
      title: 'Reading Tasks',
      description: 'Practice reading comprehension',
      icon: 'book',
      navigationPath: 'task-types',
      category: 'Practice'
    },
    {
      id: 'listening-tasks',
      title: 'Listening Tasks',
      description: 'Practice listening exercises',
      icon: 'headphones',
      navigationPath: 'task-types',
      category: 'Practice'
    },

    // Study Tools
    {
      id: 'vocabulary-books',
      title: 'Vocabulary Books',
      description: 'Learn new words and phrases',
      icon: 'book',
      navigationPath: 'vocabulary-books',
      category: 'Study Tools'
    },
    {
      id: 'mock-tests',
      title: 'Mock Tests',
      description: 'Full practice exams',
      icon: 'test-tube',
      navigationPath: 'mock-tests',
      category: 'Study Tools'
    },
    {
      id: 'zen-practice',
      title: 'Zen Practice',
      description: 'Random practice sessions',
      icon: 'compass',
      navigationPath: 'zen-practice',
      category: 'Study Tools'
    },
    {
      id: 'shadow-reading',
      title: 'Shadow Reading',
      description: 'Improve pronunciation',
      icon: 'headphones',
      navigationPath: 'shadowing',
      category: 'Study Tools'
    },
    {
      id: 'group-study',
      title: 'Group Study',
      description: 'Study with others',
      icon: 'users',
      navigationPath: 'group-study',
      category: 'Study Tools'
    },

    // Guides & Help
    {
      id: 'study-guide',
      title: 'Study Guide',
      description: 'Comprehensive study materials',
      icon: 'compass',
      navigationPath: 'guide',
      category: 'Help'
    },
    {
      id: 'tips-tricks',
      title: 'Tips & Tricks',
      description: 'Study strategies and techniques',
      icon: 'message-square',
      navigationPath: 'guide',
      category: 'Help'
    },
    {
      id: 'faq',
      title: 'FAQ',
      description: 'Frequently asked questions',
      icon: 'message-square',
      navigationPath: 'guide',
      category: 'Help'
    },

    // Profile & Settings
    {
      id: 'profile',
      title: 'Profile',
      description: 'Your account settings',
      icon: 'user',
      navigationPath: 'profile',
      category: 'Account'
    },
    {
      id: 'progress',
      title: 'Progress',
      description: 'Track your learning progress',
      icon: 'chart',
      navigationPath: 'profile',
      category: 'Account'
    },
  ];

  useEffect(() => {
    if (searchText.trim() === '') {
      setFilteredItems([]);
    } else {
      const filtered = searchItems.filter(item =>
        item.title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.description.toLowerCase().includes(searchText.toLowerCase()) ||
        item.category.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredItems(filtered);
    }
  }, [searchText]);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'mic':
        return <Mic size={20} color="#6B7280" />;
      case 'file-text':
        return <FileText size={20} color="#6B7280" />;
      case 'book':
        return <BookOpen size={20} color="#6B7280" />;
      case 'headphones':
        return <Headphones size={20} color="#6B7280" />;
      case 'test-tube':
        return <TestTube size={20} color="#6B7280" />;
      case 'compass':
        return <Compass size={20} color="#6B7280" />;
      case 'users':
        return <Users size={20} color="#6B7280" />;
      case 'message-square':
        return <MessageSquare size={20} color="#6B7280" />;
      default:
        return <Search size={20} color="#6B7280" />;
    }
  };

  const handleItemPress = (item: SearchItem) => {
    onNavigate(item.navigationPath);
    setIsVisible(false);
    setSearchText('');
    Keyboard.dismiss();
  };

  const handleClose = () => {
    setIsVisible(false);
    setSearchText('');
    onClose();
    Keyboard.dismiss();
  };

  if (!isVisible) return null;

  return (
    <View className="absolute top-0 left-0 right-0 bg-white z-50 shadow-lg">
      {/* Search Header */}
      <View className="flex-row items-center p-4 border-b border-gray-200">
        <View className="flex-1 flex-row items-center bg-gray-100 rounded-lg px-3 py-2 mr-3">
          <Search size={20} color="#6B7280" />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search for tasks, guides, and more..."
            className="flex-1 ml-2 text-gray-900"
            autoFocus
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity onPress={handleClose} className="p-2">
          <X size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* Search Results */}
      {searchText.trim() !== '' && (
        <View className="max-h-96">
          {filteredItems.length > 0 ? (
            <View>
              {filteredItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleItemPress(item)}
                  className="flex-row items-center p-4 border-b border-gray-100"
                >
                  <View className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center mr-3">
                    {getIconComponent(item.icon)}
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-900 font-medium text-base">
                      {item.title}
                    </Text>
                    <Text className="text-gray-500 text-sm mt-1">
                      {item.description}
                    </Text>
                    <Text className="text-gray-400 text-xs mt-1">
                      {item.category}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="p-6 items-center">
              <Search size={48} color="#D1D5DB" />
              <Text className="text-gray-500 text-lg font-medium mt-2">
                No results found
              </Text>
              <Text className="text-gray-400 text-center mt-1">
                Try searching for "speaking", "writing", "vocabulary", or "mock tests"
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Quick Suggestions */}
      {searchText.trim() === '' && (
        <View className="p-4">
          <Text className="text-gray-600 font-medium mb-3">Popular searches</Text>
          <View className="flex-row flex-wrap">
            {['Speaking Tasks', 'Vocabulary Books', 'Mock Tests', 'Study Guide'].map((suggestion) => (
              <TouchableOpacity
                key={suggestion}
                onPress={() => setSearchText(suggestion)}
                className="bg-gray-100 rounded-full px-3 py-2 mr-2 mb-2"
              >
                <Text className="text-gray-700 text-sm">{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

export default SearchDropdown;
