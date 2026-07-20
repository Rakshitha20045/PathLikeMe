# PathLikeMe

> **Real learning paths from real people. Not star ratings.**

**Live:** [path-like-mee-blond.vercel.app](https://path-like-mee-blond.vercel.app)

---

## What is PathLikeMe?

PathLikeMe is a platform where learners share their **real, honest learning journeys** — what they studied, how long it took, what worked, what didn't — so others who start from the **exact same place** can follow a path that actually fits their situation.

### The Problem

When you want to learn something new (say, System Design or React), you go to Coursera, Udemy, Reddit, YouTube. You see 4.7 stars, 4.8 stars... but **none of them tell you**:

> *"Someone who started exactly where YOU are, with YOUR time constraint, used THIS specific video, and got ready in 3 days."*

Existing platforms show the **same reviews to everyone**, regardless of your starting level, time available, or goal.

### The Solution

PathLikeMe matches you with people who:
- Started at **your level** (nothing at all / basics / medium / experienced)
- Had **your time constraint** (a few days / 1-2 weeks / 1 month+)
- Had **your goal** (interview prep vs. upskilling)

Instead of a generic star rating, you get a **real timeline, real resources, and honest friction points** from someone who was in your shoes.

---

## How It Works

### For Someone Who Needs Guidance ("Find My Path")

1. **Pick your goal** — Interview prep or Upskill
2. **Pick your topic** — System Design, Python, Docker, DSA, or type your own
3. **Set your starting level** — Nothing at all / Basics / Medium / Experienced
4. **Set your time** — A few days / 1-2 weeks / 1 month or more
5. **Get matched** — See real stories from people in your exact situation, with synthesized patterns like *"3 people used Video X and got ready in 2-4 days"*

### For Someone Who Wants to Help ("Share Your Story")

1. **Verify your email** — Auto-fetches your profile if it exists
2. **Pick your topic** — Same categories or custom
3. **Set your starting point** — How much did you know? Why were you learning?
4. **Add resources** — YouTube videos, courses, articles, roadmaps (with links, cost, language, tags)
5. **Set your timeline** — How long to finish? Did you feel confident, or did it take extra time?
6. **Share honestly** — What worked? What didn't? What do you wish you knew?
7. **Preview & submit** — One click to publish. Your story helps the next person.

---

## Key Features

| Feature | Description |
|---------|-------------|
| **Personalized Matching** | Matches by starting level + time + goal, not just topic |
| **Semantic Search** | Uses Cohere AI embeddings to find similar stories even when exact topic/category doesn't match |
| **Synthesized Results** | Aggregates multiple stories to show patterns ("X people used this, took Y days") |
| **Honest Timelines** | Separates "time to finish" from "time to feel confident" |
| **Resource Tagging** | Every resource tagged with type, cost, language, and content style |
| **Roadmap Upload** | Users can upload visual roadmaps alongside their stories |
| **User Profiles** | Name, role, company, college, GitHub, LinkedIn — with contribution heatmap |
| **Contribution Dashboard** | View, edit, or delete all your shared stories in one place |
| **Guide Page** | Built-in walkthrough with screenshots for new users |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript |
| **Styling** | Tailwind CSS 3, custom CSS variables |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Backend** | Next.js API Routes (Serverless) |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (cookie-based, middleware-protected) |
| **AI / Embeddings** | Cohere AI (`embed-english-v3.0`) |
| **Vector Search** | Supabase `pgvector` with `match_stories` RPC function |
| **Deployment** | Vercel |

---

## Database Schema (Supabase)

### Tables

- **`profiles`** — User profiles (name, email, role, company, college, GitHub, LinkedIn)
- **`stories`** — Shared learning journeys (category, starting_level, reason, duration, felt_ready, what_worked, wish_i_knew, embedding vector)
- **`resources`** — Linked to stories (type, title, links, cost, language, tags)
- **`roadmaps`** — Linked to stories (title, image)
- **`roadmap_steps`** — Individual steps inside a roadmap

### Key RPC Function

- **`match_stories(query_embedding, match_threshold, match_count)`** — Performs cosine similarity search on story embeddings using pgvector

---

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/stories` | POST | Submit a new story with Cohere embedding |
| `/api/find-path` | POST | Find matching stories (exact match → semantic fallback) |
| `/api/profile-by-email` | GET | Fetch or verify profile by email |
| `/api/seed-embeddings` | POST | Batch-generate embeddings for existing stories |

---

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
COHERE_API_KEY=your_cohere_key
```

## Getting Started

```bash
# 1. Clone the repo
git clone https://github.com/Rakshitha20045/PathLikeMe.git
cd PathLikeMe

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase and Cohere keys

# 4. Run locally
npm run dev
```

Open http://localhost:3000

## Folder Structure

```
PathLikeMe/
├── src/
│   ├── app/
│   │   ├── api/           # API routes (stories, find-path, profile, seed-embeddings)
│   │   ├── flow/          # "Find My Path" wizard
│   │   ├── share/         # "Share Your Story" wizard
│   │   ├── results/       # Match results page
│   │   ├── profile/       # User profile + contribution heatmap
│   │   ├── contributions/ # Dashboard to view/edit/delete stories
│   │   ├── guide/         # How-to guide with screenshots
│   │   ├── Nav.tsx        # Top navigation
│   │   ├── page.tsx       # Homepage
│   │   └── layout.tsx     # Root layout with Nav + Footer
│   ├── lib/
│   │   └── supabase.ts    # Supabase client setup
│   └── utils/
│       └── supabase/
│           └── server.ts  # Server-side Supabase client (SSR)
├── public/
│   └── images/guide/      # Guide page screenshots
├── middleware.ts          # Auth session refresh middleware
├── next.config.mjs        # Next.js config (standalone output)
├── tailwind.config.ts     # Tailwind config
└── package.json
```

## Why PathLikeMe Wins

| Traditional Platforms | PathLikeMe |
|---|---|
| 4.7★ average rating | "3 people used this video and got ready in 2-4 days" |
| Same review for everyone | Matched by YOUR starting level + time + goal |
| "Great course!" | Exact resources, links, timeline, and friction points |
| Star ratings | Honest separation of "finished" vs "felt confident" |
| Static database | Living network — every shared story makes future searches better |

## Built For

- **Self-learners** — Who need a real path, not a generic recommendation
- **Interview preppers** — Who need to get ready fast with proven timelines
- **Career switchers** — Who need to see what someone in their exact situation actually did

## Team

Built by **Rakshitha** — AI Developer