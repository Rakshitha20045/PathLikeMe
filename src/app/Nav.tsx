"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Nav() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");

  useEffect(() => {
    // Read email from cookie
    const match = document.cookie.match(/userEmail=([^;]+)/);
    if (match) {
      setEmail(decodeURIComponent(match[1]));
    }
  }, []);

  const links = [
    { href: "/flow", label: "Find My Path" },
    { href: "/share", label: "Share Story" },
    { href: "/contributions", label: "My Contributions" },
    { href: email ? `/profile?email=${encodeURIComponent(email)}` : "/profile", label: "Profile" },
    { href: "/guide", label: "Guide" },
  ];

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 24px",
        borderBottom: "1px solid var(--border)",
        background: "var(--bg)",
      }}
    >
      <Link
        href="/"
        style={{
          fontSize: "20px",
          fontWeight: 700,
          color: "var(--ink)",
          textDecoration: "none",
        }}
      >
        PathLikeMe
      </Link>

      <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
        {links.map((link) => {
          const isActive = pathname === link.href.split("?")[0];
          return (
            <Link
              key={link.label}
              href={link.href}
              style={{
                fontSize: "14px",
                fontWeight: 500,
                color: isActive ? "var(--accent)" : "var(--ink-light)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}