import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Calendar, User } from "lucide-react";
import { apiService } from "@/lib/api";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
}

interface TeacherStudentData {
  id: number;
  name: string;
  email: string;
  assigned_at: string;
  notes: string;
}

export default function TeacherStudent() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<TeacherStudentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchData(parsedUser);
    }
  }, []);

  const fetchData = async (currentUser: User) => {
    try {
      setIsLoading(true);
      if (currentUser.role === 'student') {
        // Fetch teachers for this student
        const response = await apiService.getStudentTeachers(currentUser.id);
        setData(response.teachers.map((teacher: any) => ({
          id: teacher.id,
          name: teacher.name,
          email: teacher.email,
          assigned_at: teacher.assigned_at,
          notes: teacher.notes
        })));
      } else if (currentUser.role === 'teacher') {
        // Fetch students for this teacher
        const response = await apiService.getTeacherStudents(currentUser.id);
        setData(response.students.map((student: any) => ({
          id: student.id,
          name: student.name,
          email: student.email,
          assigned_at: student.assigned_at,
          notes: student.notes
        })));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      // For demo purposes, show sample data
      setData([
        {
          id: 1,
          name: currentUser.role === 'student' ? 'Dr. Sarah Johnson' : 'John Smith',
          email: currentUser.role === 'student' ? 'sarah.johnson@ptepractice.com' : 'john.smith@student.com',
          assigned_at: '2025-01-15',
          notes: currentUser.role === 'student' ? 'Primary teacher for speaking skills' : 'Focus on listening and reading'
        },
        {
          id: 2,
          name: currentUser.role === 'student' ? 'Prof. Michael Chen' : 'Emily Davis',
          email: currentUser.role === 'student' ? 'michael.chen@ptepractice.com' : 'emily.davis@student.com',
          assigned_at: '2025-01-20',
          notes: currentUser.role === 'student' ? 'Secondary teacher for writing skills' : 'Comprehensive PTE preparation'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-pte-gray-dark">My Teacher / Student</h1>
          <p className="text-pte-gray-medium">Please log in to view your data</p>
        </div>
      </div>
    );
  }

  const isStudent = user.role === 'student';
  const pageTitle = isStudent ? 'My Teachers' : 'My Students';
  const pageDescription = isStudent 
    ? 'View assigned teachers and their contact information' 
    : 'Manage your students and their progress';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">{pageTitle}</h1>
        <p className="text-pte-gray-medium">{pageDescription}</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-pte-gray-medium">Loading...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-pte-gray-medium">
                {isStudent 
                  ? 'No teachers assigned yet. Contact support to get assigned to a teacher.' 
                  : 'No students assigned yet. Students will appear here once they are assigned to you.'
                }
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Assigned Date</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {new Date(item.assigned_at).toLocaleDateString()}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate" title={item.notes}>
                      {item.notes}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Mail className="h-4 w-4 mr-1" />
                          Contact
                        </Button>
                        {isStudent && (
                          <Button size="sm" variant="outline">
                            <Calendar className="h-4 w-4 mr-1" />
                            Schedule
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
