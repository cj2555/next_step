import React, { useState, useEffect, useRef } from 'react';
import { Search, X, BookOpen, TestTube, MessageSquare, Compass, Mic, FileText, Headphones, Users, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SearchItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  navigationPath: string;
  category: string;
}

interface SearchDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchDropdown: React.FC<SearchDropdownProps> = ({ isOpen, onClose }) => {
  const [searchText, setSearchText] = useState('');
  const [filteredItems, setFilteredItems] = useState<SearchItem[]>([]);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  // Predefined search items with navigation paths
  const searchItems: SearchItem[] = [
    // Practice Tasks
    {
      id: 'speaking-tasks',
      title: 'Speaking Tasks',
      description: 'Practice speaking exercises',
      icon: 'mic',
      navigationPath: '/task-types/1',
      category: 'Practice'
    },
    {
      id: 'writing-tasks',
      title: 'Writing Tasks',
      description: 'Practice writing exercises',
      icon: 'file-text',
      navigationPath: '/task-types/2',
      category: 'Practice'
    },
    {
      id: 'reading-tasks',
      title: 'Reading Tasks',
      description: 'Practice reading comprehension',
      icon: 'book',
      navigationPath: '/task-types/3',
      category: 'Practice'
    },
    {
      id: 'listening-tasks',
      title: 'Listening Tasks',
      description: 'Practice listening exercises',
      icon: 'headphones',
      navigationPath: '/task-types/4',
      category: 'Practice'
    },

    // Study Tools
    {
      id: 'vocabulary-books',
      title: 'Vocabulary Books',
      description: 'Learn new words and phrases',
      icon: 'book',
      navigationPath: '/vocab-books',
      category: 'Study Tools'
    },
    {
      id: 'mock-tests',
      title: 'Mock Tests',
      description: 'Full practice exams',
      icon: 'test-tube',
      navigationPath: '/mock-tests',
      category: 'Study Tools'
    },
    {
      id: 'zen-practice',
      title: 'Zen Practice',
      description: 'Random practice sessions',
      icon: 'compass',
      navigationPath: '/zen-practice',
      category: 'Study Tools'
    },
    {
      id: 'shadow-reading',
      title: 'Shadow Reading',
      description: 'Improve pronunciation',
      icon: 'headphones',
      navigationPath: '/shadowing',
      category: 'Study Tools'
    },
    {
      id: 'group-study',
      title: 'Group Study',
      description: 'Study with others',
      icon: 'users',
      navigationPath: '/study-centre',
      category: 'Study Tools'
    },

    // Guides & Help
    {
      id: 'study-guide',
      title: 'Study Guide',
      description: 'Comprehensive study materials',
      icon: 'compass',
      navigationPath: '/guide',
      category: 'Help'
    },
    {
      id: 'tips-tricks',
      title: 'Tips & Tricks',
      description: 'Study strategies and techniques',
      icon: 'message-square',
      navigationPath: '/guide',
      category: 'Help'
    },
    {
      id: 'faq',
      title: 'FAQ',
      description: 'Frequently asked questions',
      icon: 'message-square',
      navigationPath: '/help-qa',
      category: 'Help'
    },

    // Profile & Settings
    {
      id: 'profile',
      title: 'Profile',
      description: 'Your account settings',
      icon: 'user',
      navigationPath: '/settings',
      category: 'Account'
    },
    {
      id: 'progress',
      title: 'Progress',
      description: 'Track your learning progress',
      icon: 'chart',
      navigationPath: '/settings',
      category: 'Account'
    },
  ];

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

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
        return <Mic size={20} className="text-gray-500" />;
      case 'file-text':
        return <FileText size={20} className="text-gray-500" />;
      case 'book':
        return <BookOpen size={20} className="text-gray-500" />;
      case 'headphones':
        return <Headphones size={20} className="text-gray-500" />;
      case 'test-tube':
        return <TestTube size={20} className="text-gray-500" />;
      case 'compass':
        return <Compass size={20} className="text-gray-500" />;
      case 'users':
        return <Users size={20} className="text-gray-500" />;
      case 'message-square':
        return <MessageSquare size={20} className="text-gray-500" />;
      default:
        return <Search size={20} className="text-gray-500" />;
    }
  };

  const handleItemPress = (item: SearchItem) => {
    navigate(item.navigationPath);
    onClose();
    setSearchText('');
  };

  const handleClose = () => {
    onClose();
    setSearchText('');
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-0 left-0 right-0 bg-white z-50 shadow-lg border border-gray-200 rounded-lg">
      {/* Search Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex-1 flex items-center bg-gray-100 rounded-lg px-3 py-2 mr-3">
          <Search className="h-4 w-4 text-gray-500 mr-2" />
          <input
            ref={inputRef}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search for tasks, guides, and more..."
            className="flex-1 bg-transparent outline-none text-gray-900"
            autoFocus
          />
        </div>
        <button onClick={handleClose} className="p-2 hover:bg-gray-100 rounded">
          <X size={20} className="text-gray-500" />
        </button>
      </div>

      {/* Search Results */}
      {searchText.trim() !== '' && (
        <div className="max-h-96 overflow-y-auto">
          {filteredItems.length > 0 ? (
            <div>
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemPress(item)}
                  className="w-full flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 text-left"
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                    {getIconComponent(item.icon)}
                  </div>
                  <div className="flex-1">
                    <div className="text-gray-900 font-medium text-base">
                      {item.title}
                    </div>
                    <div className="text-gray-500 text-sm mt-1">
                      {item.description}
                    </div>
                    <div className="text-gray-400 text-xs mt-1">
                      {item.category}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center">
              <Search size={48} className="text-gray-300 mx-auto mb-2" />
              <div className="text-gray-500 text-lg font-medium mb-1">
                No results found
              </div>
              <div className="text-gray-400 text-sm">
                Try searching for "speaking", "writing", "vocabulary", or "mock tests"
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Suggestions */}
      {searchText.trim() === '' && (
        <div className="p-4">
          <div className="text-gray-600 font-medium mb-3">Popular searches</div>
          <div className="flex flex-wrap gap-2">
            {['Speaking Tasks', 'Vocabulary Books', 'Mock Tests', 'Study Guide'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setSearchText(suggestion)}
                className="bg-gray-100 rounded-full px-3 py-2 text-gray-700 text-sm hover:bg-gray-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchDropdown;


