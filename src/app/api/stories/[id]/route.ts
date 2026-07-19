import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// GET single story
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stories")
    .select(`*, resources (*), roadmaps (*, roadmap_steps (*))`)
    .eq("id", params.id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// PUT update story
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const body = await request.json();
  const { id } = params;

  // 1. Update story (only fields that are present)
  const storyUpdate: any = {};
  if (body.category !== undefined) storyUpdate.category = body.category;
  if (body.starting_level !== undefined) storyUpdate.starting_level = body.starting_level;
  if (body.reason !== undefined) storyUpdate.reason = body.reason || null;
  if (body.duration_value !== undefined) storyUpdate.duration_value = body.duration_value;
  if (body.duration_unit !== undefined) storyUpdate.duration_unit = body.duration_unit;
  if (body.felt_ready !== undefined) storyUpdate.felt_ready = body.felt_ready;
  if (body.extra_time_value !== undefined) storyUpdate.extra_time_value = body.extra_time_value;
  if (body.extra_time_unit !== undefined) storyUpdate.extra_time_unit = body.extra_time_unit;
  if (body.extra_time_reason !== undefined) storyUpdate.extra_time_reason = body.extra_time_reason || null;
  if (body.what_worked !== undefined) storyUpdate.what_worked = body.what_worked;
  if (body.wish_i_knew !== undefined) storyUpdate.wish_i_knew = body.wish_i_knew || null;
  if (body.beginner_friendly !== undefined) storyUpdate.beginner_friendly = body.beginner_friendly;

  if (Object.keys(storyUpdate).length > 0) {
    const { error: storyError } = await supabase.from("stories").update(storyUpdate).eq("id", id);
    if (storyError) return NextResponse.json({ error: storyError.message }, { status: 500 });
  }

  // 2. Handle resources (only if sent)
  if (body.resources !== undefined) {
    // Delete existing resources
    await supabase.from("resources").delete().eq("story_id", id);

    // Insert new resources
    if (body.resources.length > 0) {
      const resourcesToInsert = body.resources.map((r: any) => ({
        story_id: id,
        type: r.type,
        title: r.title,
        links: r.links || [],
        cost: r.cost,
        language: r.language,
        tags: r.tags || [],
      }));
      const { error: resourcesError } = await supabase.from("resources").insert(resourcesToInsert);
      if (resourcesError) return NextResponse.json({ error: resourcesError.message }, { status: 500 });
    }
  }

  // 3. Handle roadmap (only if sent)
  if (body.roadmap_title !== undefined || body.roadmap_steps !== undefined) {
    // Delete existing roadmap steps first
    const { data: existingRoadmaps } = await supabase.from("roadmaps").select("id").eq("story_id", id);
    for (const rm of existingRoadmaps || []) {
      await supabase.from("roadmap_steps").delete().eq("roadmap_id", rm.id);
    }

    // Delete existing roadmap
    await supabase.from("roadmaps").delete().eq("story_id", id);

    // Insert new roadmap if title or steps exist
    if (body.roadmap_title || (body.roadmap_steps && body.roadmap_steps.length > 0)) {
      const { data: newRoadmap, error: roadmapError } = await supabase
        .from("roadmaps")
        .insert({ story_id: id, title: body.roadmap_title || "" })
        .select()
        .single();

      if (roadmapError) return NextResponse.json({ error: roadmapError.message }, { status: 500 });

      // Insert steps if any
      if (newRoadmap && body.roadmap_steps && body.roadmap_steps.length > 0) {
        const stepsToInsert = body.roadmap_steps.map((s: any, i: number) => ({
          roadmap_id: newRoadmap.id,
          step_type: s.step_type,
          content: s.content,
          step_order: i, // ← FIXED: was order_index, now step_order
        }));
        const { error: stepsError } = await supabase.from("roadmap_steps").insert(stepsToInsert);
        if (stepsError) return NextResponse.json({ error: stepsError.message }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ success: true });
}

// DELETE story
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { error } = await supabase.from("stories").delete().eq("id", params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}