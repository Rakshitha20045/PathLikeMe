/* eslint-disable @typescript-eslint/no-explicit-any */

import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { CohereClient } from "cohere-ai";


const cohere = new CohereClient({ token: process.env.COHERE_API_KEY! });

function timeToDays(timeStr: string): number {
  if (timeStr.includes("few days")) return 7;
  if (timeStr.includes("1-2 weeks")) return 14;
  if (timeStr.includes("month")) return 30;
  return 14;
}

function storyToDays(value: number, unit: string): number {
  if (unit === "Months") return value * 30;
  if (unit === "Weeks") return value * 7;
  return value;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();
  const { topic, startingLevel, timeAvailable, mode, reason } = body;

  console.log("Find path query:", { topic, startingLevel, timeAvailable, mode, reason });

  // Check if topic is generic/empty — skip exact match for these
  const isGenericTopic = !topic || topic === 'Other' || topic === '+ Other' || topic.trim() === '';

  try {
    let stories: any[] = [];
    let searchMethod = "exact";

    // Only do exact match for specific topics
    if (!isGenericTopic) {
      const { data: exactMatches, error: exactError } = await supabase
        .from("stories")
        .select(`*, resources (*), roadmaps (*, roadmap_steps (*))`)
        .eq("category", topic)
        .eq("starting_level", startingLevel)
        .order("created_at", { ascending: false })
        .limit(20);

      if (exactError) throw exactError;
      stories = exactMatches || [];
    }

    // If no exact matches (or generic topic), do semantic search
    if (stories.length < 3) {
      searchMethod = "semantic";

      // Build better search text using actual topic
      const searchText = isGenericTopic
        ? `Learning something new. Starting from ${startingLevel}. Goal: ${mode}. ${reason || ""}`
        : `Learning ${topic}. Starting from ${startingLevel}. Goal: ${mode}. ${reason || ""}`;

      const response = await cohere.embed({
        texts: [searchText],
        model: "embed-english-v3.0",
        inputType: "search_query",
      });

      console.log("Cohere raw response:", JSON.stringify(response, null, 2));
      console.log("Embeddings type:", typeof response.embeddings);
      console.log("Embeddings value:", response.embeddings);

      const queryEmbedding = (response.embeddings as any).float?.[0];
      if (!queryEmbedding) {
        console.error("Failed to get embedding from Cohere response");
        throw new Error("Cohere embedding failed");
      }
      const { data: semanticMatches, error: semanticError } = await supabase.rpc(
        "match_stories",
        {
          query_embedding: queryEmbedding,
          match_threshold: 0.5, // slightly lower threshold for broader matches
          match_count: 20,
        }
      );

      if (semanticError) throw semanticError;

      const existingIds = new Set(stories.map((s: any) => s.id));
      const newStories = (semanticMatches || []).filter(
        (s: any) => !existingIds.has(s.id)
      );

      if (newStories.length > 0) {
        const { data: fullStories } = await supabase
          .from("stories")
          .select(`*, resources (*), roadmaps (*, roadmap_steps (*))`)
          .in("id", newStories.map((s: any) => s.id));

        if (fullStories) {
          stories = [...stories, ...fullStories];
        }
      }
    }

    const queryDays = timeToDays(timeAvailable || "1-2 weeks");

    const scored = stories.map((story: any) => {
      let score = 0;
      const matchReasons: string[] = [];

      // Category match (boosted for exact, partial for semantic)
      if (!isGenericTopic && story.category === topic) {
        score += 30;
        matchReasons.push("Same topic");
      } else if (!isGenericTopic && story.category?.toLowerCase().includes(topic.toLowerCase())) {
        score += 20;
        matchReasons.push("Related topic");
      } else if (isGenericTopic) {
        score += 10; // base score for semantic matches with generic topics
        matchReasons.push("Semantically similar");
      }

      if (story.starting_level === startingLevel) {
        score += 25;
        matchReasons.push("Same starting point");
      } else if (
        (startingLevel === "Nothing at all" && story.starting_level === "Basics") ||
        (startingLevel === "Basics" && story.starting_level === "Nothing at all") ||
        (startingLevel === "Medium" && story.starting_level === "Basics") ||
        (startingLevel === "Experienced" && story.starting_level === "Medium")
      ) {
        score += 15;
        matchReasons.push("Close starting point");
      }

      const storyDays = storyToDays(story.duration_value || 0, story.duration_unit || "Days");
      if (storyDays <= queryDays) {
        score += 20;
        matchReasons.push("Fits your timeline");
      } else if (storyDays <= queryDays * 1.5) {
        score += 10;
        matchReasons.push("Slightly over your time");
      }

      const reasonLower = (reason || "").toLowerCase();
      const storyReason = (story.reason || "").toLowerCase();
      if (
        (mode === "interview" && storyReason.includes("interview")) ||
        (mode === "upskill" && (storyReason.includes("learn") || storyReason.includes("skill")))
      ) {
        score += 15;
        matchReasons.push(`Matches ${mode} goal`);
      }

      const contentText = `${story.what_worked || ""} ${story.wish_i_knew || ""}`.toLowerCase();
      const keywords = reasonLower.split(/\s+/).filter((w: string) => w.length > 3);
      const keywordMatches = keywords.filter((k: string) => contentText.includes(k)).length;
      score += Math.min(keywordMatches * 3, 10);

      return {
        ...story,
        matchScore: Math.min(score, 100),
        matchReasons,
        timeFit: storyDays <= queryDays ? "perfect" : storyDays <= queryDays * 1.5 ? "close" : "over",
      };
    });
    
    let ranked = scored
      .filter((s: any) => s.matchScore >= 30) // lowered threshold for generic topics
      .sort((a: any, b: any) => b.matchScore - a.matchScore);

    if (ranked.length < 3) {
      ranked = scored
        .filter((s: any) => s.matchScore >= 15)
        .sort((a: any, b: any) => b.matchScore - a.matchScore);
    }

    ranked = ranked.slice(0, 10);

    // Fetch sharer profiles for each story
    const storiesWithSharers = await Promise.all(
      ranked.map(async (story: any) => {
        if (!story.profile_id) return { ...story, sharer_name: null, sharer_role: null };
        
        const { data: profile } = await supabase
          .from("profiles")
          .select("name, role")
          .eq("id", story.profile_id)
          .single();
        
        return {
          ...story,
          sharer_name: profile?.name || null,
          sharer_role: profile?.role || null,
        };
      })
    );

    const synthesis = buildSynthesis(storiesWithSharers, topic, startingLevel, mode);

    return NextResponse.json({
      success: true,
      matchFound: storiesWithSharers.length > 0,
      basedOn: storiesWithSharers.length,
      searchMethod,
      query: { topic, startingLevel, timeAvailable, mode, reason },
      synthesis,
      stories: storiesWithSharers,
    });
  } catch (error: any) {
    console.error("Find path error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

function buildSynthesis(stories: any[], topic: string, level: string, mode: string) {
  if (!stories || stories.length === 0) return null;

  const resourceCounts: Record<string, any> = {};
  stories.forEach((s) => {
    s.resources?.forEach((r: any) => {
      const key = r.title || "Unknown";
      if (!resourceCounts[key]) resourceCounts[key] = { count: 0, data: r, stories: [] };
      resourceCounts[key].count++;
      resourceCounts[key].stories.push(s);
    });
  });

  const sortedResources = Object.entries(resourceCounts).sort((a: any, b: any) => b[1].count - a[1].count);
  const topResource = sortedResources.length > 0 ? sortedResources[0] : null;

  const avgTime = Math.round(
    stories.reduce((sum, s) => {
      const days = s.duration_unit === "Months" ? s.duration_value * 30 : s.duration_unit === "Weeks" ? s.duration_value * 7 : s.duration_value;
      return sum + days;
    }, 0) / stories.length
  );

  const frictionPatterns = stories.map((s) => s.what_worked).filter(Boolean).slice(0, 2);
  const bestStory = stories[0];
  
  // Safer roadmap access
  let steps: any[] = [];
  if (bestStory.roadmaps && Array.isArray(bestStory.roadmaps) && bestStory.roadmaps.length > 0) {
    steps = bestStory.roadmaps[0]?.roadmap_steps || [];
  }

  // Handle generic topic in title
  const displayTopic = (!topic || topic === 'Other' || topic === '+ Other') ? 'this topic' : topic;

  return {
    title: mode === "interview" ? `Pass your ${displayTopic} interview — fast` : `Master ${displayTopic} — the right way`,
    subtitle: mode === "interview"
      ? `${stories.length} people passed interviews starting from ${level.toLowerCase()}. Here is what worked.`
      : `${stories.length} people grew from ${level.toLowerCase()}. Here is their path.`,
    topResource: topResource ? { name: topResource[0], cost: topResource[1].data.cost, type: topResource[1].data.type, citedBy: topResource[1].count, totalStories: stories.length } : null,
    avgTime: { days: avgTime, display: avgTime < 7 ? `${avgTime} days` : avgTime < 30 ? `${Math.round(avgTime / 7)} weeks` : `${Math.round(avgTime / 30)} months` },
    timeline: steps.slice(0, 3).map((s: any, i: number) => ({ step: i + 1, type: s.step_type, content: s.content })),
    frictionPattern: frictionPatterns.length > 0 ? { count: `${frictionPatterns.length} of ${stories.length} mentioned`, text: frictionPatterns[0] } : null,
    sampleStory: { whatWorked: bestStory.what_worked, wishIKnew: bestStory.wish_i_knew, beginnerFriendly: bestStory.beginner_friendly },
  };
}