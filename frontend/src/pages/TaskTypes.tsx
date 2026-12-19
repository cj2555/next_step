import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Clock, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiService, TaskType } from "@/lib/api";

export default function TaskTypes() {
  const { skillCategoryId } = useParams<{ skillCategoryId: string }>();
  const navigate = useNavigate();
  const [taskTypes, setTaskTypes] = useState<TaskType[]>([]);
  const [loading, setLoading] = useState(true);
  const [skillCategoryName, setSkillCategoryName] = useState("");

  useEffect(() => {
    const fetchTaskTypes = async () => {
      if (!skillCategoryId) return;
      
      try {
        const response = await apiService.getTaskTypes(parseInt(skillCategoryId));
        setTaskTypes(response.data);
        
        // Get skill category name from the first task type
        if (response.data.length > 0) {
          const skillCategoriesResponse = await apiService.getSkillCategories();
          const category = skillCategoriesResponse.data.find(
            cat => cat.id === parseInt(skillCategoryId)
          );
          if (category) {
            setSkillCategoryName(category.category_name);
          }
        }
      } catch (error) {
        console.error('Failed to fetch task types:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTaskTypes();
  }, [skillCategoryId]);

  const handleTaskClick = (taskType: TaskType) => {
    // Navigate to practice tasks page
    navigate(`/practice-tasks/${taskType.id}`);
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-pte-gray-dark capitalize">
              {skillCategoryName} Tasks
            </h1>
            <p className="text-pte-gray-medium mt-1">
              Choose a task type to start practicing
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

        {/* Task Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {taskTypes.map((taskType) => (
            <Card
              key={taskType.id}
              className="hover:shadow-lg transition-shadow duration-200 cursor-pointer border-pte-gray-light"
              onClick={() => handleTaskClick(taskType)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-pte-teal rounded-lg flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-pte-gray-dark">
                      {taskType.task_name}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-pte-gray-medium text-sm mb-4">
                  {taskType.task_description || "Practice and improve your skills with this task type."}
                </p>
                <div className="flex items-center gap-4 text-xs text-pte-gray-medium">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>15-20 min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="h-3 w-3" />
                    <span>Beginner</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {taskTypes.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-pte-gray-light mx-auto mb-4" />
            <h3 className="text-lg font-medium text-pte-gray-dark mb-2">
              No tasks available
            </h3>
            <p className="text-pte-gray-medium">
              Task types for this skill category will be available soon.
            </p>
          </div>
        )}
      </div>
  );
}
