import { createClient } from "@supabase/supabase-js";

// The anon key is public by design. Row-Level Security must protect the data.
const db = createClient("https://bramxxcmqatczllfewgz.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyYW14eGNtcWF0Y3psbGZld2d6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0MjgzMDcsImV4cCI6MjA5NDAwNDMwN30.7h9U-weciOJwPNkDF3fJsG3YyUCA4jsi0WTGLqiV1YE");

export const isDemo = false;

// One login per family. Row-Level Security limits each login to its own data.
const here = () => window.location.origin + window.location.pathname;
const check = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export const auth = {
  onChange(callback) {
    const { data } = db.auth.onAuthStateChange((event, session) => callback(session?.user ?? null, event));
    return () => data.subscription.unsubscribe();
  },
  signIn: async (email, password) => check(await db.auth.signInWithPassword({ email, password })),
  signUp: async (email, password) =>
    check(await db.auth.signUp({ email, password, options: { emailRedirectTo: here() } })),
  sendReset: async (email) => check(await db.auth.resetPasswordForEmail(email, { redirectTo: here() })),
  setPassword: async (password) => check(await db.auth.updateUser({ password })),
  signOut: async () => check(await db.auth.signOut({ scope: "local" })),
};

export async function loadState(familyId) {
  const row = check(await db.from("families").select("data").eq("user_id", familyId).maybeSingle());
  return row?.data ?? null;
}

export async function saveState(familyId, state) {
  check(await db.from("families").upsert({ user_id: familyId, data: state, updated_at: new Date().toISOString() }));
}

const photos = () => db.storage.from("family-photos");

// The bucket is private, so we keep the file path and make short-lived links.
export async function uploadPhoto(familyId, kidId, file) {
  const path = `${familyId}/${kidId}-${Date.now()}.${file.name.split(".").pop()}`;
  check(await photos().upload(path, file));
  return { photoPath: path, photoUrl: null };
}

export async function photoLink(path) {
  return check(await photos().createSignedUrl(path, 60 * 60 * 24)).signedUrl;
}
