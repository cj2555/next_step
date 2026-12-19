import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { courseApi } from "@/lib/api";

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
  is_active: boolean;
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'speaking', label: 'Speaking' },
    { value: 'writing', label: 'Writing' },
    { value: 'reading', label: 'Reading' },
    { value: 'listening', label: 'Listening' },
    { value: 'full_test', label: 'Full Test' },
    { value: 'general', label: 'General' }
  ];

  const levels = [
    { value: 'all', label: 'All Levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' }
  ];

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const params: { category?: string; level?: string } = {};
        if (selectedCategory !== 'all') params.category = selectedCategory;
        if (selectedLevel !== 'all') params.level = selectedLevel;
        
        const response = await courseApi.getAll(params);
        if (response.success) {
          setCourses(response.data);
        } else {
          setError('Failed to fetch courses');
        }
      } catch (err) {
        setError('Error fetching courses');
        console.error('Error fetching courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [selectedCategory, selectedLevel]);

  const getCategoryBadge = (category: string) => {
    const categoryColors: { [key: string]: string } = {
      speaking: 'bg-blue-500',
      writing: 'bg-green-500',
      reading: 'bg-purple-500',
      listening: 'bg-orange-500',
      full_test: 'bg-red-500',
      general: 'bg-gray-500'
    };
    
    return (
      <Badge className={categoryColors[category] || 'bg-gray-500'}>
        {category.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getLevelBadge = (level: string) => {
    const levelColors: { [key: string]: string } = {
      beginner: 'bg-green-100 text-green-800',
      intermediate: 'bg-yellow-100 text-yellow-800',
      advanced: 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge variant="outline" className={levelColors[level] || ''}>
        {level.charAt(0).toUpperCase() + level.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">Available Courses</h1>
          <p className="text-pte-gray-medium">Loading courses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">Available Courses</h1>
          <p className="text-red-500">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">Available Courses</h1>
        <p className="text-pte-gray-medium">Choose from our comprehensive PTE preparation courses</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex gap-2">
          {categories.map((category) => (
            <Button
              key={category.value}
              variant={selectedCategory === category.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.value)}
            >
              {category.label}
            </Button>
          ))}
        </div>
        
        <div className="flex gap-2">
          {levels.map((level) => (
            <Button
              key={level.value}
              variant={selectedLevel === level.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedLevel(level.value)}
            >
              {level.label}
            </Button>
          ))}
        </div>
      </div>
      
      {courses.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-pte-gray-medium">No courses found matching your criteria.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-pte-blue">${course.price}</div>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {getCategoryBadge(course.category)}
                  {getLevelBadge(course.level)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-pte-gray-medium text-sm">
                  {course.description}
                </p>
                
                <div className="text-xs text-pte-gray-medium space-y-1">
                  <p>Duration: {course.duration_hours}h • {course.lessons_count} lessons</p>
                </div>

                <Button className="w-full" variant="default">
                  Enroll Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
