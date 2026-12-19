import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Play, Settings, Clock } from 'lucide-react';
import { apiClient } from '@/lib/api';

const ZenPracticePage = () => {
  const navigate = useNavigate();
  const [taskCount, setTaskCount] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartPractice = async () => {
    setIsLoading(true);
    
    try {
      // Fetch random practice tasks from backend using apiClient
      const response = await apiClient.post('/practice-tasks/random', {
        count: taskCount,
        task_types: 'all' // or specific types
      });

      // Navigate to practice session with tasks
      navigate('/zen-practice/session', { 
        state: { 
          tasks: response.data || response,
          currentTaskIndex: 0,
          totalTasks: taskCount
        }
      });
    } catch (error) {
      console.error('Error starting practice session:', error);
      // For demo purposes, create mock tasks
      const mockTasks = Array.from({ length: taskCount }, (_, index) => ({
        id: `task-${index + 1}`,
        task_type: {
          task_name: ['Read Aloud', 'Repeat Sentence', 'Describe Image', 'Answer Short Question', 'Summarize Written Text'][index % 5]
        },
        task_content: `This is practice task ${index + 1} content.`,
        primary_media_url: index % 3 === 0 ? 'https://example.com/audio.mp3' : undefined,
        answer_options: index % 2 === 0 ? { 'A': 'Option A', 'B': 'Option B', 'C': 'Option C' } : undefined,
        expected_answer: 'Sample answer'
      }));
      
      navigate('/zen-practice/session', { 
        state: { 
          tasks: mockTasks,
          currentTaskIndex: 0,
          totalTasks: taskCount
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-pte-teal-light rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="h-8 w-8 text-pte-teal" />
          </div>
          <h1 className="text-3xl font-bold text-pte-gray-dark mb-2">Zen Practice</h1>
          <p className="text-pte-gray-medium">
            Practice with randomly selected tasks to improve your PTE skills
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Practice Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-pte-gray-dark">
                  Number of Tasks
                </label>
                <span className="text-lg font-semibold text-pte-teal">
                  {taskCount}
                </span>
              </div>
              
              <div className="px-4">
                <Slider
                  value={[taskCount]}
                  onValueChange={(value) => setTaskCount(value[0])}
                  min={1}
                  max={20}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-pte-gray-light mt-2">
                  <span>1</span>
                  <span>20</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-pte-gray-medium" />
                <span className="text-pte-gray-medium">Estimated time:</span>
                <span className="font-medium text-pte-gray-dark">
                  {Math.ceil(taskCount * 2.5)} minutes
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-pte-gray-medium" />
                <span className="text-pte-gray-medium">Task types:</span>
                <span className="font-medium text-pte-gray-dark">Mixed</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button
            onClick={handleStartPractice}
            disabled={isLoading}
            size="lg"
            className="bg-pte-teal hover:bg-pte-teal-dark text-white px-8 py-3"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Starting Practice...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Play className="h-5 w-5" />
                Start Zen Practice
              </div>
            )}
          </Button>
        </div>

        <div className="mt-8 p-4 bg-pte-gray-light rounded-lg">
          <h3 className="font-medium text-pte-gray-dark mb-2">How Zen Practice Works</h3>
          <ul className="text-sm text-pte-gray-medium space-y-1">
            <li>• Random tasks are selected from all PTE task types</li>
            <li>• Practice at your own pace with no time pressure</li>
            <li>• Get instant feedback on your performance</li>
            <li>• Track your progress and improvement over time</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ZenPracticePage;
