import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://ravghahbmnutlniaewvf.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_FNhEk5FJ_uUW0p4L1nNzuQ_sHMJVxLt";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
