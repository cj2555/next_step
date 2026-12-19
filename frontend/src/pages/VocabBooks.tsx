import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiService, VocabularyBook } from "@/lib/api";

export default function VocabBooks() {
  const navigate = useNavigate();
  const [vocabularyBooks, setVocabularyBooks] = useState<VocabularyBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVocabularyBooks = async () => {
      try {
        setLoading(true);
        const response = await apiService.getVocabularyBooks();
        setVocabularyBooks(response.data);
      } catch (err) {
        setError('Failed to fetch vocabulary books');
        console.error('Error fetching vocabulary books:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVocabularyBooks();
  }, []);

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

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">Vocab Books</h1>
          <p className="text-pte-gray-medium">Expand your vocabulary with PTE-specific words</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="flex gap-2 mb-4">
                  <div className="h-6 w-16 bg-gray-200 rounded"></div>
                  <div className="h-6 w-20 bg-gray-200 rounded"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">Vocab Books</h1>
          <p className="text-pte-gray-medium">Expand your vocabulary with PTE-specific words</p>
        </div>
        
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">Vocab Books</h1>
        <p className="text-pte-gray-medium">Expand your vocabulary with PTE-specific words</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vocabularyBooks.map((book) => (
          <Card 
            key={book.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => navigate(`/vocab-books/${book.id}`)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-pte-gray-dark">{book.title}</h3>
                <div className="text-sm text-pte-gray-medium">
                  {book.total_words} words
                </div>
              </div>
              
              <p className="text-sm text-pte-gray-medium mb-4 line-clamp-3">
                {book.description}
              </p>
              
              <div className="flex gap-2 mb-4">
                <Badge className={getCategoryColor(book.category)}>
                  {book.category}
                </Badge>
                <Badge className={getLevelColor(book.level)}>
                  {book.level}
                </Badge>
              </div>
              
              <div className="text-2xl font-bold text-pte-teal">
                {book.total_words.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
