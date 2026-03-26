import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type UserRole = "business" | "influencer" | "admin" | null;

export interface AuthUser {
  user_id: string;
  email: string;
  name: string;
  role: UserRole;
  profile_status?: "complete" | "incomplete";
}

interface AuthContextType {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function readFromStorage(): AuthUser | null {
  try {
    const user_id = localStorage.getItem("user_id");
    const email = localStorage.getItem("email");
    const name = localStorage.getItem("name");
    const role = localStorage.getItem("role") as UserRole;
    const profile_status = localStorage.getItem("profile_status") as
      | "complete"
      | "incomplete"
      | null;
    if (user_id && email && role) {
      return { user_id, email, name: name || "", role, profile_status: profile_status || "incomplete" };
    }
  } catch {}
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(readFromStorage);

  const setUser = useCallback((u: AuthUser | null) => {
    setUserState(u);
    if (u) {
      localStorage.setItem("user_id", u.user_id);
      localStorage.setItem("email", u.email);
      localStorage.setItem("name", u.name);
      localStorage.setItem("role", u.role || "");
      localStorage.setItem("profile_status", u.profile_status || "incomplete");
    } else {
      localStorage.clear();
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.clear();
    setUserState(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
