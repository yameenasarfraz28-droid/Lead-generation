import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase env vars missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Lead = {
  id: string;
  company_name: string;
  website: string | null;
  industry: string;
  location: string;
  phone: string | null;
  email: string | null;
  score: number | null;
  score_tier: "excellent" | "good" | "possible" | "ignore" | null;
  ai_summary: string | null;
  pain_points: string[] | null;
  recommended_service: string | null;
  personalized_pitch: string | null;
  status: "new" | "contacted" | "replied" | "won" | "lost";
  created_at: string;
  updated_at: string;
};
