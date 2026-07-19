/* eslint-disable @typescript-eslint/no-explicit-any */

import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { CohereClient } from "cohere-ai";


const cohere = new CohereClient({ token: process.env.COHERE_API_KEY! });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClient();

    // 1. Generate embedding with Cohere
    const embeddingText = `Learning ${body.category}. Starting from ${body.startingLevel}. ${body.reason || ""}. ${body.whatWorked || ""}`;

    const response = await cohere.embed({
      texts: [embeddingText],
      model: "embed-english-v3.0",
      inputType: "search_document",
    });

    // Use optional chaining to safely access embeddings
    const embedding = (response as any).embeddings?.float?.[0] || (response as any).embeddings?.[0];
    
    if (!embedding) {
      console.error("Cohere response:", JSON.stringify(response));
      throw new Error("Failed to generate embedding");
    }

    // 2. Insert story with embedding
    const { data: story, error: storyError } = await supabase
      .from("stories")
      .insert({
        category: body.category,
        profile_id: body.profileId, 
        email: body.email,
        starting_level: body.startingLevel,
        reason: body.reason || null,
        duration_value: body.durationValue,
        duration_unit: body.durationUnit,
        felt_ready: body.feltReady,
        extra_time_value: body.extraTimeValue || null,
        extra_time_unit: body.extraTimeUnit || null,
        extra_time_reason: body.extraTimeReason || null,
        what_worked: body.whatWorked,
        wish_i_knew: body.wishIKnew || null,
        beginner_friendly: body.beginnerFriendly,
        embedding: embedding,
      })
      .select()
      .single();

    if (storyError) throw storyError;

    const storyId = story.id;

    // 3. Insert resources (if any)
    if (body.resources && body.resources.length > 0) {
      const resourcesData = body.resources.map((r: any) => ({
        story_id: storyId,
        type: r.type,
        custom_type: r.customType || null,
        title: r.title,
        links: r.links,
        cost: r.cost,
        language: r.language,
        tags: r.tags || [],
      }));

      const { error: resourcesError } = await supabase
        .from("resources")
        .insert(resourcesData);

      if (resourcesError) throw resourcesError;
    }

    // 4. Insert roadmap (if any)
    if (body.roadmap && body.roadmap.steps && body.roadmap.steps.length > 0) {
      const { data: roadmap, error: roadmapError } = await supabase
        .from("roadmaps")
        .insert({
          story_id: storyId,
          title: body.roadmap.title || null,
        })
        .select()
        .single();

      if (roadmapError) throw roadmapError;

      const roadmapId = roadmap.id;

      const stepsData = body.roadmap.steps.map((step: any, index: number) => ({
        roadmap_id: roadmapId,
        step_type: step.type,
        content: step.content,
        is_bulleted: step.isBulleted || false,
        step_order: index + 1,
      }));

      const { error: stepsError } = await supabase
        .from("roadmap_steps")
        .insert(stepsData);

      if (stepsError) throw stepsError;
    }

    return NextResponse.json({ success: true, storyId }, { status: 201 });
  } catch (error: any) {
    console.error("Error saving story:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}