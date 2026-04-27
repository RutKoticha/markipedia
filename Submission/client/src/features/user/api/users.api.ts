import { apiClient } from "../../../shared/api/client";

export interface User {
  _id: string;
  displayName: string;
  email: string;
  avatar: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserRequest {
  displayName?: string;
  email?: string;
  avatar?: string | File;
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

// Users API functions
export const usersApi = {
  // Get all users (admin only)
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<UsersResponse> => {
    const response = await apiClient.get("/users", { params });
    return response.data.data;
  },

  // Get single user by ID
  getById: async (id: string): Promise<User> => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data.data;
  },

  // Update user profile
  updateProfile: async (
    id: string,
    updates: UpdateUserRequest
  ): Promise<User> => {
    // Check if avatar is a File (file upload) or string (URL)
    if (updates.avatar && updates.avatar instanceof File) {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("displayName", updates.displayName || "");
      formData.append("email", updates.email || "");
      formData.append("avatar", updates.avatar);

      const response = await apiClient.patch(`/users/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data.data;
    } else {
      // Regular JSON update
      const response = await apiClient.patch(`/users/${id}`, updates);
      return response.data.data;
    }
  },

  // Delete user (admin only)
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};
