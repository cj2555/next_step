import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { VocabularyWord } from "@/lib/api";
import { TextToSpeech } from "@/components/audio/TextToSpeech";

interface VocabularyWordDialogProps {
  word: VocabularyWord | null;
  isOpen: boolean;
  onClose: () => void;
}

export function VocabularyWordDialog({ word, isOpen, onClose }: VocabularyWordDialogProps) {
  const [showDefinition, setShowDefinition] = useState(false);

  const handleClose = () => {
    setShowDefinition(false);
    onClose();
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

  if (!word) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="text-2xl font-bold text-pte-gray-dark">{word.word}</span>
            <TextToSpeech 
              text={word.word} 
              autoPlay={isOpen}
              size="sm"
              className="p-2"
            />
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Pronunciation */}
          {word.pronunciation && (
            <div className="text-sm text-pte-gray-medium">
              [{word.pronunciation}]
            </div>
          )}

          {/* Badges */}
          <div className="flex gap-2">
            <Badge className={getDifficultyColor(word.difficulty_level)}>
              Level {word.difficulty_level}
            </Badge>
            {word.part_of_speech && (
              <Badge className={getPartOfSpeechColor(word.part_of_speech)}>
                {word.part_of_speech}
              </Badge>
            )}
          </div>

          {/* Definition and Examples */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-pte-gray-dark">Definition</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDefinition(!showDefinition)}
                className="flex items-center gap-2"
              >
                {showDefinition ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showDefinition ? 'Hide' : 'Reveal'}
              </Button>
            </div>

            {showDefinition && (
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <p className="text-pte-gray-dark">{word.definition}</p>
                {word.examples && (
                  <div>
                    <p className="text-sm font-medium text-pte-gray-medium mb-1">Examples:</p>
                    <p className="text-sm text-pte-gray-dark italic">"{word.examples}"</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
