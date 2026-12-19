import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Clock, Target, RotateCcw, Home, Trophy } from 'lucide-react';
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

interface ZenPracticeResultsPageProps {
  tasks?: PracticeTask[];
  userAnswers?: Record<number, string>;
  timeSpent?: number;
  totalTasks?: number;
}

const ZenPracticeResultsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { 
    tasks = [], 
    userAnswers = {}, 
    timeSpent = 0, 
    totalTasks = 0 
  } = location.state || {};

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const completedTasks = Object.keys(userAnswers).length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const averageTimePerTask = completedTasks > 0 ? timeSpent / completedTasks : 0;

  const handleStartNewSession = () => {
    navigate('/zen-practice');
  };

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  const handleReviewTasks = () => {
    navigate('/zen-practice/session', {
      state: {
        tasks,
        currentTaskIndex: 0,
        totalTasks,
        reviewMode: true
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-pte-gray-dark mb-2">Session Complete!</h1>
          <p className="text-pte-gray-medium">
            Great job completing your Zen Practice session
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-pte-teal-light rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="h-6 w-6 text-pte-teal" />
              </div>
              <div className="text-2xl font-bold text-pte-gray-dark mb-1">
                {completedTasks}/{totalTasks}
              </div>
              <div className="text-sm text-pte-gray-medium">Tasks Completed</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-pte-gray-dark mb-1">
                {formatTime(timeSpent)}
              </div>
              <div className="text-sm text-pte-gray-medium">Total Time</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-pte-gray-dark mb-1">
                {Math.round(completionRate)}%
              </div>
              <div className="text-sm text-pte-gray-medium">Completion Rate</div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Session Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm text-pte-gray-medium mb-2">
                  <span>Overall Progress</span>
                  <span>{Math.round(completionRate)}%</span>
                </div>
                <Progress value={completionRate} className="h-3" />
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-pte-gray-medium">Average time per task:</span>
                  <span className="font-medium text-pte-gray-dark ml-2">
                    {Math.round(averageTimePerTask)}s
                  </span>
                </div>
                <div>
                  <span className="text-pte-gray-medium">Task types practiced:</span>
                  <span className="font-medium text-pte-gray-dark ml-2">
                    {new Set(tasks.map(task => task.task_type?.task_name)).size}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Task Breakdown */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Task Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.map((task, index) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 bg-pte-gray-light rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      userAnswers[index] 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-pte-gray-dark">
                        {task.task_type?.task_name}
                      </div>
                      <div className="text-sm text-pte-gray-medium">
                        {userAnswers[index] ? 'Completed' : 'Skipped'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {userAnswers[index] && (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={handleStartNewSession}
            className="flex items-center gap-2 bg-pte-teal hover:bg-pte-teal-dark"
          >
            <RotateCcw className="h-4 w-4" />
            Start New Session
          </Button>
          
          <Button
            variant="outline"
            onClick={handleReviewTasks}
            className="flex items-center gap-2"
          >
            <Target className="h-4 w-4" />
            Review Tasks
          </Button>
          
          <Button
            variant="outline"
            onClick={handleGoHome}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Go to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ZenPracticeResultsPage;
