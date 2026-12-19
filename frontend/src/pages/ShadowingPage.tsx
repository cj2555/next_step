import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, Play, Pause, Volume2, Clock, Target, ArrowLeft } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface PracticeTask {
  id: number;
  task_content: string;
  primary_media_url?: string;
  task_type: {
    task_name: string;
  };
  student_response?: {
    id: number;
    student_answer: string;
    response_submitted_at: string;
    status: string;
  };
}

const ShadowingPage = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<PracticeTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [shadowingMode, setShadowingMode] = useState<'listen' | 'shadow' | 'compare'>('listen');

  const currentTask = tasks[currentTaskIndex];

  useEffect(() => {
    fetchReadAloudTasks();
  }, []);

  const fetchReadAloudTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch Read Aloud tasks specifically for shadowing
      const response = await apiClient.get('/practice-tasks?task_type_id=1&per_page=50'); // Assuming Read Aloud has task_type_id=1
      
      if (response.success && response.data) {
        setTasks(response.data);
      } else {
        throw new Error('Failed to fetch tasks');
      }
    } catch (err) {
      console.error('Error fetching Read Aloud tasks:', err);
      setError('Failed to load shadowing tasks');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = () => {
    if (currentTask?.primary_media_url) {
      setIsPlaying(true);
      // In a real implementation, you would use a proper audio player
      setTimeout(() => setIsPlaying(false), 3000);
    }
  };

  const handleStartShadowing = () => {
    setShadowingMode('shadow');
    setIsRecording(true);
    // In a real implementation, you would start recording
    setTimeout(() => {
      setIsRecording(false);
      setShadowingMode('compare');
    }, 3000);
  };

  const handleNextTask = () => {
    if (currentTaskIndex < tasks.length - 1) {
      setCurrentTaskIndex(prev => prev + 1);
      setShadowingMode('listen');
    }
  };

  const handlePreviousTask = () => {
    if (currentTaskIndex > 0) {
      setCurrentTaskIndex(prev => prev - 1);
      setShadowingMode('listen');
    }
  };

  const getModeDescription = () => {
    switch (shadowingMode) {
      case 'listen':
        return 'Listen carefully to the audio and understand the pronunciation, rhythm, and intonation.';
      case 'shadow':
        return 'Now repeat after the speaker. Try to match their pronunciation, rhythm, and pace.';
      case 'compare':
        return 'Compare your recording with the original. Notice the differences and practice again.';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading shadowing tasks...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Tasks</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={fetchReadAloudTasks}>Try Again</Button>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Shadowing Tasks Available</h1>
          <p className="text-gray-600 mb-6">There are no Read Aloud tasks available for shadowing practice.</p>
          <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shadowing Practice</h1>
            <p className="text-gray-600">Improve your pronunciation by shadowing Read Aloud tasks</p>
          </div>
        </div>
        <Badge variant="secondary" className="text-sm">
          Task {currentTaskIndex + 1} of {tasks.length}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{Math.round(((currentTaskIndex + 1) / tasks.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-teal-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentTaskIndex + 1) / tasks.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Current Task */}
      {currentTask && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mic className="h-5 w-5 mr-2" />
              Read Aloud - Shadowing Practice
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Mode Indicator */}
            <div className="mb-6">
              <div className="flex items-center space-x-4 mb-4">
                <div className={`flex items-center px-3 py-2 rounded-lg ${
                  shadowingMode === 'listen' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Volume2 className="h-4 w-4 mr-2" />
                  Listen
                </div>
                <div className={`flex items-center px-3 py-2 rounded-lg ${
                  shadowingMode === 'shadow' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Mic className="h-4 w-4 mr-2" />
                  Shadow
                </div>
                <div className={`flex items-center px-3 py-2 rounded-lg ${
                  shadowingMode === 'compare' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Target className="h-4 w-4 mr-2" />
                  Compare
                </div>
              </div>
              <p className="text-gray-600 text-sm">{getModeDescription()}</p>
            </div>

            {/* Task Content */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-medium text-gray-900 mb-4">Text to Read:</h3>
              <p className="text-gray-700 leading-relaxed text-lg">
                {currentTask.task_content}
              </p>
            </div>

            {/* Audio Player */}
            {currentTask.primary_media_url && (
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-4">Audio:</h3>
                <div className="flex items-center justify-center p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <Button
                    onClick={handlePlayAudio}
                    disabled={isPlaying}
                    className="flex items-center"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 mr-2" />
                    ) : (
                      <Play className="h-5 w-5 mr-2" />
                    )}
                    {isPlaying ? 'Playing...' : 'Play Audio'}
                  </Button>
                </div>
              </div>
            )}

            {/* Shadowing Controls */}
            <div className="flex items-center justify-center space-x-4">
              {shadowingMode === 'listen' && (
                <Button onClick={handleStartShadowing} size="lg">
                  <Mic className="h-5 w-5 mr-2" />
                  Start Shadowing
                </Button>
              )}
              
              {shadowingMode === 'shadow' && (
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Mic className="h-8 w-8 text-white" />
                  </div>
                  <p className="text-red-600 font-medium">Recording... Speak now!</p>
                </div>
              )}
              
              {shadowingMode === 'compare' && (
                <div className="text-center">
                  <p className="text-green-600 font-medium mb-4">Recording Complete!</p>
                  <Button onClick={() => setShadowingMode('listen')}>
                    Practice Again
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePreviousTask}
          disabled={currentTaskIndex === 0}
        >
          Previous Task
        </Button>
        
        <div className="flex items-center space-x-2">
          {tasks.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentTaskIndex(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentTaskIndex
                  ? 'bg-teal-500'
                  : index < currentTaskIndex
                  ? 'bg-teal-200'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
        
        <Button
          onClick={handleNextTask}
          disabled={currentTaskIndex === tasks.length - 1}
        >
          Next Task
        </Button>
      </div>
    </div>
  );
};

export default ShadowingPage;
