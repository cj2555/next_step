import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, FileText, RotateCcw, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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

  const handleDragStart = (e: React.DragEvent, item: Paragraph, source: 'left' | 'right') => {
    setDraggedItem({ ...item, source });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetPanel: 'left' | 'right') => {
    e.preventDefault();
    if (!draggedItem) return;

    const sourcePanel = draggedItem.source || 'left';
    
    if (sourcePanel === targetPanel) {
      setDraggedItem(null);
      return;
    }

    if (sourcePanel === 'left' && targetPanel === 'right') {
      // Move from left to right
      setLeftPanel(prev => prev.filter(item => item.id !== draggedItem.id));
      setRightPanel(prev => [...prev, { id: draggedItem.id, content: draggedItem.content }]);
    } else if (sourcePanel === 'right' && targetPanel === 'left') {
      // Move from right to left
      setRightPanel(prev => prev.filter(item => item.id !== draggedItem.id));
      setLeftPanel(prev => [...prev, { id: draggedItem.id, content: draggedItem.content }]);
    }

    setDraggedItem(null);
  };

  const checkAnswers = () => {
    if (!expectedAnswer) return;
    
    const correctOrder = expectedAnswer.split(',');
    const userOrder = rightPanel.map(item => item.id);
    
    // Mark paragraphs as correct or incorrect
    const markedRightPanel = rightPanel.map(item => ({
      ...item,
      isCorrect: correctOrder.includes(item.id) && correctOrder.indexOf(item.id) === userOrder.indexOf(item.id)
    }));
    
    setRightPanel(markedRightPanel);
    setShowAnswers(true);
  };

  const handleSubmit = () => {
    if (rightPanel.length > 0) {
      const answer = rightPanel.map(item => item.id).join(',');
      setIsSubmitted(true);
      onAnswerSubmit?.(answer);
    }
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

  const renderParagraph = (item: Paragraph, panel: 'left' | 'right') => (
    <div
      key={item.id}
      draggable
      onDragStart={(e) => handleDragStart(e, item, panel)}
      className={`
        p-3 mb-2 border-2 border-dashed rounded-lg cursor-move transition-all
        ${panel === 'left' 
          ? 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100' 
          : 'border-blue-300 bg-blue-50 hover:border-blue-400 hover:bg-blue-100'
        }
        ${item.isCorrect === true ? 'border-green-500 bg-green-50' : ''}
        ${item.isCorrect === false ? 'border-red-500 bg-red-50' : ''}
      `}
    >
      <div className="flex items-start gap-2">
        <span className="font-bold text-pte-teal text-sm mt-1">{item.id}</span>
        <p className="text-pte-gray-dark text-sm leading-relaxed flex-1">{item.content}</p>
        {showAnswers && (
          <div className="flex-shrink-0">
            {item.isCorrect === true && <Check className="h-4 w-4 text-green-600" />}
            {item.isCorrect === false && <X className="h-4 w-4 text-red-600" />}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mt-4 space-y-6">
      {/* Task Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2 text-blue-900">Task Instructions</h4>
          <p className="text-blue-800 leading-relaxed">
            The text boxes in the left panel have been placed in a random order. Restore the original order by dragging the text boxes from the left panel to the right panel.
          </p>
        </CardContent>
      </Card>

      {/* Task Content */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-pte-gray-medium" />
            <h4 className="font-medium text-pte-gray-dark">Task Description</h4>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-pte-gray-dark leading-relaxed">
              {taskContent}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Drag and Drop Interface */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Panel - Source */}
            <div>
              <h4 className="font-medium mb-4 text-pte-gray-dark">Left Panel (Source)</h4>
              <div
                className="min-h-[300px] p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'left')}
              >
                {leftPanel.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-pte-gray-medium">
                    <p>All paragraphs have been moved to the right panel</p>
                  </div>
                ) : (
                  leftPanel.map(item => renderParagraph(item, 'left'))
                )}
              </div>
            </div>

            {/* Right Panel - Target */}
            <div>
              <h4 className="font-medium mb-4 text-pte-gray-dark">Right Panel (Target)</h4>
              <div
                className="min-h-[300px] p-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'right')}
              >
                {rightPanel.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-pte-gray-medium">
                    <p>Drag paragraphs here to reorder them</p>
                  </div>
                ) : (
                  rightPanel.map(item => renderParagraph(item, 'right'))
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center gap-2">
              {rightPanel.length > 0 ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="text-sm text-pte-gray-medium">
                {rightPanel.length} paragraph{rightPanel.length !== 1 ? 's' : ''} in order
              </span>
            </div>
            
            <div className="flex gap-2">
              {!isSubmitted && (
                <>
                  <Button
                    onClick={checkAnswers}
                    disabled={rightPanel.length === 0}
                    variant="outline"
                    size="sm"
                  >
                    Check Answers
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={rightPanel.length === 0}
                    className="bg-pte-teal hover:bg-pte-teal-dark"
                  >
                    Submit Answer
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    size="sm"
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Reset
                  </Button>
                </>
              )}
              {isSubmitted && (
                <Button
                  onClick={handleReset}
                  variant="outline"
                  size="sm"
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Try Again
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Success Message */}
      {isSubmitted && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h4 className="font-medium text-green-900">Answer Submitted Successfully!</h4>
            </div>
            <p className="text-green-800 mt-2">
              Your paragraph order: <span className="font-medium">{rightPanel.map(item => item.id).join(', ')}</span>
            </p>
          </CardContent>
        </Card>
      )}

      {/* Answer Display */}
      {showAnswer && userAnswer && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-blue-900">Your Answer</h4>
            </div>
            <div className="p-3 bg-white rounded-lg border border-blue-200">
              <p className="text-sm text-pte-gray-medium mb-2">Paragraph Order:</p>
              <div className="flex flex-wrap gap-2">
                {userAnswer.split(',').map((paragraphId, index) => {
                  const paragraph = answerOptions?.[paragraphId];
                  return (
                    <div key={paragraphId} className="flex items-center gap-2 px-3 py-2 bg-blue-100 rounded-lg">
                      <span className="font-medium text-blue-800">{index + 1}.</span>
                      <span className="text-blue-700">{paragraphId}</span>
                    </div>
                  );
                })}
              </div>
              {answerOptions && (
                <div className="mt-4">
                  <p className="text-sm text-pte-gray-medium mb-2">Paragraph Content:</p>
                  <div className="space-y-2">
                    {userAnswer.split(',').map((paragraphId, index) => {
                      const paragraph = answerOptions[paragraphId];
                      return (
                        <div key={paragraphId} className="p-3 bg-gray-50 rounded-lg border">
                          <div className="flex items-start gap-2">
                            <span className="font-bold text-pte-teal text-sm mt-1">{index + 1}.</span>
                            <p className="text-pte-gray-dark text-sm leading-relaxed flex-1">{paragraph}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Discussion Section */}
      {!hideInstructions && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <h4 className="font-medium mb-4 text-pte-gray-dark">Tips for Re-order Paragraphs</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Reading Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Read all paragraphs carefully to understand the content</li>
                  <li>Look for logical connections between paragraphs</li>
                  <li>Identify topic sentences and concluding statements</li>
                  <li>Pay attention to transition words and phrases</li>
                  <li>Consider the overall flow and structure of the text</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Ordering Strategy:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Start with the paragraph that introduces the main topic</li>
                  <li>Look for paragraphs that build upon previous information</li>
                  <li>Identify cause-and-effect relationships</li>
                  <li>Consider chronological or logical sequences</li>
                  <li>End with paragraphs that conclude or summarize</li>
                </ul>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium mb-2 text-pte-gray-dark">Scoring Criteria:</h5>
                <ul className="text-sm text-pte-gray-medium space-y-1 list-disc list-inside">
                  <li>Correct sequence: Points awarded for proper paragraph order</li>
                  <li>Logical flow: Coherent progression of ideas</li>
                  <li>Complete sequence: All paragraphs must be included</li>
                  <li>Partial credit: Some points for partially correct sequences</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
