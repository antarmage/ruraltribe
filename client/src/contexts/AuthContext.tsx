import { createContext, useContext, useEffect, useState } from "react";
import { supabase, type AuthUser } from "@/lib/supabase";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, name: string, village_name?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = supabase.getUser();
    setUser(savedUser);
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const { user, error } = await supabase.signIn(email, password);
    if (user) {
      setUser(user);
      supabase.setUser(user);
    }
    return { error };
  };

  const signUp = async (email: string, password: string, name: string, village_name?: string) => {
    const { user, error } = await supabase.signUp(email, password, name, village_name);
    if (user) {
      setUser(user);
      supabase.setUser(user);
    }
    return { error };
  };

  const signOut = async () => {
    await supabase.signOut();
    setUser(null);
    supabase.setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
