"use server";

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function getProfile(email: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", email)
    .single();
  if (error) return null;
  return data;
}

export async function upsertProfile(formData: FormData) {
  const supabase = await createClient();
  const payload = {
    email: formData.get("email") as string,
    name: formData.get("name") as string,
    role: formData.get("role") as string,
    company: formData.get("company") as string,
    college: formData.get("college") as string,
    github_id: formData.get("github_id") as string,
    linkedin_id: formData.get("linkedin_id") as string,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from("profiles").upsert(payload, {
    onConflict: "email",
  });
  if (error) throw error;
  revalidatePath("/profile");
  return { success: true };
}

export async function getStoryCount(email: string) {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("stories")
    .select("*", { count: "exact", head: true })
    .eq("email", email);
  if (error) return 0;
  return count || 0;
}

export async function setEmailCookie(email: string) {
  const cookieStore = await cookies();
  cookieStore.set("userEmail", email, {
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: "/",
    sameSite: "lax",
  });
}