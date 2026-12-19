import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, Clock, Target, CheckCircle, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiService, PracticeTask, TaskType } from "@/lib/api";

export default function PracticeTasks() {
  const { taskTypeId } = useParams<{ taskTypeId: string }>();
  const navigate = useNavigate();
  const [practiceTasks, setPracticeTasks] = useState<PracticeTask[]>([]);
  const [taskType, setTaskType] = useState<TaskType | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(false);

  useEffect(() => {
    const fetchPracticeTasks = async () => {
      if (!taskTypeId) return;
      
      try {
        // Fetch task type details first
        const taskTypesResponse = await apiService.getTaskTypes();
        const foundTaskType = taskTypesResponse.data.find(
          type => type.id === parseInt(taskTypeId)
        );
        setTaskType(foundTaskType || null);

        // Fetch practice tasks
        const response = await apiService.getPracticeTasks(parseInt(taskTypeId), currentPage);
        setPracticeTasks(response.data);
        setHasMorePages(response.pagination.has_more_pages);
      } catch (error) {
        console.error('Failed to fetch practice tasks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPracticeTasks();
  }, [taskTypeId, currentPage]);

  const handleTaskClick = (task: PracticeTask) => {
    navigate(`/practice-tasks/${taskTypeId}/task/${task.id}`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress':
        return <Circle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Circle className="h-4 w-4 text-gray-300" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-4">
          <h1 className="text-3xl font-bold text-pte-gray-dark">
            {taskType?.task_name} Practice Tasks
          </h1>
          <p className="text-pte-gray-medium mt-1">
            {taskType?.task_description || "Practice and improve your skills with these tasks."}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>

      {/* Practice Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {practiceTasks.map((task) => (
          <Card
            key={task.id}
            className="hover:shadow-lg transition-shadow duration-200 cursor-pointer border-pte-gray-light"
            onClick={() => handleTaskClick(task)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-pte-teal rounded-lg flex items-center justify-center">
                    <Play className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-pte-gray-dark">
                      Task #{task.id}
                    </CardTitle>
                  </div>
                </div>
                {getStatusIcon(task.student_response?.status || 'not_started')}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-pte-gray-medium text-sm mb-4 line-clamp-3">
                {task.task_content.length > 100 
                  ? `${task.task_content.substring(0, 100)}...` 
                  : task.task_content}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-pte-gray-medium">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>5-10 min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="h-3 w-3" />
                    <span>{task.supports_ai_scoring ? 'AI Scored' : 'Manual'}</span>
                  </div>
                </div>
                <span className="text-xs text-pte-gray-medium">
                  {getStatusText(task.student_response?.status || 'not_started')}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {hasMorePages && (
        <div className="flex justify-center mt-8">
          <Button
            onClick={() => setCurrentPage(prev => prev + 1)}
            variant="outline"
            className="flex items-center gap-2"
          >
            Load More Tasks
          </Button>
        </div>
      )}

      {practiceTasks.length === 0 && (
        <div className="text-center py-12">
          <Play className="h-12 w-12 text-pte-gray-light mx-auto mb-4" />
          <h3 className="text-lg font-medium text-pte-gray-dark mb-2">
            No practice tasks available
          </h3>
          <p className="text-pte-gray-medium">
            Practice tasks for this task type will be available soon.
          </p>
        </div>
      )}
    </div>
  );
}
