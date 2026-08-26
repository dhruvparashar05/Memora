import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

let supabase = null;

if (supabaseUrl && supabaseAnonKey && supabaseUrl !== "YOUR_SUPABASE_URL") {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (e) {
    console.warn("Failed to auto-initialize Supabase client", e);
  }
}

/**
 * Creates or retrieves a Supabase client with custom credentials.
 */
export const getSupabaseClient = (url, key) => {
  if (!url || !key) return null;
  try {
    return createClient(url, key);
  } catch (e) {
    console.error("Failed to create custom Supabase client", e);
    return null;
  }
};

export { supabase };
