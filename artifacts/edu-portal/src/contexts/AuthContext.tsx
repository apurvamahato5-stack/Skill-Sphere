import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  avatar?: string | null;
  bio?: string | null;
  isBlocked: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hasToken, setHasToken] = useState(() => !!localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(() => !!localStorage.getItem("token"));
  const queryClient = useQueryClient();

  const { data: meData, isError, isSuccess } = useGetMe({
    query: {
      enabled: hasToken,
      retry: false,
    },
  });

  useEffect(() => {
    if (isSuccess && meData) {
      setUser(meData as AuthUser);
      setIsLoading(false);
    } else if (isError) {
      localStorage.removeItem("token");
      setUser(null);
      setHasToken(false);
      setIsLoading(false);
    } else if (!hasToken) {
      setIsLoading(false);
    }
  }, [meData, isError, isSuccess, hasToken]);

  const login = (token: string, userData: AuthUser) => {
    localStorage.setItem("token", token);
    setUser(userData);
    setHasToken(true);
    setIsLoading(false);
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setHasToken(false);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
