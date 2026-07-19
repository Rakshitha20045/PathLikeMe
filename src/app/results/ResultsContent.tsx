"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLang, setSelectedLang] = useState("all");

  // All Indian languages from your share form
  const allLanguages = [
    "English", "Tamil", "Hindi", "Telugu", "Malayalam",
    "Kannada", "Bengali", "Marathi", "Gujarati", "Punjabi",
    "Urdu", "Other"
  ];

  const topic = searchParams.get("topic") || "";
  const level = searchParams.get("level") || "";
  const time = searchParams.get("time") || "";
  const mode = searchParams.get("mode") || "";
  const reason = searchParams.get("reason") || "";

  useEffect(() => {
    if (!topic || !level || !time) {
      router.push("/flow");
      return;
    }

    fetch("/api/find-path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic,
        startingLevel: level,
        timeAvailable: time,
        mode,
        reason,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setResult(data);
        } else {
          setError(data.error || "Something went wrong");
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [topic, level, time, mode, reason, router]);

  // Get languages that actually exist in matched stories
  const getAvailableLanguages = () => {
    if (!result?.stories) return [];
    const available = new Set<string>();
    result.stories.forEach((story: any) => {
      story.resources?.forEach((r: any) => {
        if (r.language && allLanguages.includes(r.language)) {
          available.add(r.language);
        }
      });
    });
    return Array.from(available);
  };

  // Filter stories by selected language
  const getFilteredStories = () => {
    if (!result?.stories) return [];
    if (selectedLang === "all") return result.stories;
    return result.stories.filter((story: any) =>
      story.resources?.some((r: any) => r.language === selectedLang)
    );
  };

  if (loading)
    return (
      <main className="shell" style={{ textAlign: "center", paddingTop: "100px" }}>
        <div style={{ fontSize: "48px", marginBottom: "20px" }}>🔍</div>
        <h2>Finding your path...</h2>
        <p className="muted">Searching through real stories</p>
      </main>
    );

  if (error)
    return (
      <main className="shell">
        <div className="card" style={{ padding: "40px", textAlign: "center" }}>
          <p style={{ color: "#EF4444", marginBottom: "16px" }}>⚠️ {error}</p>
          <button className="btn" onClick={() => router.push("/flow")}>
            Try Again
          </button>
        </div>
      </main>
    );

  if (!result?.matchFound)
    return (
      <main className="shell">
        <div className="card" style={{ padding: "40px", textAlign: "center" }}>
          <h2>No exact match found</h2>
          <p className="muted" style={{ marginBottom: "24px" }}>
            We don&apos;t have enough stories for {topic} at {level} level yet.
          </p>
          <div className="buttons">
            <Link href="/flow" className="btn">
              Try Different Options
            </Link>
            <Link href="/share" className="btn secondary">
              Share Your Story →
            </Link>
          </div>
        </div>
      </main>
    );

  const s = result.synthesis;
  const stories = getFilteredStories();
  const availableLanguages = getAvailableLanguages();

  return (
    <main className="shell" style={{ maxWidth: "800px" }}>
      {/* Match Badge */}
      <div
        style={{
          background: "var(--accent-soft)",
          padding: "16px 20px",
          borderRadius: "12px",
          marginBottom: "24px",
        }}
      >
        <span style={{ color: "var(--accent)", fontWeight: "700" }}>
          ✅ Match found
        </span>
        <span style={{ color: "var(--ink-light)" }}>
          {" "}
          · Based on {result.basedOn} real {result.basedOn === 1 ? "story" : "stories"}
        </span>
        <p
          style={{
            margin: "6px 0 0",
            color: "var(--ink-light)",
            fontSize: "14px",
          }}
        >
          For someone in <strong>{mode}</strong> mode, learning {topic} from{" "}
          {level.toLowerCase()}, with {time.toLowerCase()}
        </p>
      </div>

      {/* Title */}
      <h1 style={{ fontSize: "36px", lineHeight: "1.2", marginBottom: "12px" }}>
        {s.title}
      </h1>
      <p
        style={{
          color: "var(--ink-light)",
          fontSize: "16px",
          marginBottom: "32px",
          lineHeight: "1.6",
        }}
      >
        {s.subtitle}
      </p>

      {/* Top Resource Card */}
      {s.topResource && (
        <div
          className="card"
          style={{
            padding: "24px",
            marginBottom: "20px",
            borderLeft: "4px solid var(--accent)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <span style={{ fontSize: "24px" }}>
              {s.topResource.type?.includes("YouTube") ? "📹" : "📚"}
            </span>
            <div>
              <b style={{ fontSize: "18px" }}>{s.topResource.name}</b>
              <div style={{ color: "var(--accent)", fontSize: "14px" }}>
                {s.topResource.cost} · Cited by {s.topResource.citedBy} of{" "}
                {s.topResource.totalStories}
              </div>
            </div>
          </div>

          {/* Timeline */}
          {s.timeline.length > 0 && (
            <div
              style={{
                borderLeft: "2px solid var(--accent)",
                paddingLeft: "16px",
                marginTop: "16px",
                overflow: "hidden",
              }}
            >
              {s.timeline.map((t: any, i: number) => (
                <div key={i} style={{ marginBottom: "12px", overflow: "hidden" }}>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "var(--accent)",
                      textTransform: "uppercase",
                    }}
                  >
                    Step {t.step}
                  </span>
                  <p style={{ margin: "4px 0 0", fontSize: "14px" }}>
                    {t.type === "image" ? "🖼️ Image is attached" : t.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Avg Time */}
      <div
        className="card"
        style={{
          padding: "20px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <span style={{ fontSize: "32px" }}>⏱️</span>
        <div>
          <b style={{ fontSize: "16px" }}>Average time: {s.avgTime.display}</b>
          <p className="muted" style={{ margin: "4px 0 0", fontSize: "13px" }}>
            Based on {result.basedOn} real experiences
          </p>
        </div>
      </div>

      {/* Friction Pattern */}
      {s.frictionPattern && (
        <div
          className="card"
          style={{
            background: "var(--cream-warm)",
            padding: "20px",
            marginBottom: "20px",
            border: "1px solid var(--accent-border)",
          }}
        >
          <p
            style={{
              fontSize: "13px",
              fontWeight: "700",
              marginBottom: "8px",
              color: "var(--accent)",
            }}
          >
            ⚠️ Friction pattern · {s.frictionPattern.count}
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "var(--ink-light)",
              lineHeight: "1.5",
            }}
          >
            &ldquo;{s.frictionPattern.text}&rdquo;
          </p>
        </div>
      )}

      {/* Language Filter */}
      {availableLanguages.length > 0 && (
        <div
          className="card"
          style={{
            padding: "16px 20px",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: "600" }}>🌐 Language:</span>
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              fontSize: "14px",
              background: "white",
              cursor: "pointer",
              minWidth: "120px",
            }}
          >
            <option value="all">All languages</option>
            {availableLanguages.map((lang: string) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <span style={{ fontSize: "13px", color: "var(--ink-faint)" }}>
            {stories.length} {stories.length === 1 ? "story" : "stories"} shown
          </span>
        </div>
      )}

      {/* Individual Stories */}
      <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>
        Real stories that match {stories.length > 0 && `(${stories.length})`}
      </h2>

      {stories.length === 0 && selectedLang !== "all" && (
        <div className="card" style={{ padding: "24px", textAlign: "center", marginBottom: "12px" }}>
          <p className="muted">No stories in {selectedLang}. Try another language.</p>
          <button className="btn ghost" onClick={() => setSelectedLang("all")}>
            Show all
          </button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {stories.map((story: any) => (
          <Link
            key={story.id}
            href={`/story/${story.id}`}
            style={{ textDecoration: "none" }}
          >
            <div
              className="card"
              style={{
                padding: "16px 20px",
                cursor: "pointer",
                transition: "transform 0.2s",
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform =
                  "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "8px",
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "var(--accent)",
                    }}
                  >
                    ⭐ {story.matchScore}% match
                  </span>
                  <h3
                    style={{
                      fontSize: "16px",
                      margin: "4px 0 0",
                      color: "var(--ink)",
                    }}
                  >
                    {story.category} · {story.starting_level}
                  </h3>
                </div>
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--ink-faint)",
                    background: "var(--cream-warm)",
                    padding: "4px 10px",
                    borderRadius: "12px",
                  }}
                >
                  {story.resources?.length || 0} resources
                </span>
              </div>

              {/* 👤 SHARED BY */}
              {story.sharer_name && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                  <div style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    background: "var(--accent-soft)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "var(--accent)",
                  }}>
                    {story.sharer_name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: "13px", color: "var(--ink-light)", fontWeight: 500 }}>
                    Shared by <strong>{story.sharer_name}</strong>
                    {story.sharer_role && ` · ${story.sharer_role}`}
                  </span>
                </div>
              )}

              <p
                className="muted"
                style={{
                  fontSize: "13px",
                  marginBottom: "8px",
                  lineHeight: "1.5",
                  wordBreak: "break-word",
                }}
              >
                {story.what_worked?.substring(0, 120)}...
              </p>

              {/* Language tags */}
              {story.resources && story.resources.length > 0 && (() => {
                const seen = new Set<string>();
                const tags: JSX.Element[] = [];
                story.resources.forEach((r: any) => {
                  if (r.language && !seen.has(r.language)) {
                    seen.add(r.language);
                    tags.push(
                      <span
                        key={r.language}
                        style={{
                          fontSize: "11px",
                          color: "#059669",
                          background: "#D1FAE5",
                          padding: "2px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        {r.language}
                      </span>
                    );
                  }
                });
                return tags.length > 0 ? (
                  <div style={{ display: "flex", gap: "6px", marginBottom: "8px", flexWrap: "wrap" }}>
                    {tags}
                  </div>
                ) : null;
              })()}

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {story.matchReasons.map((r: string, i: number) => (
                  <span
                    key={i}
                    style={{
                      fontSize: "11px",
                      color: "var(--accent)",
                      background: "var(--accent-soft)",
                      padding: "3px 10px",
                      borderRadius: "10px",
                    }}
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Actions */}
      <div className="buttons" style={{ marginTop: "32px", marginBottom: "40px" }}>
        <button className="btn ghost" onClick={() => router.push("/flow")}>
          Start over
        </button>
        <Link href="/share" className="btn secondary">
          Share your story →
        </Link>
      </div>
    </main>
  );
}