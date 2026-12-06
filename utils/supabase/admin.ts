import "server-only";
import { createClient } from '@supabase/supabase-js'

export const supabaseAdmin = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_Secret_keys;

  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_Secret_keys environment variable.",
    );
  }

  return createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false },
  });
};
