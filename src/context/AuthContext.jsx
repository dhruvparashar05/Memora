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
        try {
          const parsed = JSON.parse(savedUser);
          // Purge legacy demo user if leftover from previous build
          if (parsed && (parsed.id === "u-1" || parsed.email === "david.miller@memora.ai")) {
            localStorage.removeItem("memora_user");
            setUser(null);
          } else {
            setUser(parsed);
          }
        } catch (_) {
          setUser(null);
        }
      } else {
        setUser(null);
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
      // Local authenticated mode
      return new Promise((resolve) => {
        setTimeout(() => {
          const registeredUsers = JSON.parse(localStorage.getItem("memora_accounts") || "[]");
          const existing = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

          const userObj = existing || {
            id: "user-" + btoa(email).replace(/[^a-zA-Z0-9]/g, "").substring(0, 16),
            email,
            user_metadata: { name: email.split("@")[0].replace(".", " ") }
          };

          if (!existing) {
            registeredUsers.push(userObj);
            localStorage.setItem("memora_accounts", JSON.stringify(registeredUsers));
          }

          localStorage.setItem("memora_user", JSON.stringify(userObj));
          setUser(userObj);
          setLoading(false);
          resolve({ success: true, user: userObj });
        }, 400);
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
      // Local authenticated signup
      return new Promise((resolve) => {
        setTimeout(() => {
          const registeredUsers = JSON.parse(localStorage.getItem("memora_accounts") || "[]");
          const userObj = {
            id: "user-" + btoa(email).replace(/[^a-zA-Z0-9]/g, "").substring(0, 16),
            email,
            user_metadata: { name }
          };

          const filtered = registeredUsers.filter(u => u.email.toLowerCase() !== email.toLowerCase());
          filtered.push(userObj);
          localStorage.setItem("memora_accounts", JSON.stringify(filtered));

          localStorage.setItem("memora_user", JSON.stringify(userObj));
          setUser(userObj);
          setLoading(false);
          resolve({ success: true, user: userObj });
        }, 400);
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
