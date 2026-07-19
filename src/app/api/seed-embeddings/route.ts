/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { CohereClient } from "cohere-ai";


// DEBUG: Check if key is loaded
console.log("COHERE_API_KEY exists?", !!process.env.COHERE_API_KEY);
console.log("COHERE_API_KEY length:", process.env.COHERE_API_KEY?.length);
console.log("COHERE_API_KEY last 4:", process.env.COHERE_API_KEY?.slice(-4));

const cohere = new CohereClient({ token: process.env.COHERE_API_KEY! });

export async function POST() {
  const supabase = await createClient();

  const { data: stories } = await supabase
    .from("stories")
    .select("id, category, starting_level, reason, what_worked")
    .is("embedding", null)
    .limit(50);

  if (!stories || stories.length === 0) {
    return NextResponse.json({ message: "No stories need embeddings" });
  }

  for (const story of stories) {
    const text = `Learning ${story.category}. Starting from ${story.starting_level}. ${story.reason || ""}. ${story.what_worked || ""}`;

    const response = await cohere.embed({
      texts: [text],
      model: "embed-english-v3.0",
      inputType: "search_document",
    });

    const embedding = (response.embeddings as any).float[0];

    await supabase
      .from("stories")
      .update({ embedding })
      .eq("id", story.id);
  }

  return NextResponse.json({
    message: `Generated embeddings for ${stories.length} stories`,
  });
}