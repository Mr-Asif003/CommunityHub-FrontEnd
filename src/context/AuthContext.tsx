import React, { createContext, useState, useEffect, ReactNode } from "react";
import baseApi from "../api/baseApi";

// 🔹 User type (adjust based on your backend)
interface User {
  id: string;
  name: string;
  email: string;
}

// 🔹 API response type (optional but recommended)
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// 🔹 Context type
interface AuthContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  fetchUser: () => Promise<void>;
  loading: boolean;
}

// 🔹 Create context
export const AuthContext = createContext<AuthContextType | null>(null);

// 🔹 Provider props type
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUser = async (): Promise<void> => {
    try {
      const res = await baseApi.get<ApiResponse<User>>("/users/me");

      if (res.data.success) {
        setUser(res.data.data);
        console.log("Fetched user:", res.data.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, fetchUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};