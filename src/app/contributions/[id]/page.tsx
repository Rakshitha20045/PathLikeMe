import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ViewStory({ params }: { params: { id: string } }) {
  const supabase = await createClient();

  const { data: story } = await supabase
    .from("stories")
    .select(`
      *,
      resources (*),
      roadmaps (
        *,
        roadmap_steps (*)
      )
    `)
    .eq("id", params.id)
    .single();

  if (!story) notFound();

  const mood = story.starting_level === "Nothing at all" ? "😰 Panic" :
               story.starting_level === "Basics" ? "😌 Curious" :
               story.starting_level === "Medium" ? "🎯 Focused" : "🔥 Deep";

  return (
    <main className="shell">
      <div className="eyebrow">Story Details</div>
      <h1>{story.category}</h1>

      {/* Card 1 & 2: Contributor */}
      <div className="card" style={{ background: "white", marginBottom: "18px", padding: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ 
            width: "40px", 
            height: "40px", 
            borderRadius: "50%", 
            background: "var(--accent-soft)", 
            display: "grid", 
            placeItems: "center", 
            fontWeight: "700", 
            color: "var(--accent)", 
            fontFamily: "Newsreader,serif" 
          }}>
            R
          </div>
          <div>
            <b style={{ fontSize: "16px", display: "block" }}>
              Rakshi · {story.category}
            </b>
            <span style={{ color: "var(--ink-faint)", fontSize: "13px" }}>
              Started: {story.starting_level} · {mood}
            </span>
          </div>
        </div>
        {story.reason && (
          <p style={{ fontSize: "14px", color: "var(--ink-light)", marginTop: "8px" }}>
            <strong>Why:</strong> {story.reason}
          </p>
        )}
      </div>

      {/* Card 3: Resources */}
      {story.resources && story.resources.length > 0 && (
        <div style={{ marginBottom: "18px" }}>
          <p style={{ 
            fontSize: "12px", 
            textTransform: "uppercase", 
            letterSpacing: "0.1em", 
            color: "var(--ink-faint)", 
            fontWeight: "700", 
            marginBottom: "12px" 
          }}>
            📚 Resources Used ({story.resources.length})
          </p>
          {story.resources.map((r: any, i: number) => (
            <div key={r.id} className="card" style={{ background: "white", marginBottom: "12px", padding: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <span style={{ 
                  background: "var(--accent)", 
                  color: "white", 
                  borderRadius: "6px", 
                  padding: "2px 8px", 
                  fontSize: "12px", 
                  fontWeight: "700" 
                }}>
                  #{i + 1}
                </span>
                <b style={{ fontSize: "15px" }}>{r.title || "Untitled"}</b>
              </div>
              <p style={{ fontSize: "13px", color: "var(--ink-light)", marginBottom: "8px" }}>
                {r.type} · {r.cost} · {r.language}
              </p>
              {r.links?.filter(Boolean).length > 0 && (
                <div style={{ marginBottom: "10px" }}>
                  <p style={{ fontSize: "12px", color: "var(--ink-faint)", marginBottom: "4px" }}>Links:</p>
                  {r.links.filter(Boolean).map((l: string, j: number) => (
                    <a 
                      key={j} 
                      href={l} 
                      target="_blank" 
                      rel="noopener"
                      style={{ 
                        display: "block", 
                        fontSize: "13px", 
                        color: "var(--accent)", 
                        margin: "2px 0", 
                        wordBreak: "break-all" 
                      }}
                    >
                      • {l}
                    </a>
                  ))}
                </div>
              )}
              {r.tags?.length > 0 && (
                <p style={{ fontSize: "12px", marginTop: "4px" }}>
                  Tags: {r.tags.join(", ")}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Card 3: Roadmap with Image */}
      {story.roadmaps && story.roadmaps.length > 0 && (
        <div style={{ marginBottom: "18px" }}>
          {story.roadmaps.map((rm: any) => (
            <div key={rm.id} className="card" style={{ background: "white", marginBottom: "18px", padding: "18px" }}>
              <p style={{ 
                fontSize: "12px", 
                textTransform: "uppercase", 
                letterSpacing: "0.1em", 
                color: "var(--ink-faint)", 
                fontWeight: "700", 
                marginBottom: "10px" 
              }}>
                🗺 Roadmap
              </p>
              {rm.title && <b style={{ fontSize: "14px", display: "block", marginBottom: "8px" }}>{rm.title}</b>}
              {rm.roadmap_steps?.map((step: any, i: number) => (
                <div key={step.id} style={{ marginTop: "8px" }}>
                  {step.step_type === 'image' ? (
                    <>
                      <img 
                        src={step.content} 
                        alt={`Roadmap step ${i + 1}`} 
                        style={{ 
                          maxWidth: "100%", 
                          maxHeight: "300px", 
                          borderRadius: "8px",
                          border: "1px solid var(--border)"
                        }} 
                      />
                      <a 
                        href={step.content} 
                        download={`roadmap-step-${i + 1}.png`}
                        className="btn ghost"
                        style={{ 
                          marginTop: "8px", 
                          display: "inline-block",
                          fontSize: "13px"
                        }}
                      >
                        ⬇ Download Image
                      </a>
                    </>
                  ) : (
                    <p style={{ fontSize: "14px", marginLeft: "12px" }}>
                      {i + 1}. {step.content}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Card 4: Time */}
      <div className="card" style={{ background: "white", marginBottom: "18px", padding: "18px" }}>
        <p style={{ 
          fontSize: "12px", 
          textTransform: "uppercase", 
          letterSpacing: "0.1em", 
          color: "var(--ink-faint)", 
          fontWeight: "700", 
          marginBottom: "10px" 
        }}>
          ⏱ Time Taken
        </p>
        <p style={{ fontSize: "14px", marginBottom: "4px" }}>
          Finished the resource: <strong>{story.duration_value} {story.duration_unit}</strong>
        </p>
        <p style={{ fontSize: "14px" }}>
          Felt ready: <strong>
            {story.felt_ready === "yes" 
              ? "Yes, when finished" 
              : `No, needed ${story.extra_time_value || "?"} ${story.extra_time_unit || ""} extra`
            }
          </strong>
        </p>
        {story.felt_ready === "no" && story.extra_time_reason && (
          <p style={{ fontSize: "13px", color: "var(--ink-light)", marginTop: "4px" }}>
            <strong>Why extra time:</strong> {story.extra_time_reason}
          </p>
        )}
      </div>

      {/* Card 5: Reflection */}
      <div className="card" style={{ background: "white", padding: "18px" }}>
        <p style={{ 
          fontSize: "12px", 
          textTransform: "uppercase", 
          letterSpacing: "0.1em", 
          color: "var(--ink-faint)", 
          fontWeight: "700", 
          marginBottom: "10px" 
        }}>
          📝 Reflection
        </p>
        <p style={{ fontSize: "14px", lineHeight: "1.6", marginBottom: "12px" }}>
          <span style={{ color: "var(--ink-faint)" }}>What worked & what didn't:</span><br />
          <em style={{ color: "var(--ink)" }}>"{story.what_worked}"</em>
        </p>
        {story.wish_i_knew && (
          <p style={{ fontSize: "14px", lineHeight: "1.6", marginBottom: "12px" }}>
            <span style={{ color: "var(--ink-faint)" }}>💡 What I wish I knew:</span>{" "}
            <em>"{story.wish_i_knew}"</em>
          </p>
        )}
        <p style={{ fontSize: "14px" }}>
          <span style={{ color: "var(--ink-faint)" }}>👍 Beginner-friendly:</span>{" "}
          <strong>{story.beginner_friendly === "yes" ? "Yes" : "No"}</strong>
        </p>
      </div>

      <p style={{ 
        fontSize: "12px", 
        color: "var(--ink-faint)", 
        marginTop: "12px", 
        textAlign: "right" 
      }}>
        Shared on {new Date(story.created_at).toLocaleDateString()}
      </p>

      {/* Actions */}
      <div className="buttons" style={{ marginTop: "24px" }}>
        <Link href="/contributions" className="btn ghost">← Back to Contributions</Link>
        <Link href={`/contributions/${params.id}/edit`} className="btn">Edit Story</Link>
      </div>
    </main>
  );
}