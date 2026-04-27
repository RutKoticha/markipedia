import { createContext, useEffect, useState, type ReactNode } from "react";
import { useMe, useLogout } from "../hooks/useAuthQueries";
import type { User } from "../api/auth.api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = "markipedia:user";

export function AuthProvider({ children }: AuthProviderProps) {
  const [persistedUser, setPersistedUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const { data: user, isLoading, error, isError } = useMe();
  const logoutMutation = useLogout();

  // Update localStorage when user data changes
  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      setPersistedUser(user);
    } else if (isError && error?.response?.status === 401) {
      console.log("🔐 Auth: 401 error, clearing stored auth");
      // Clear persisted user on 401 error (user is actually not authenticated)
      localStorage.removeItem(STORAGE_KEY);
      setPersistedUser(null);
    } else if (isError) {
      console.log("🔐 Auth: Other error:", error);
    } else if (!isLoading && !user) {
      console.log("🔐 Auth: No user found after loading");
    }
  }, [user, isError, error, isLoading]);

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPersistedUser(null);
    logoutMutation.mutate();
  };

  // Use server data if available, otherwise fall back to persisted data during loading
  const currentUser = user || (isLoading ? persistedUser : null);

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoading,
        error: error as Error | null,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };
