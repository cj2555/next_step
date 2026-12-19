import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TaskComponentFactory } from '@/components/tasks/TaskComponentFactory';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Target } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface PracticeTask {
  id: string;
  task_type: {
    task_name: string;
  };
  task_content: string;
  primary_media_url?: string;
  answer_options?: Record<string, string>;
  expected_answer?: string;
}

interface ZenPracticeSessionPageProps {
  tasks?: PracticeTask[];
  currentTaskIndex?: number;
  totalTasks?: number;
}

const ZenPracticeSessionPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { tasks = [], currentTaskIndex = 0, totalTasks = 0 } = location.state || {};
  
  const [currentIndex, setCurrentIndex] = useState(currentTaskIndex);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showAnswers, setShowAnswers] = useState(false);
  const [sessionStartTime] = useState(Date.now());
  const [timeSpent, setTimeSpent] = useState(0);

  const currentTask = tasks[currentIndex];
  const progress = ((currentIndex + 1) / totalTasks) * 100;
  const isLastTask = currentIndex === totalTasks - 1;
  const isFirstTask = currentIndex === 0;

  // Update time spent every second
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - sessionStartTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSubmit = (answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentIndex]: answer
    }));
  };

  const handleNext = () => {
    if (isLastTask) {
      // Session completed
      navigate('/zen-practice/results', {
        state: {
          tasks,
          userAnswers,
          timeSpent,
          totalTasks
        }
      });
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstTask) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleShowAnswers = () => {
    setShowAnswers(true);
  };

  const handleBackToZenPractice = () => {
    navigate('/zen-practice');
  };

  if (!currentTask) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-pte-gray-dark mb-4">No Tasks Available</h1>
          <p className="text-pte-gray-medium mb-6">
            It seems there are no practice tasks available. Please try again.
          </p>
          <Button onClick={handleBackToZenPractice}>
            Back to Zen Practice
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              onClick={handleBackToZenPractice}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Zen Practice
            </Button>
            
            <div className="flex items-center gap-4 text-sm text-pte-gray-medium">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatTime(timeSpent)}
              </div>
              <div className="flex items-center gap-1">
                <Target className="h-4 w-4" />
                Task {currentIndex + 1} of {totalTasks}
              </div>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-pte-gray-medium mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>

        {/* Task Content */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <TaskComponentFactory
              taskType={currentTask.task_type?.task_name || ''}
              taskContent={currentTask.task_content || ''}
              primaryMediaUrl={currentTask.primary_media_url || undefined}
              answerOptions={currentTask.answer_options || undefined}
              expectedAnswer={currentTask.expected_answer || undefined}
              userAnswer={userAnswers[currentIndex]}
              showAnswer={showAnswers}
              onAnswerSubmit={handleAnswerSubmit}
              hideInstructions={false}
            />
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={isFirstTask}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {!showAnswers && (
              <Button
                variant="outline"
                onClick={handleShowAnswers}
                className="flex items-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Show Answer
              </Button>
            )}
            
            <Button
              onClick={handleNext}
              className="flex items-center gap-2 bg-pte-teal hover:bg-pte-teal-dark"
            >
              {isLastTask ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Complete Session
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Task Navigation Dots */}
        <div className="mt-6 flex justify-center">
          <div className="flex gap-2">
            {tasks.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentIndex
                    ? 'bg-pte-teal'
                    : index < currentIndex
                    ? 'bg-pte-teal-light'
                    : 'bg-pte-gray-light'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZenPracticeSessionPage;
