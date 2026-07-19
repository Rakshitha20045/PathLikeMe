import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }
  
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, email")
    .eq("email", email)
    .single();
  
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  
  return NextResponse.json({ profile });
}