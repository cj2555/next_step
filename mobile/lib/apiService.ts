import { authUtils, navigationService } from './index';

// Types
export interface SkillCategory {
  id: number;
  category_name: string;
  category_description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface TaskType {
  id: number;
  task_name: string;
  skill_category_id: number;
  task_description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PracticeTask {
  id: number;
  task_content: string;
  primary_media_url: string | null;
  answer_options: Record<string, string> | null;
  expected_answer: string | null;
  supports_ai_scoring: boolean;
  task_type: string;
  media_files: any[];
  student_response: StudentResponse | null;
}

export interface StudentResponse {
  id: number;
  task_presented_at: string | null;
  response_submitted_at: string | null;
  student_answer: string | null;
  ai_generated_score: number | null;
  teacher_score: number | null;
  is_correct: boolean | null;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface VocabularyBook {
  id: number;
  title: string;
  description: string | null;
  category: string;
  level: string;
  is_active: boolean;
  total_words: number;
  created_at: string;
  updated_at: string;
  active_vocabulary_words?: VocabularyWord[];
}

export interface VocabularyWord {
  id: number;
  vocabulary_book_id: number;
  word: string;
  definition: string;
  examples: string | null;
  part_of_speech: string | null;
  pronunciation: string | null;
  difficulty_level: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginationInfo {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface MockTest {
  id: number;
  title: string;
  description: string | null;
  test_type: 'full' | 'section';
  duration_minutes: number | null;
  total_questions: number | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  skill_categories: SkillCategory[];
  practice_tasks?: PracticeTask[];
}

export interface VideoCourse {
  id: number;
  title: string;
  description: string;
  thumbnail_url: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CourseVideo {
  id: number;
  video_course_id: number;
  task_type_id: number | null;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  duration_seconds: number | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  task_type?: TaskType;
}

class ApiService {
  private baseUrl: string = 'https://api.nextsteppte.com/api'; // Updated to match frontend
  private token: string | null = null;

  constructor() {
    this.initializeToken();
  }

  private async initializeToken() {
    this.token = await authUtils.getToken();
  }

  private async refreshToken() {
    this.token = await authUtils.getToken();
    console.log('API Service - Token refreshed:', this.token ? 'Present' : 'Missing');
  }

  private async getHeaders(): Promise<HeadersInit> {
    const token = await authUtils.getToken();
    console.log('API Request - Token:', token ? `${token.substring(0, 20)}...` : 'No token');
    
    if (!token) {
      console.log('API Request - No token found, redirecting to login');
      navigationService.resetToLogin();
      throw new Error('No authentication token found');
    }
    
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
    console.log('API Request - Headers:', headers);
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T> & { pagination?: PaginationInfo }> {
    console.log('API Response - Status:', response.status, 'URL:', response.url);
    
    if (response.status === 401) {
      // Token expired or invalid, redirect to login
      console.log('API Response - 401 Unauthorized, redirecting to login');
      navigationService.resetToLogin();
      throw new Error('Authentication required');
    }

    if (!response.ok) {
      // Log the error response details
      try {
        const contentType = response.headers.get('content-type');
        console.log('API Error - Content-Type:', contentType);
        
        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          console.error('API Error Response (JSON):', {
            status: response.status,
            statusText: response.statusText,
            url: response.url,
            errorData: errorData
          });
          throw new Error(`HTTP error! status: ${response.status} - ${errorData.message || response.statusText}`);
        } else {
          // Handle HTML responses (like login redirects)
          const htmlText = await response.text();
          console.error('API Error Response (HTML):', {
            status: response.status,
            statusText: response.statusText,
            url: response.url,
            htmlPreview: htmlText.substring(0, 500) + '...',
            fullResponse: htmlText
          });
          
          if (response.status === 500 && htmlText.includes('<!DOCTYPE html>')) {
            throw new Error(`Server error! The API returned HTML instead of JSON. This usually means authentication failed or the endpoint doesn't exist.`);
          }
          
          throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
        }
      } catch (parseError) {
        console.error('API Error Response (parse failed):', {
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          parseError: parseError
        });
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }
    }

    // Ensure we have JSON content
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API Response - Not JSON:', {
        contentType: contentType,
        url: response.url
      });
      throw new Error('API returned non-JSON response');
    }

    const data = await response.json();
    console.log('API Response - Success:', data);
    
    // Transform pagination to match frontend expectations
    if (data.pagination) {
      data.pagination = {
        ...data.pagination,
        total_pages: data.pagination.last_page,
      };
    }
    
    return data;
  }

  async getSkillCategories(): Promise<ApiResponse<SkillCategory[]>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/skill-categories`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<SkillCategory[]>(response);
    } catch (error) {
      console.error('Error fetching skill categories:', error);
      throw error;
    }
  }

  async getTaskTypes(skillCategoryId?: number): Promise<ApiResponse<TaskType[]>> {
    try {
      const headers = await this.getHeaders();
      const url = skillCategoryId 
        ? `${this.baseUrl}/task-types?skill_category_id=${skillCategoryId}`
        : `${this.baseUrl}/task-types`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<TaskType[]>(response);
    } catch (error) {
      console.error('Error fetching task types:', error);
      throw error;
    }
  }

  async getPracticeTasks(taskTypeId: number, page: number = 1, perPage: number = 10): Promise<ApiResponse<PracticeTask[]>> {
    try {
      const headers = await this.getHeaders();
      const params = new URLSearchParams({
        task_type_id: taskTypeId.toString(),
        page: page.toString(),
        per_page: perPage.toString(),
      });
      
      const response = await fetch(`${this.baseUrl}/practice-tasks?${params}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<PracticeTask[]>(response);
    } catch (error) {
      console.error('Error fetching practice tasks:', error);
      throw error;
    }
  }

  async getPracticeTask(taskTypeId: number, taskId: number): Promise<ApiResponse<PracticeTask & { navigation: any }>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/practice-tasks/${taskTypeId}/task/${taskId}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<PracticeTask & { navigation: any }>(response);
    } catch (error) {
      console.error('Error fetching practice task:', error);
      throw error;
    }
  }

  async submitTaskAnswer(taskId: number, answer: string): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/practice-tasks/${taskId}/submit`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ answer }),
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error submitting task answer:', error);
      throw error;
    }
  }

  async getAIScore(taskId: number): Promise<ApiResponse<{ score: number }>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/practice-tasks/${taskId}/ai-score`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<{ score: number }>(response);
    } catch (error) {
      console.error('Error getting AI score:', error);
      throw error;
    }
  }

  async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> {
    try {
      const loginUrl = `${this.baseUrl}/auth/login`;
      console.log('Login - URL:', loginUrl);
      console.log('Login - Data:', { email, password: '***' });
      
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('Login - Response Status:', response.status);
      console.log('Login - Response Headers:', Object.fromEntries(response.headers.entries()));

      // Handle 401 like frontend
      if (response.status === 401) {
        console.log('Login - 401 Unauthorized');
        throw new Error('Unauthorized - invalid credentials');
      }

      // Parse JSON response
      const data = await response.json();
      console.log('Login - Response Data:', data);

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      // Store token and user data like frontend
      if (data.token && data.user) {
        await authUtils.login(data.token, data.user);
        this.token = data.token;
        
        return {
          data: { token: data.token, user: data.user },
          success: true,
          message: 'Login successful'
        };
      }

      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  }

  async register(userData: any): Promise<ApiResponse<{ token: string; user: any }>> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const result = await this.handleResponse<{ token: string; user: any }>(response);
      
      if (result.success) {
        await authUtils.login(result.data.token, result.data.user);
        this.token = result.data.token;
      }

      return result;
    } catch (error) {
      console.error('Error during registration:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/auth/me`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error getting current user:', error);
      throw error;
    }
  }

  async updateProfile(profileData: { name?: string; email?: string }): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/auth/profile`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(profileData),
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  async updatePassword(passwordData: { 
    current_password: string; 
    new_password: string; 
    confirm_password: string; 
  }): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/auth/password`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(passwordData),
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  }

  async logout(): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/auth/logout`, {
        method: 'POST',
        headers,
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  }

  async getRandomTasks(count: number = 5, taskTypes: string = 'all'): Promise<ApiResponse<PracticeTask[]>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/practice-tasks/random`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ count, task_types: taskTypes }),
      });

      return await this.handleResponse<PracticeTask[]>(response);
    } catch (error) {
      console.error('Error getting random tasks:', error);
      throw error;
    }
  }

  // Vocabulary Books API methods
  async getVocabularyBooks(
    page: number = 1, 
    perPage: number = 10, 
    category?: string, 
    level?: string
  ): Promise<ApiResponse<VocabularyBook[]>> {
    try {
      const headers = await this.getHeaders();
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (category) params.append('category', category);
      if (level) params.append('level', level);

      const response = await fetch(`${this.baseUrl}/vocabulary-books?${params}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<VocabularyBook[]>(response);
    } catch (error) {
      console.error('Error fetching vocabulary books:', error);
      throw error;
    }
  }

  async getVocabularyBook(bookId: number): Promise<ApiResponse<VocabularyBook>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/vocabulary-books/${bookId}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<VocabularyBook>(response);
    } catch (error) {
      console.error('Error fetching vocabulary book:', error);
      throw error;
    }
  }

  async getVocabularyWords(
    bookId: number,
    page: number = 1,
    perPage: number = 20,
    search?: string,
    difficulty?: number,
    partOfSpeech?: string
  ): Promise<ApiResponse<VocabularyWord[]> & { pagination?: PaginationInfo }> {
    try {
      const headers = await this.getHeaders();
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (search) params.append('search', search);
      if (difficulty) params.append('difficulty', difficulty.toString());
      if (partOfSpeech) params.append('part_of_speech', partOfSpeech);

      const response = await fetch(`${this.baseUrl}/vocabulary-books/${bookId}/words?${params}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<VocabularyWord[]>(response);
    } catch (error) {
      console.error('Error fetching vocabulary words:', error);
      throw error;
    }
  }

  async searchVocabularyWords(
    search: string,
    page: number = 1,
    perPage: number = 20
  ): Promise<ApiResponse<VocabularyWord[]>> {
    try {
      const headers = await this.getHeaders();
      const params = new URLSearchParams({
        search,
        page: page.toString(),
        per_page: perPage.toString(),
      });

      const response = await fetch(`${this.baseUrl}/vocabulary-books/search/words?${params}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<VocabularyWord[]>(response);
    } catch (error) {
      console.error('Error searching vocabulary words:', error);
      throw error;
    }
  }

  async getVocabularyFilters(): Promise<ApiResponse<{
    categories: string[];
    levels: string[];
    parts_of_speech: string[];
  }>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/vocabulary-books/filters`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<{
        categories: string[];
        levels: string[];
        parts_of_speech: string[];
      }>(response);
    } catch (error) {
      console.error('Error fetching vocabulary filters:', error);
      throw error;
    }
  }

  // Mock Tests API methods
  async getMockTests(testType?: 'full' | 'section'): Promise<ApiResponse<MockTest[]>> {
    try {
      const headers = await this.getHeaders();
      const params = new URLSearchParams();
      if (testType) params.append('test_type', testType);

      const response = await fetch(`${this.baseUrl}/mock-tests?${params}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<MockTest[]>(response);
    } catch (error) {
      console.error('Error fetching mock tests:', error);
      throw error;
    }
  }

  async getMockTestsBySkillCategory(skillCategoryId: number): Promise<ApiResponse<MockTest[]>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/mock-tests/skill-category/${skillCategoryId}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<MockTest[]>(response);
    } catch (error) {
      console.error('Error fetching mock tests by skill category:', error);
      throw error;
    }
  }

  async getMockTest(testId: number): Promise<ApiResponse<MockTest>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/mock-tests/${testId}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<MockTest>(response);
    } catch (error) {
      console.error('Error fetching mock test:', error);
      throw error;
    }
  }


  // Generic GET method for custom endpoints
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      console.error(`Error fetching from ${endpoint}:`, error);
      throw error;
    }
  }

  // Generic POST method for custom endpoints
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers,
        body: data ? JSON.stringify(data) : undefined,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      console.error(`Error posting to ${endpoint}:`, error);
      throw error;
    }
  }

  // Generic PUT method for custom endpoints
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'PUT',
        headers,
        body: data ? JSON.stringify(data) : undefined,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      console.error(`Error putting to ${endpoint}:`, error);
      throw error;
    }
  }

  // Generic DELETE method for custom endpoints
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'DELETE',
        headers,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      console.error(`Error deleting from ${endpoint}:`, error);
      throw error;
    }
  }

  // Guide Topics API methods
  async getGuideTopic(topicNumber: number): Promise<ApiResponse<{ content: string; title: string }>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/guide-topics/topic/${topicNumber}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<{ content: string; title: string }>(response);
    } catch (error) {
      console.error('Error fetching guide topic:', error);
      throw error;
    }
  }

  async getGuideTopics(): Promise<ApiResponse<any[]>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/guide-topics`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<any[]>(response);
    } catch (error) {
      console.error('Error fetching guide topics:', error);
      throw error;
    }
  }

  // Notifications API methods
  async getNotifications(page: number = 1, perPage: number = 20, type?: string, isRead?: boolean): Promise<ApiResponse<any[]>> {
    try {
      const headers = await this.getHeaders();
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (type) params.append('type', type);
      if (isRead !== undefined) params.append('is_read', isRead.toString());

      const response = await fetch(`${this.baseUrl}/notifications?${params}`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<any[]>(response);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  async getUnreadNotificationsCount(): Promise<ApiResponse<{ unread_count: number }>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/notifications/unread-count`, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<{ unread_count: number }>(response);
    } catch (error) {
      console.error('Error fetching unread notifications count:', error);
      throw error;
    }
  }

  async markNotificationAsRead(notificationId: number): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/notifications/${notificationId}/mark-as-read`, {
        method: 'PUT',
        headers,
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/notifications/mark-all-as-read`, {
        method: 'PUT',
        headers,
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  async deleteNotification(notificationId: number): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers,
      });

      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Target Tracker API methods
  async getTargetTracker(): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/target-tracker`, {
        method: 'GET',
        headers,
      });
      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error fetching target tracker:', error);
      throw error;
    }
  }

  async createTargetTracker(targetData: {
    exam_date: string;
    overall_target: number;
    speaking_target: number;
    writing_target: number;
    reading_target: number;
    listening_target: number;
  }): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/target-tracker`, {
        method: 'POST',
        headers,
        body: JSON.stringify(targetData),
      });
      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error creating target tracker:', error);
      throw error;
    }
  }

  async updateTargetScores(scores: {
    overall_current?: number;
    speaking_current?: number;
    writing_current?: number;
    reading_current?: number;
    listening_current?: number;
  }): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/target-tracker/scores`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(scores),
      });
      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error updating target scores:', error);
      throw error;
    }
  }

  async deleteTargetTracker(): Promise<ApiResponse<any>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/target-tracker`, {
        method: 'DELETE',
        headers,
      });
      return await this.handleResponse<any>(response);
    } catch (error) {
      console.error('Error deleting target tracker:', error);
      throw error;
    }
  }

  // Video Course API methods
  async getVideoCourses(): Promise<ApiResponse<VideoCourse[]>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/video-courses`, {
        method: 'GET',
        headers,
      });
      return await this.handleResponse<VideoCourse[]>(response);
    } catch (error) {
      console.error('Error fetching video courses:', error);
      throw error;
    }
  }

  async getVideoCourse(courseId: number): Promise<ApiResponse<VideoCourse>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/video-courses/${courseId}`, {
        method: 'GET',
        headers,
      });
      return await this.handleResponse<VideoCourse>(response);
    } catch (error) {
      console.error('Error fetching video course:', error);
      throw error;
    }
  }

  async getCourseVideos(courseId: number): Promise<ApiResponse<{ course: VideoCourse; videos: CourseVideo[] }>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/video-courses/${courseId}/videos`, {
        method: 'GET',
        headers,
      });
      return await this.handleResponse<{ course: VideoCourse; videos: CourseVideo[] }>(response);
    } catch (error) {
      console.error('Error fetching course videos:', error);
      throw error;
    }
  }

  async getCourseVideo(courseId: number, videoId: number): Promise<ApiResponse<CourseVideo>> {
    try {
      const headers = await this.getHeaders();
      const response = await fetch(`${this.baseUrl}/video-courses/${courseId}/videos/${videoId}`, {
        method: 'GET',
        headers,
      });
      return await this.handleResponse<CourseVideo>(response);
    } catch (error) {
      console.error('Error fetching course video:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();

// Vocabulary API wrapper to match the expected interface
export const vocabularyApi = {
  getBooks: (page: number = 1, perPage: number = 10, category?: string, level?: string) => 
    apiService.getVocabularyBooks(page, perPage, category, level),
  
  getBook: (bookId: number) => 
    apiService.getVocabularyBook(bookId),
  
  getWords: (bookId: number, page: number = 1, perPage: number = 20, search?: string, difficulty?: number, partOfSpeech?: string) => 
    apiService.getVocabularyWords(bookId, page, perPage, search, difficulty, partOfSpeech),
  
  searchWords: (search: string, page: number = 1, perPage: number = 20) => 
    apiService.searchVocabularyWords(search, page, perPage),
  
  getFilters: () => 
    apiService.getVocabularyFilters(),
};
