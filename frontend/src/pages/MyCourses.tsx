import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { myCourseApi } from "@/lib/api";

interface Course {
  id: number;
  title: string;
  description: string;
  cover_image: string;
  price: number;
  category: string;
  level: string;
  duration_hours: number;
  lessons_count: number;
}

interface MyCourse {
  id: number;
  user_id: number;
  course_id: number;
  purchased_at: string;
  purchase_price: number;
  is_active: boolean;
  completed_at: string | null;
  progress_percentage: number;
  course: Course;
}

export default function MyCourses() {
  const [myCourses, setMyCourses] = useState<MyCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        setLoading(true);
        const response = await myCourseApi.getAll(1); // Using user ID 1 for now
        if (response.success) {
          setMyCourses(response.data);
        } else {
          setError('Failed to fetch courses');
        }
      } catch (err) {
        setError('Error fetching courses');
        console.error('Error fetching my courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, []);

  const getStatusBadge = (course: MyCourse) => {
    if (course.completed_at) {
      return <Badge variant="default" className="bg-green-500">Completed</Badge>;
    } else if (course.progress_percentage > 0) {
      return <Badge variant="secondary">In Progress</Badge>;
    } else {
      return <Badge variant="outline">Not Started</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">My Courses</h1>
          <p className="text-pte-gray-medium">Loading your courses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">My Courses</h1>
          <p className="text-red-500">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">My Courses</h1>
        <p className="text-pte-gray-medium">
          {myCourses.length > 0 
            ? `You have ${myCourses.length} enrolled course${myCourses.length > 1 ? 's' : ''}`
            : 'You haven\'t enrolled in any courses yet'
          }
        </p>
      </div>
      
      {myCourses.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-pte-gray-medium">No courses found. Start your PTE journey by enrolling in a course!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myCourses.map((myCourse) => (
            <Card key={myCourse.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{myCourse.course.title}</CardTitle>
                  {getStatusBadge(myCourse)}
                </div>
                <p className="text-sm text-pte-gray-medium capitalize">
                  {myCourse.course.category} • {myCourse.course.level}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-pte-gray-medium text-sm">
                  {myCourse.course.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{myCourse.progress_percentage}%</span>
                  </div>
                  <Progress value={myCourse.progress_percentage} className="h-2" />
                </div>

                <div className="text-xs text-pte-gray-medium space-y-1">
                  <p>Purchased: {formatDate(myCourse.purchased_at)}</p>
                  <p>Duration: {myCourse.course.duration_hours}h • {myCourse.course.lessons_count} lessons</p>
                  <p>Price: ${myCourse.purchase_price}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
