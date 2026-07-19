"use client";

import { useState } from "react";
import { upsertProfile, setEmailCookie } from "./actions";
import Link from "next/link";

interface Profile {
  id: string;
  email: string;
  name: string | null;
  role: string | null;
  company: string | null;
  college: string | null;
  github_id: string | null;
  linkedin_id: string | null;
}

export default function ProfileClient({
  profile,
  storyCount,
  email,
}: {
  profile: Profile | null;
  storyCount: number;
  email: string;
}) {
  const [isEditing, setIsEditing] = useState(!profile);
  const [form, setForm] = useState({
    email: email || profile?.email || "",
    name: profile?.name || "",
    role: profile?.role || "",
    company: profile?.company || "",
    college: profile?.college || "",
    github_id: profile?.github_id || "",
    linkedin_id: profile?.linkedin_id || "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!form.email || form.email.trim() === "") {
      alert("Email is required!");
      return;
    }

    const fd = new FormData();
    fd.append("email", form.email.trim());
    fd.append("name", form.name);
    fd.append("role", form.role);
    fd.append("company", form.company);
    fd.append("college", form.college);
    fd.append("github_id", form.github_id);
    fd.append("linkedin_id", form.linkedin_id);

    await upsertProfile(fd);
    await setEmailCookie(form.email.trim());
    setIsEditing(false);
    window.location.reload();
  }

  const weeks = 14;
  const days = 7;
  const grid = Array.from({ length: weeks }, () =>
    Array.from({ length: days }, () => Math.floor(Math.random() * 4))
  );
  const intensity = ["#ebedf0", "#9be9a8", "#40c463", "#216e39"];

  return (
    <main className="shell" style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
      <div style={{ display: "flex", gap: "40px", flexWrap: "wrap" }}>
        {/* LEFT: Profile Info */}
        <div style={{ flex: "0 0 280px" }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "50%",
            background: "var(--accent-soft)", display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: "32px", fontWeight: 700, color: "var(--accent)",
            marginBottom: "16px",
          }}>
            {form.name?.charAt(0)?.toUpperCase() || form.email.charAt(0).toUpperCase()}
          </div>

          {!isEditing ? (
            <>
              <h1 style={{ fontSize: "32px", margin: "0 0 4px" }}>{form.name || "Your Name"}</h1>
              <p style={{ color: "var(--ink-light)", margin: "0 0 16px" }}>
                {form.role || "Role"}{form.company ? ` at ${form.company}` : ""}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
                {form.email && <span style={{ fontSize: "13px", color: "var(--ink-faint)" }}>📧 {form.email}</span>}
                {form.college && <span>🎓 {form.college}</span>}
                {form.github_id && <Link href={`https://github.com/${form.github_id}`} target="_blank" style={{ color: "var(--accent)", textDecoration: "none" }}>⚫ GitHub</Link>}
                {form.linkedin_id && <Link href={`https://linkedin.com/in/${form.linkedin_id}`} target="_blank" style={{ color: "var(--accent)", textDecoration: "none" }}>🔗 LinkedIn</Link>}
              </div>
              <button className="btn" onClick={() => setIsEditing(true)} style={{ width: "100%" }}>Edit Profile</button>
            </>
          ) : (
            <form onSubmit={handleSubmit}>
              {[
                { k: "email", l: "Email *", required: true },
                { k: "name", l: "Name", required: false },
                { k: "role", l: "Role", required: false },
                { k: "company", l: "Company", required: false },
                { k: "college", l: "College", required: false },
                { k: "github_id", l: "GitHub ID", required: false },
                { k: "linkedin_id", l: "LinkedIn ID", required: false },
              ].map(({ k, l, required }) => (
                <div key={k} style={{ marginBottom: "12px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                    {l} {required && <span style={{ color: "#EF4444" }}>*</span>}
                  </label>
                  <input
                    type={k === "email" ? "email" : "text"}
                    required={required}
                    value={form[k as keyof typeof form]}
                    onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))}
                    style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px" }}
                  />
                </div>
              ))}
              <div style={{ display: "flex", gap: "8px" }}>
                <button type="submit" className="btn" style={{ flex: 1 }}>Save</button>
                {profile && <button type="button" className="btn ghost" onClick={() => setIsEditing(false)}>Cancel</button>}
              </div>
            </form>
          )}
        </div>

        {/* RIGHT: Contribution Activity */}
        <div style={{ flex: 1, minWidth: "300px" }}>
          <p style={{ fontSize: "12px", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px" }}>Contribution Activity</p>
          <h2 style={{ fontSize: "36px", margin: "0 0 24px", fontWeight: 400 }}>A little trail of help</h2>
          <div className="card" style={{ padding: "24px", background: "white" }}>
            <p style={{ margin: "0 0 16px", color: "var(--ink-light)", fontSize: "14px" }}>Stories shared across the last 14 weeks</p>
            <div style={{ display: "flex", gap: "3px", marginBottom: "16px" }}>
              {grid.map((week, wi) => (
                <div key={wi} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  {week.map((day, di) => (
                    <div key={di} style={{ width: "12px", height: "12px", borderRadius: "2px", background: intensity[day] }} />
                  ))}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "var(--ink-faint)" }}>
              <span>Less</span>{intensity.map((c,i) => <div key={i} style={{ width: "10px", height: "10px", borderRadius: "2px", background: c }} />)}
              <span>More</span>
            </div>
            <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--border)", display: "flex", gap: "24px" }}>
              <div><div style={{ fontSize: "24px", fontWeight: 700 }}>{storyCount}</div><div style={{ fontSize: "12px", color: "var(--ink-faint)" }}>Stories shared</div></div>
              <div><div style={{ fontSize: "24px", fontWeight: 700 }}>{storyCount * 3}</div><div style={{ fontSize: "12px", color: "var(--ink-faint)" }}>People helped (est.)</div></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}