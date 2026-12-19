import { apiService } from './apiService';

// Create an apiClient that matches your frontend patterns
// This provides the same interface as your existing apiClient usage
export const apiClient = {
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return await apiService.get<T>(endpoint);
  },

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return await apiService.post<T>(endpoint, data);
  },

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return await apiService.put<T>(endpoint, data);
  },

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return await apiService.delete<T>(endpoint);
  }
};

// Re-export types for consistency
export type ApiResponse<T> = {
  data: T;
  success: boolean;
  message?: string;
};
