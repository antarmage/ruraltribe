// This file provides a Supabase-like interface using our Express API
// Since we're using the existing Express backend instead of Supabase directly

import { queryClient } from "./queryClient";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  village_name: string;
}

export interface AuthResponse {
  user: AuthUser | null;
  error?: string;
}

class SupabaseClient {
  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        return { user: null, error: error.message };
      }

      const data = await response.json();
      return { user: data.user };
    } catch (error) {
      return { user: null, error: "Login failed" };
    }
  }

  async signUp(email: string, password: string, name: string, village_name?: string): Promise<AuthResponse> {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, village_name }),
      });

      if (!response.ok) {
        const error = await response.json();
        return { user: null, error: error.message };
      }

      const data = await response.json();
      return { user: data.user };
    } catch (error) {
      return { user: null, error: "Registration failed" };
    }
  }

  async signOut(): Promise<void> {
    // Clear any cached data
    queryClient.clear();
  }

  getUser(): AuthUser | null {
    const userData = localStorage.getItem("owntribe_user");
    return userData ? JSON.parse(userData) : null;
  }

  setUser(user: AuthUser | null): void {
    if (user) {
      localStorage.setItem("owntribe_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("owntribe_user");
    }
  }
}

export const supabase = new SupabaseClient();
