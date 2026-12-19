import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiService, VocabularyBook, VocabularyWord } from "@/lib/api";
import { VocabularyWordDialog } from "@/components/VocabularyWordDialog";

export default function VocabularyWords() {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<VocabularyBook | null>(null);
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<number | null>(null);
  const [partOfSpeechFilter, setPartOfSpeechFilter] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (bookId) {
      fetchBook();
      fetchWords();
    }
  }, [bookId, currentPage, searchTerm, difficultyFilter, partOfSpeechFilter]);

  const fetchBook = async () => {
    try {
      const response = await apiService.getVocabularyBook(parseInt(bookId!));
      setBook(response.data);
    } catch (err) {
      setError('Failed to fetch book details');
    }
  };

  const fetchWords = async () => {
    try {
      setLoading(true);
      const response = await apiService.getVocabularyWords(
        parseInt(bookId!),
        currentPage,
        20,
        searchTerm || undefined,
        difficultyFilter || undefined,
        partOfSpeechFilter || undefined
      );
      setWords(response.data);
      setTotalPages(response.pagination.last_page);
    } catch (err) {
      setError('Failed to fetch vocabulary words');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (level: number) => {
    const colors = {
      1: 'bg-green-100 text-green-800',
      2: 'bg-blue-100 text-blue-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-orange-100 text-orange-800',
      5: 'bg-red-100 text-red-800',
    };
    return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPartOfSpeechColor = (pos: string) => {
    const colors: { [key: string]: string } = {
      'noun': 'bg-purple-100 text-purple-800',
      'verb': 'bg-blue-100 text-blue-800',
      'adjective': 'bg-green-100 text-green-800',
      'adverb': 'bg-orange-100 text-orange-800',
    };
    return colors[pos.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const handleWordClick = (word: VocabularyWord) => {
    setSelectedWord(word);
    setIsDialogOpen(true);
  };

  if (loading && !book) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <Button onClick={() => navigate('/vocab-books')} className="mt-4">
            Back to Vocab Books
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/vocab-books')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vocab Books
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-pte-gray-dark">{book?.title}</h1>
            <p className="text-pte-gray-medium">{book?.description}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-pte-teal">{book?.total_words}</div>
          <div className="text-sm text-pte-gray-medium">Total Words</div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-pte-gray-medium" />
                <Input
                  placeholder="Search words..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={difficultyFilter || ''}
                onChange={(e) => setDifficultyFilter(e.target.value ? parseInt(e.target.value) : null)}
                className="px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">All Levels</option>
                <option value="1">Level 1</option>
                <option value="2">Level 2</option>
                <option value="3">Level 3</option>
                <option value="4">Level 4</option>
                <option value="5">Level 5</option>
              </select>
              <select
                value={partOfSpeechFilter || ''}
                onChange={(e) => setPartOfSpeechFilter(e.target.value || null)}
                className="px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">All Parts</option>
                <option value="noun">Noun</option>
                <option value="verb">Verb</option>
                <option value="adjective">Adjective</option>
                <option value="adverb">Adverb</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Words List */}
      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))
        ) : (
          words.map((word) => (
            <Card 
              key={word.id} 
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleWordClick(word)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-pte-gray-dark">{word.word}</h3>
                      {word.pronunciation && (
                        <span className="text-sm text-pte-gray-medium">[{word.pronunciation}]</span>
                      )}
                    </div>
                    <p className="text-sm text-pte-gray-medium">Click to view definition and examples</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Badge className={getDifficultyColor(word.difficulty_level)}>
                      Level {word.difficulty_level}
                    </Badge>
                    {word.part_of_speech && (
                      <Badge className={getPartOfSpeechColor(word.part_of_speech)}>
                        {word.part_of_speech}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="px-4 py-2">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Vocabulary Word Dialog */}
      <VocabularyWordDialog
        word={selectedWord}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
      />
    </div>
  );
}
