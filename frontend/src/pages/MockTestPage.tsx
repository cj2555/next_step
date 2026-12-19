import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, FileText, Play, Pause, SkipForward, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { apiService, MockTest, PracticeTask } from "@/lib/api";
import { TaskComponentFactory } from "@/components/tasks/TaskComponentFactory";


export default function MockTestPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  
  const [mockTest, setMockTest] = useState<MockTest | null>(null);
  const [practiceTasks, setPracticeTasks] = useState<PracticeTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTask, setCurrentTask] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const [answer, setAnswer] = useState("");

  const currentTaskData = practiceTasks[currentTask];

  // Handlers for task components
  const handleRecordingComplete = (audioUrl: string) => {
    setAnswer(audioUrl);
  };

  const handleAnswerSubmit = (submittedAnswer: string) => {
    setAnswer(submittedAnswer);
  };

  useEffect(() => {
    const fetchMockTest = async () => {
      if (!testId) return;
      
      try {
        setLoading(true);
        const response = await apiService.getMockTest(parseInt(testId));
        setMockTest(response.data);
        setPracticeTasks(response.data.practice_tasks || []);
        setTotalTimeRemaining((response.data.duration_minutes || 180) * 60);
      } catch (error) {
        console.error('Failed to fetch mock test:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMockTest();
  }, [testId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Auto-advance to next task when time runs out
            handleNextTask();
            return 0;
          }
          return prev - 1;
        });
        
        setTotalTimeRemaining(prev => Math.max(0, prev - 1));
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, isPaused, timeRemaining]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const startTest = () => {
    setTestStarted(true);
    setIsRunning(true);
    if (currentTaskData) {
      // Set a default duration for each task (in seconds)
      setTimeRemaining(120); // 2 minutes per task
    }
  };

  const handleNextTask = () => {
    if (currentTask < practiceTasks.length - 1) {
      setCurrentTask(prev => prev + 1);
      setTimeRemaining(120); // 2 minutes per task
    } else {
      // Test completed
      setIsRunning(false);
      alert("Test completed!");
    }
    setAnswer("");
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const calculateProgress = () => {
    if (practiceTasks.length === 0) return 0;
    return (currentTask / practiceTasks.length) * 100;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h1 className="text-xl font-semibold text-gray-900">Loading Mock Test...</h1>
        </div>
      </div>
    );
  }

  if (!mockTest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Mock Test Not Found</h1>
          <Button onClick={() => navigate('/mock-tests')}>Back to Mock Tests</Button>
        </div>
      </div>
    );
  }

  if (!testStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-2xl mx-4">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <FileText className="h-16 w-16 text-blue-600 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{mockTest.title}</h1>
              <p className="text-gray-600">{mockTest.description}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-blue-50 p-4 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Duration</div>
                <div className="font-semibold">{mockTest.duration_minutes} minutes</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <FileText className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Questions</div>
                <div className="font-semibold">{mockTest.total_questions} questions</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <AlertCircle className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Tasks</div>
                <div className="font-semibold">{practiceTasks.length} tasks</div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">Test Information:</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center bg-gray-50 p-3 rounded">
                  <span className="font-medium">Total Tasks</span>
                  <div className="text-sm text-gray-600">
                    {practiceTasks.length} tasks
                  </div>
                </div>
                <div className="flex justify-between items-center bg-gray-50 p-3 rounded">
                  <span className="font-medium">Skill Categories</span>
                  <div className="text-sm text-gray-600">
                    {mockTest.skill_categories.map(cat => cat.category_name).join(', ')}
                  </div>
                </div>
              </div>
            </div>

            <Button 
              onClick={startTest}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
            >
              <Play className="h-5 w-5 mr-2" />
              Start Test
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header with timer and progress */}
      <div className="bg-gray-50 border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="text-lg font-semibold">
            {currentTaskData?.task_type?.task_name || 'Task'} - {currentTaskData?.task_type?.skill_category?.category_name || 'Unknown'}
          </div>
          <div className="text-sm text-gray-600">
            Task {currentTask + 1} of {practiceTasks.length}
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <div className="text-sm text-gray-600">Task Time</div>
            <div className="text-lg font-mono font-bold text-red-600">
              {formatTime(timeRemaining)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Total Time</div>
            <div className="text-lg font-mono font-bold">
              {formatTime(totalTimeRemaining)}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handlePause}
            className="flex items-center space-x-2"
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 py-2 bg-gray-50 border-b">
        <Progress value={calculateProgress()} className="h-2" />
        <div className="text-xs text-gray-600 mt-1">
          Overall Progress: {Math.round(calculateProgress())}%
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-6">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-4">{currentTaskData?.task_type?.task_name || 'Task'}</h2>
              
              {currentTaskData && (
                <TaskComponentFactory
                  taskType={currentTaskData.task_type?.task_name || ''}
                  taskContent={currentTaskData.task_content || ''}
                  primaryMediaUrl={currentTaskData.primary_media_url || undefined}
                  answerOptions={currentTaskData.answer_options || undefined}
                  expectedAnswer={currentTaskData.expected_answer || undefined}
                  onRecordingComplete={handleRecordingComplete}
                  onAnswerSubmit={handleAnswerSubmit}
                  hideInstructions={true}
                />
              )}
            </div>

            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={() => navigate('/mock-tests')}
                className="text-gray-600"
              >
                Exit Test
              </Button>
              
              <Button
                onClick={handleNextTask}
                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
              >
                <span>Next</span>
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
