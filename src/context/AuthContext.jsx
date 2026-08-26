import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMockMode, setIsMockMode] = useState(true);

  useEffect(() => {
    // Check if Supabase is initialized and connected
    const checkAuthMode = async () => {
      if (supabase) {
        try {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (!error && session) {
            setUser(session.user);
            setIsMockMode(false);
          }
          
          // Listen for auth changes
          const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
              setUser(session.user);
              setIsMockMode(false);
            } else {
              setUser(null);
              setIsMockMode(true);
            }
          });

          return () => {
            subscription?.unsubscribe();
          };
        } catch (e) {
          console.warn("Supabase auth failed to initialize, falling back to mock mode", e);
          initializeMockAuth();
        }
      } else {
        initializeMockAuth();
      }
    };

    const initializeMockAuth = () => {
      setIsMockMode(true);
      const savedUser = localStorage.getItem("memora_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        // Pre-fill a demo user so they don't have to log in to see the app
        const demoUser = {
          id: "u-1",
          email: "david.miller@memora.ai",
          user_metadata: { name: "David Miller" }
        };
        localStorage.setItem("memora_user", JSON.stringify(demoUser));
        setUser(demoUser);
      }
      setLoading(false);
    };

    checkAuthMode().finally(() => {
      setLoading(false);
    });
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    if (!isMockMode && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user);
        return { success: true, user: data.user };
      } catch (error) {
        return { success: false, error: error.message };
      } finally {
        setLoading(false);
      }
    } else {
      // Mock login
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockUser = {
            id: "u-" + Math.random().toString(36).substr(2, 9),
            email,
            user_metadata: { name: email.split("@")[0].replace(".", " ") }
          };
          localStorage.setItem("memora_user", JSON.stringify(mockUser));
          setUser(mockUser);
          setLoading(false);
          resolve({ success: true, user: mockUser });
        }, 1000);
      });
    }
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    if (!isMockMode && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name }
          }
        });
        if (error) throw error;
        
        // Auto-insert user details into public.users if profile trigger isn't set up
        await supabase.from("users").insert({
          id: data.user.id,
          name,
          email
        });

        setUser(data.user);
        return { success: true, user: data.user };
      } catch (error) {
        return { success: false, error: error.message };
      } finally {
        setLoading(false);
      }
    } else {
      // Mock signup
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockUser = {
            id: "u-" + Math.random().toString(36).substr(2, 9),
            email,
            user_metadata: { name }
          };
          localStorage.setItem("memora_user", JSON.stringify(mockUser));
          setUser(mockUser);
          setLoading(false);
          resolve({ success: true, user: mockUser });
        }, 1000);
      });
    }
  };

  const logout = async () => {
    setLoading(true);
    if (!isMockMode && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error(e);
      }
    }
    
    // Clear mock session
    localStorage.removeItem("memora_user");
    setUser(null);
    setIsMockMode(true);
    setLoading(false);
  };

  const loginWithGoogle = async () => {
    if (!isMockMode && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } else {
      // Mock OAuth
      return new Promise((resolve) => {
        setLoading(true);
        setTimeout(() => {
          const mockUser = {
            id: "u-google",
            email: "google.user@memora.ai",
            user_metadata: { name: "Google User" }
          };
          localStorage.setItem("memora_user", JSON.stringify(mockUser));
          setUser(mockUser);
          setLoading(false);
          resolve({ success: true, user: mockUser });
        }, 1200);
      });
    }
  };

  const deleteAccount = async () => {
    setLoading(true);
    if (!isMockMode && supabase && user) {
      try {
        const { error } = await supabase.from("users").delete().eq("id", user.id);
        if (error) throw error;
        await logout();
      } catch (e) {
        console.error("Account deletion failed on database layer", e);
        throw e;
      } finally {
        setLoading(false);
      }
    } else {
      localStorage.clear();
      await logout();
    }
  };

  const value = {
    user,
    loading,
    isMockMode,
    login,
    signup,
    logout,
    loginWithGoogle,
    deleteAccount
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
