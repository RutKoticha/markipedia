import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  authApi,
  type LoginRequest,
  type RegisterRequest,
} from "../api/auth.api";

// Query Keys
export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

// Get current authenticated user
export function useMe() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.me,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnMount: true, // Always refetch on mount to verify auth status
    refetchOnWindowFocus: false,
    throwOnError: (error: any) => {
      return error?.response?.status !== 401;
    },
  });
}

// Login mutation
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
    onSuccess: (data) => {
      // Set user data in cache
      queryClient.setQueryData(authKeys.me(), data.user);
      // Force refetch of the me query to ensure fresh data
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      // Invalidate other auth-related queries
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });
}

// Register mutation
export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: RegisterRequest) => authApi.register(userData),
    onSuccess: (data) => {
      // Set user data in cache
      queryClient.setQueryData(authKeys.me(), data.user);
      // Force refetch of the me query to ensure fresh data
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      // Invalidate other auth-related queries
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
    onError: (error) => {
      console.error("Registration failed:", error);
    },
  });
}

// Logout mutation
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      // Clear user data from cache
      queryClient.setQueryData(authKeys.me(), null);
      // Clear all queries to ensure clean state
      queryClient.clear();
    },
    onError: (error) => {
      console.error("Logout failed:", error);
      // Even if logout fails on server, clear local state
      queryClient.setQueryData(authKeys.me(), null);
    },
  });
}
