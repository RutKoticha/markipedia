import { toast } from "sonner";
import { apiClient } from "../../../shared/api/client";

export interface User {
  _id: string;
  displayName: string;
  avatar: string;
  role: string;
  email?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  displayName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token?: string;
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post("/auth/login", credentials);
    const responseData = response.data;

    if (responseData.success == false) {
      toast(responseData.message);
    }

    return responseData.data; // Server wraps data in { success, message, data }
  },

  register: async (userData: RegisterRequest): Promise<LoginResponse> => {
    const response = await apiClient.post("/auth/register", userData);
    return response.data.data; // Server wraps data in { success, message, data }
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/auth/logout");
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get("/auth/me");
    return response.data.data; // Server wraps data in { success, message, data }
  },

  getGoogleAuthUrl: () => `${apiClient.defaults.baseURL}/auth/google`,
  getGithubAuthUrl: () => `${apiClient.defaults.baseURL}/auth/github`,
};
