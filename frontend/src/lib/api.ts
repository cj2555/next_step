const API_BASE_URL = import.meta.env.VITE_API_URL;

// API Client class with GET and POST methods
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  private async handleResponse(response: Response): Promise<any> {
    // Handle 401 Unauthorized responses
    if (response.status === 401) {
      // Clear localStorage
      localStorage.clear();
      // Redirect to auth page
      window.location.href = '/auth';
      throw new Error('Unauthorized - redirecting to login');
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  }

  async get(url: string): Promise<any> {
    const response = await fetch(`${this.baseURL}${url}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse(response);
  }

  async post(url: string, data?: any): Promise<any> {
    const response = await fetch(`${this.baseURL}${url}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse(response);
  }
}

// Create API client instance
export const apiClient = new ApiClient(API_BASE_URL);

export interface LoginResponse {
  message: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
  };
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "student" | "teacher";
}

export interface RegisterResponse {
  message: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
  };
  token: string;
}

export interface SkillCategory {
  id: number;
  category_name: string;
  category_description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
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

export interface PaginationInfo {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface PracticeTasksResponse {
  success: boolean;
  data: PracticeTask[];
  pagination: PaginationInfo;
}

export interface VocabularyBooksResponse {
  success: boolean;
  data: VocabularyBook[];
  pagination: PaginationInfo;
}

export interface VocabularyWordsResponse {
  success: boolean;
  data: VocabularyWord[];
  pagination: PaginationInfo;
}

export interface VocabularyFiltersResponse {
  success: boolean;
  data: {
    categories: string[];
    levels: string[];
    parts_of_speech: string[];
  };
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

export interface VideoCourseGroupedResponse {
  success: boolean;
  data: {
    course: VideoCourse;
    videos_grouped_by_task_type: Array<{
      task_type: TaskType | null;
      videos: CourseVideo[];
    }>;
  };
}

class ApiService {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return apiClient.post('/auth/login', credentials);
  }

  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    return apiClient.post('/auth/register', userData);
  }

  async logout(): Promise<void> {
    return apiClient.post('/auth/logout');
  }

  async getCurrentUser() {
    return apiClient.get('/auth/me');
  }

  async getSkillCategories(): Promise<{ success: boolean; data: SkillCategory[] }> {
    return apiClient.get('/skill-categories');
  }

  async getTaskTypes(skillCategoryId?: number): Promise<{ success: boolean; data: TaskType[] }> {
    const url = skillCategoryId 
      ? `/task-types?skill_category_id=${skillCategoryId}`
      : '/task-types';
      
    return apiClient.get(url);
  }

  async getPracticeTasks(taskTypeId: number, page: number = 1, perPage: number = 10): Promise<PracticeTasksResponse> {
    const params = new URLSearchParams({
      task_type_id: taskTypeId.toString(),
      page: page.toString(),
      per_page: perPage.toString(),
    });

    return apiClient.get(`/practice-tasks?${params}`);
  }

  async getPracticeTask(taskTypeId: number, taskId: number): Promise<{ success: boolean; data: PracticeTask & { navigation: any } }> {
    return apiClient.get(`/practice-tasks/${taskTypeId}/task/${taskId}`);
  }

  async submitTaskAnswer(taskId: number, answer: string): Promise<{ success: boolean; message: string }> {
    return apiClient.post(`/practice-tasks/${taskId}/submit`, { answer });
  }

  async getAIScore(taskId: number): Promise<{ success: boolean; score: number }> {
    return apiClient.get(`/practice-tasks/${taskId}/ai-score`);
  }

  // Vocabulary Books API methods
  async getVocabularyBooks(
    page: number = 1, 
    perPage: number = 10, 
    category?: string, 
    level?: string
  ): Promise<VocabularyBooksResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (category) params.append('category', category);
    if (level) params.append('level', level);

    return apiClient.get(`/vocabulary-books?${params}`);
  }

  async getVocabularyBook(bookId: number): Promise<{ success: boolean; data: VocabularyBook }> {
    return apiClient.get(`/vocabulary-books/${bookId}`);
  }

  async getVocabularyWords(
    bookId: number,
    page: number = 1,
    perPage: number = 20,
    search?: string,
    difficulty?: number,
    partOfSpeech?: string
  ): Promise<VocabularyWordsResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (search) params.append('search', search);
    if (difficulty) params.append('difficulty', difficulty.toString());
    if (partOfSpeech) params.append('part_of_speech', partOfSpeech);

    return apiClient.get(`/vocabulary-books/${bookId}/words?${params}`);
  }

  async searchVocabularyWords(
    search: string,
    page: number = 1,
    perPage: number = 20
  ): Promise<VocabularyWordsResponse> {
    const params = new URLSearchParams({
      search,
      page: page.toString(),
      per_page: perPage.toString(),
    });

    return apiClient.get(`/vocabulary-books/search/words?${params}`);
  }

  async getVocabularyFilters(): Promise<VocabularyFiltersResponse> {
    return apiClient.get('/vocabulary-books/filters');
  }

  // Mock Tests API methods
  async getMockTests(testType?: 'full' | 'section'): Promise<{ success: boolean; data: MockTest[] }> {
    const params = new URLSearchParams();
    if (testType) params.append('test_type', testType);

    return apiClient.get(`/mock-tests?${params}`);
  }

  async getMockTestsBySkillCategory(skillCategoryId: number): Promise<{ success: boolean; data: MockTest[] }> {
    return apiClient.get(`/mock-tests/skill-category/${skillCategoryId}`);
  }

  async getMockTest(testId: number): Promise<{ success: boolean; data: MockTest }> {
    return apiClient.get(`/mock-tests/${testId}`);
  }
}

export const apiService = new ApiService();

// Course API functions
export const courseApi = {
  // Get all courses
  getAll: async (params?: { category?: string; level?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append('category', params.category);
    if (params?.level) searchParams.append('level', params.level);
    
    return apiClient.get(`/courses?${searchParams.toString()}`);
  },

  // Get course by ID
  getById: async (id: number) => {
    return apiClient.get(`/courses/${id}`);
  },

  // Get courses by category
  getByCategory: async (category: string) => {
    return apiClient.get(`/courses/category/${category}`);
  },

  // Get courses by level
  getByLevel: async (level: string) => {
    return apiClient.get(`/courses/level/${level}`);
  }
};

// My Courses API functions
export const myCourseApi = {
  // Get user's purchased courses
  getAll: async (userId?: number) => {
    const params = userId ? `?user_id=${userId}` : '';
    return apiClient.get(`/my-courses${params}`);
  },

  // Get user's course progress
  getProgress: async (userId?: number) => {
    const params = userId ? `?user_id=${userId}` : '';
    return apiClient.get(`/my-courses/progress${params}`);
  },

  // Get completed courses
  getCompleted: async (userId?: number) => {
    const params = userId ? `?user_id=${userId}` : '';
    return apiClient.get(`/my-courses/completed${params}`);
  },

  // Get in-progress courses
  getInProgress: async (userId?: number) => {
    const params = userId ? `?user_id=${userId}` : '';
    return apiClient.get(`/my-courses/in-progress${params}`);
  }
};

// Video Course API functions
export const videoCourseApi = {
  // Get all video courses
  getAll: async () => {
    return apiClient.get('/video-courses');
  },

  // Get first video course with videos grouped by task type
  getFirstGroupedByTaskType: async () => {
    return apiClient.get('/video-courses/first-grouped-by-task-type');
  },

  // Get video course by ID
  getById: async (id: number) => {
    return apiClient.get(`/video-courses/${id}`);
  },

  // Get videos for a specific course
  getVideos: async (courseId: number) => {
    return apiClient.get(`/video-courses/${courseId}/videos`);
  },

  // Get specific video
  getVideo: async (courseId: number, videoId: number) => {
    return apiClient.get(`/video-courses/${courseId}/videos/${videoId}`);
  }
};
