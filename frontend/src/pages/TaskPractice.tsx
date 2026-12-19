import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock, Send, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiService, PracticeTask } from "@/lib/api";
import { TaskComponentFactory } from "@/components/tasks/TaskComponentFactory";

// Time mapping for different task types (in seconds)
const TASK_TIME_MAPPING: Record<string, { prepareTime: number; taskTime: number }> = {
  'read-aloud': { prepareTime: 30, taskTime: 40 },
  'repeat-sentence': { prepareTime: 0, taskTime: 15 },
  'describe-image': { prepareTime: 25, taskTime: 40 },
  'retell-lecture': { prepareTime: 10, taskTime: 40 },
  'answer-short-question': { prepareTime: 0, taskTime: 10 },
  'summarize-written-text': { prepareTime: 0, taskTime: 600 },
  'write-essay': { prepareTime: 0, taskTime: 1200 },
  'summarize-spoken-text': { prepareTime: 0, taskTime: 600 },
  'multiple-choice-single': { prepareTime: 0, taskTime: 120 },
  'multiple-choice-multiple': { prepareTime: 0, taskTime: 120 },
  'fill-in-blanks': { prepareTime: 0, taskTime: 120 },
  'reorder-paragraphs': { prepareTime: 0, taskTime: 120 },
  'highlight-correct-summary': { prepareTime: 0, taskTime: 90 },
  'select-missing-word': { prepareTime: 0, taskTime: 20 },
  'highlight-incorrect-words': { prepareTime: 0, taskTime: 60 },
  'write-from-dictation': { prepareTime: 0, taskTime: 60 }
};

interface TaskWithNavigation extends PracticeTask {
  navigation: {
    previous_task_id: number | null;
    next_task_id: number | null;
    current_position: number;
    total_tasks: number;
    is_first: boolean;
    is_last: boolean;
  };
}

export default function TaskPractice() {
  const { taskTypeId, taskId } = useParams<{ taskTypeId: string; taskId: string }>();
  const navigate = useNavigate();
  const [currentTask, setCurrentTask] = useState<TaskWithNavigation | null>(null);
  const [loading, setLoading] = useState(true);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAIScoring, setIsAIScoring] = useState(false);
  const [aiScore, setAiScore] = useState<number | null>(null);
  // Timer states
  const [currentPhase, setCurrentPhase] = useState<'prepare' | 'task' | 'completed'>('prepare');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [prepareTime, setPrepareTime] = useState(0);
  const [taskTime, setTaskTime] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchTask = async () => {
      if (!taskTypeId || !taskId) return;
      
      try {
        const response = await apiService.getPracticeTask(parseInt(taskTypeId), parseInt(taskId));
        setCurrentTask(response.data);
        setStudentAnswer(response.data.student_response?.student_answer || "");
        setIsSubmitted(!!response.data.student_response?.response_submitted_at);
        setAiScore(response.data.student_response?.ai_generated_score || null);
        
        // Initialize timer based on task type
        const taskType = response.data.task_type?.toLowerCase().replace(/\s+/g, '-') || '';
        const timeConfig = TASK_TIME_MAPPING[taskType] || { prepareTime: 0, taskTime: 300 };
        setPrepareTime(timeConfig.prepareTime);
        setTaskTime(timeConfig.taskTime);
        
        // Start with prepare phase if prepareTime > 0, otherwise start with task phase
        if (timeConfig.prepareTime > 0) {
          setCurrentPhase('prepare');
          setTimeRemaining(timeConfig.prepareTime);
        } else {
          setCurrentPhase('task');
          setTimeRemaining(timeConfig.taskTime);
        }
        
        // Auto-start timer
        setIsTimerRunning(true);
      } catch (error) {
        console.error('Failed to fetch task:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskTypeId, taskId]);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Timer finished - transition to next phase
            if (currentPhase === 'prepare') {
              setCurrentPhase('task');
              setTimeRemaining(taskTime);
              return taskTime;
            } else {
              setCurrentPhase('completed');
              setIsTimerRunning(false);
              return 0;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerRunning, timeRemaining, currentPhase, taskTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };




  const handleSubmit = async () => {
    if (!currentTask || !studentAnswer.trim()) return;

    try {
      // Submit answer to backend
      await apiService.submitTaskAnswer(currentTask.id, studentAnswer);
      setIsSubmitted(true);
      console.log('Answer submitted:', studentAnswer);
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const handleResubmit = () => {
    setIsSubmitted(false);
    setAiScore(null);
  };

  const handleAIScoring = async () => {
    if (!currentTask || !isSubmitted) return;

    setIsAIScoring(true);
    try {
      // Call AI scoring API
      const response = await apiService.getAIScore(currentTask.id);
      setAiScore(response.score);
    } catch (error) {
      console.error('Failed to get AI score:', error);
      setIsAIScoring(false);
    }
  };

  const navigateToTask = (direction: 'prev' | 'next') => {
    if (!currentTask) return;

    if (direction === 'prev' && currentTask.navigation.previous_task_id) {
      navigate(`/practice-tasks/${taskTypeId}/task/${currentTask.navigation.previous_task_id}`);
    } else if (direction === 'next' && currentTask.navigation.next_task_id) {
      navigate(`/practice-tasks/${taskTypeId}/task/${currentTask.navigation.next_task_id}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-lg mb-6"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!currentTask) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-pte-gray-dark mb-2">Task not found</h2>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Tasks
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-pte-gray-dark">
              {currentTask.task_type} - Task #{currentTask.id}
            </h1>
            <p className="text-pte-gray-medium text-sm">
              {currentTask.navigation.current_position} of {currentTask.navigation.total_tasks} tasks
            </p>
          </div>
        </div>
      </div>

      {/* Timer Display */}
      <div className="mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-pte-gray-medium" />
                <span className="text-lg font-semibold">
                  {currentPhase === 'prepare' ? 'Prepare Time' : 
                   currentPhase === 'task' ? 'Task Time' : 'Completed'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-pte-blue">
                  {formatTime(timeRemaining)}
                </span>
                {currentPhase === 'prepare' && (
                  <span className="text-sm text-pte-gray-medium">
                    / {formatTime(prepareTime)}
                  </span>
                )}
                {currentPhase === 'task' && (
                  <span className="text-sm text-pte-gray-medium">
                    / {formatTime(taskTime)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={currentPhase === 'prepare' ? 'secondary' : 
                             currentPhase === 'task' ? 'default' : 'outline'}>
                {currentPhase === 'prepare' ? 'Preparation Phase' : 
                 currentPhase === 'task' ? 'Task Phase' : 'Time Up'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          onClick={() => navigateToTask('prev')}
          disabled={currentTask.navigation.is_first}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous Task
        </Button>

        <div className="text-sm text-pte-gray-medium">
          Task {currentTask.navigation.current_position} of {currentTask.navigation.total_tasks}
        </div>

        <Button
          variant="outline"
          onClick={() => navigateToTask('next')}
          disabled={currentTask.navigation.is_last}
          className="flex items-center gap-2"
        >
          Next Task
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Task Content */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Task Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            {currentTask.task_type !== "Summarize Written Text" && currentTask.task_type !== "Multiple Choice - Multiple Answers" && currentTask.task_type !== "Re-order Paragraphs" && currentTask.task_type !== "Fill in the Blanks - Reading" && currentTask.task_type !== "Multiple Choice - Listening" && currentTask.task_type !== "Fill in the Blanks - Listening" && currentTask.task_type !== "Fill in the Blanks - Reading (Dropdown)" && currentTask.task_type !== "Multiple Choice - Listening (Multiple Answers)" && currentTask.task_type !== "Highlight Correct Summary" && currentTask.task_type !== "Select Missing Word" && currentTask.task_type !== "Highlight Incorrect Words" && (
              <p className="text-pte-gray-dark leading-relaxed">
                {currentTask.task_content}
              </p>
            )}
            
            <TaskComponentFactory
              taskType={currentTask.task_type}
              taskContent={currentTask.task_content}
              primaryMediaUrl={currentTask.primary_media_url}
              answerOptions={currentTask.answer_options}
              expectedAnswer={currentTask.expected_answer}
              userAnswer={currentTask.student_response?.student_answer}
              showAnswer={isSubmitted}
              onRecordingComplete={(audioUrl) => {
                setRecordedAudioUrl(audioUrl);
                setStudentAnswer(audioUrl);
              }}
              onAnswerSubmit={(answer) => {
                setStudentAnswer(answer);
              }}
            />

          </div>
        </CardContent>
      </Card>

      {/* AI Scoring Section */}
      {isSubmitted && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">AI Scoring</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-green-800">Answer Submitted</h4>
                  <p className="text-sm text-green-600">
                    Submitted on {new Date().toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {currentTask.supports_ai_scoring && (
                    <Button
                      onClick={handleAIScoring}
                      disabled={isAIScoring}
                      className="flex items-center gap-2"
                    >
                      <Star className="h-4 w-4" />
                      {isAIScoring ? 'Scoring...' : aiScore ? `Score: ${aiScore}/90` : 'Get AI Score'}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={handleResubmit}
                    className="flex items-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    Resubmit
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
