import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function StoryPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();

  const { data: story } = await supabase
    .from("stories")
    .select(
      `
      *,
      resources (*),
      roadmaps (
        *,
        roadmap_steps (*)
      )
    `
    )
    .eq("id", params.id)
    .single();

  if (!story) notFound();

  // Fetch the profile using profile_id
  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", story.profile_id)
    .single();

  const sharerName = profile?.name || "Anonymous";
  const sharerRole = profile?.role || "";

  const mood =
    story.starting_level === "Nothing at all"
      ? "😰 Panic"
      : story.starting_level === "Basics"
      ? "😌 Curious"
      : story.starting_level === "Medium"
      ? "🎯 Focused"
      : "🔥 Deep";

  return (
    <main className="shell">
      <div className="eyebrow">Story Details</div>
      <h1>{story.category}</h1>

      {/* Contributor Card */}
      <div
        className="card"
        style={{ background: "white", marginBottom: "18px", padding: "20px" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "8px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "var(--accent-soft)",
              display: "grid",
              placeItems: "center",
              fontWeight: "700",
              color: "var(--accent)",
              fontFamily: "Newsreader,serif",
            }}
          >
            {sharerName[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <b style={{ fontSize: "16px", display: "block" }}>
              {sharerName} · {story.category}
              {sharerRole && ` · ${sharerRole}`}
            </b>
            <span style={{ color: "var(--ink-faint)", fontSize: "13px" }}>
              Started: {story.starting_level} · {mood}
            </span>
          </div>
        </div>
        {story.reason && (
          <p
            style={{
              fontSize: "14px",
              color: "var(--ink-light)",
              marginTop: "8px",
            }}
          >
            <strong>Why:</strong> {story.reason}
          </p>
        )}
      </div>

      {/* Resources */}
      {story.resources && story.resources.length > 0 && (
        <div style={{ marginBottom: "18px" }}>
          <p
            style={{
              fontSize: "12px",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "var(--ink-faint)",
              fontWeight: "700",
              marginBottom: "12px",
            }}
          >
            📚 Resources Used ({story.resources.length})
          </p>
          {story.resources.map((r: any, i: number) => (
            <div
              key={r.id}
              className="card"
              style={{
                background: "white",
                marginBottom: "12px",
                padding: "18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    background: "var(--accent)",
                    color: "white",
                    borderRadius: "6px",
                    padding: "2px 8px",
                    fontSize: "12px",
                    fontWeight: "700",
                  }}
                >
                  #{i + 1}
                </span>
                <b style={{ fontSize: "15px" }}>{r.title || "Untitled"}</b>
              </div>
              <p
                style={{
                  fontSize: "13px",
                  color: "var(--ink-light)",
                  marginBottom: "8px",
                }}
              >
                {r.type} · {r.cost} · {r.language}
              </p>
              {r.links?.filter(Boolean).length > 0 && (
                <div style={{ marginBottom: "10px" }}>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "var(--ink-faint)",
                      marginBottom: "4px",
                    }}
                  >
                    Links:
                  </p>
                  {r.links
                    .filter(Boolean)
                    .map((l: string, j: number) => (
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
                          wordBreak: "break-all",
                        }}
                      >
                        • {l}
                      </a>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Roadmap */}
      {story.roadmaps && story.roadmaps.length > 0 && (
        <div style={{ marginBottom: "18px" }}>
          {story.roadmaps.map((rm: any) => (
            <div
              key={rm.id}
              className="card"
              style={{
                background: "white",
                marginBottom: "18px",
                padding: "18px",
              }}
            >
              <p
                style={{
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "var(--ink-faint)",
                  fontWeight: "700",
                  marginBottom: "10px",
                }}
              >
                🗺 Roadmap
              </p>
              {rm.title && (
                <b
                  style={{
                    fontSize: "14px",
                    display: "block",
                    marginBottom: "8px",
                  }}
                >
                  {rm.title}
                </b>
              )}
              {rm.roadmap_steps?.map((step: any, i: number) => (
                <div key={step.id} style={{ marginTop: "8px" }}>
                  {step.step_type === "image" ? (
                    <>
                      <img
                        src={step.content}
                        alt={`Roadmap step ${i + 1}`}
                        style={{
                          maxWidth: "100%",
                          maxHeight: "300px",
                          borderRadius: "8px",
                          border: "1px solid var(--border)",
                        }}
                      />
                      <a
                        href={step.content}
                        download={`roadmap-step-${i + 1}.png`}
                        className="btn ghost"
                        style={{
                          marginTop: "8px",
                          display: "inline-block",
                          fontSize: "13px",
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

      {/* Time */}
      <div
        className="card"
        style={{ background: "white", marginBottom: "18px", padding: "18px" }}
      >
        <p
          style={{
            fontSize: "12px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--ink-faint)",
            fontWeight: "700",
            marginBottom: "10px",
          }}
        >
          ⏱ Time Taken
        </p>
        <p style={{ fontSize: "14px", marginBottom: "4px" }}>
          Finished the resource:{" "}
          <strong>
            {story.duration_value} {story.duration_unit}
          </strong>
        </p>
        <p style={{ fontSize: "14px" }}>
          Felt ready:{" "}
          <strong>
            {story.felt_ready === "yes"
              ? "Yes, when finished"
              : `No, needed ${story.extra_time_value || "?"} ${
                  story.extra_time_unit || ""
                } extra`}
          </strong>
        </p>
      </div>

      {/* Reflection */}
      <div className="card" style={{ background: "white", padding: "18px" }}>
        <p
          style={{
            fontSize: "12px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--ink-faint)",
            fontWeight: "700",
            marginBottom: "10px",
          }}
        >
          📝 Reflection
        </p>
        <p
          style={{ fontSize: "14px", lineHeight: "1.6", marginBottom: "12px" }}
        >
          <span style={{ color: "var(--ink-faint)" }}>
            What worked & what didn't:
          </span>
          <br />
          <em style={{ color: "var(--ink)" }}>"{story.what_worked}"</em>
        </p>
        {story.wish_i_knew && (
          <p
            style={{ fontSize: "14px", lineHeight: "1.6", marginBottom: "12px" }}
          >
            <span style={{ color: "var(--ink-faint)" }}>
              💡 What I wish I knew:
            </span>{" "}
            <em>"{story.wish_i_knew}"</em>
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="buttons" style={{ marginTop: "24px" }}>
        <Link href="/flow" className="btn ghost">
          ← Find My Path
        </Link>
        <Link href="/share" className="btn">
          Share Your Story
        </Link>
      </div>
    </main>
  );
}