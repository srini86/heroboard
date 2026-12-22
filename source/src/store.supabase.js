import { createClient } from "@supabase/supabase-js";

// The anon key is public by design. Row-Level Security must protect the data.
const db = createClient("https://bramxxcmqatczllfewgz.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyYW14eGNtcWF0Y3psbGZld2d6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0MjgzMDcsImV4cCI6MjA5NDAwNDMwN30.7h9U-weciOJwPNkDF3fJsG3YyUCA4jsi0WTGLqiV1YE");

export const isDemo = false;

export async function loadState() {
  const { data, error } = await db.from("heroboard").select("data").eq("id", "state").single();
  if (error) throw error;
  return data?.data ?? null;
}

export async function saveState(state) {
  const { error } = await db
    .from("heroboard")
    .update({ data: state, updated_at: new Date().toISOString() })
    .eq("id", "state");
  if (error) throw error;
}

export async function uploadPhoto(kidId, file) {
  const path = `kids/${kidId}.${file.name.split(".").pop()}`;
  const bucket = db.storage.from("heroboard-photos");
  const { error } = await bucket.upload(path, file, { upsert: true });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
