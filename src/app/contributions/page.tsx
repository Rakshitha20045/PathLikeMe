import { createClient } from "@/utils/supabase/server";
import DeleteButton from "./DeleteButton";

export default async function Contributions() {
  const supabase = await createClient();

  // Fetch real stories from Supabase
  const { data: stories, error } = await supabase
    .from("stories")
    .select(`
      *,
      resources (*),
      roadmaps (
        *,
        roadmap_steps (*)
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching stories:", error);
  }

  // Fallback for display if no data or error
  const displayStories = stories && stories.length > 0 ? stories : [];

  return (
    <main className="shell">
      <div className="eyebrow">Your work</div>
      <h1 className="section-title">Your Shared Stories</h1>

      {displayStories.length > 0 ? (
        <div className="grid three">
          {displayStories.map((story: any) => (
            <article className="card story" key={story.id}>
              <div className="tag">{story.category}</div>
              <p>
                {story.starting_level === "Nothing at all" ? "Panic" :
                 story.starting_level === "Basics" ? "Curious" :
                 story.starting_level === "Medium" ? "Focused" : "Deep"} · {story.starting_level}
              </p>
              <p className="muted">
                {story.duration_value} {story.duration_unit} finish · {story.felt_ready === "yes" ? "Ready" : `${story.extra_time_value || "?"} ${story.extra_time_unit || ""} ready`}
                <br />
                Helpful to {story.resources?.length || 0} resources
              </p>
              <div className="buttons">
                <a href={`/contributions/${story.id}`} className="btn ghost">View</a>
                <a href={`/contributions/${story.id}/edit`} className="btn ghost">Edit</a>
                <DeleteButton storyId={story.id} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">No stories yet. <a href="/share">Share your first story →</a></p>
      )}

      <h2 style={{ marginTop: 48 }}>Your Shared Roadmaps</h2>
      <div className="card" style={{ maxWidth: 480 }}>
        <h3>System Design Interview Roadmap</h3>
        <p className="muted">12 steps · Created Jan 2025 · Used by 34 people</p>
        <button className="btn ghost">View roadmap</button>
      </div>

      <h2 style={{ marginTop: 40 }}>Free Notes Shared</h2>
      <p className="muted">
        Cheat Sheet · 127 downloads<br />
        Diagram · 89 downloads<br />
        Notes · 45 downloads
      </p>
    </main>
  );
}