# PathLikeMe — System Architecture

> End-to-end technical architecture for the PathLikeMe platform.

---
## Core Innovation: AI + Vector DB + Smart Matching

PathLikeMe is built on three technical pillars that work together to solve a problem no traditional platform can:

| Pillar | Technology | What It Does |
|--------|-----------|--------------|
| **AI** | Cohere `embed-english-v3.0` | Converts stories and queries into 1024-dimensional meaning vectors |
| **Vector DB** | Supabase `pgvector` | Stores embeddings and performs lightning-fast cosine similarity search |
| **Smart Matching** | Exact Match → Semantic Fallback | Prioritizes precision, falls back to intelligence when data is sparse |

> **Result:** Instead of showing the same generic reviews to everyone, PathLikeMe finds people who started exactly where YOU are — even if they used different words to describe it.
---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │
│  │   Homepage  │  │  Find Path  │  │ Share Story │  │  User Profile   │   │
│  │   (page)    │  │   (flow)    │  │   (share)   │  │   (profile)     │   │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘   │
│         │                │                │                  │              │
│  ┌──────┴────────────────┴────────────────┴──────────────────┴────────┐   │
│  │                    Next.js 14 App Router (React 18)                 │   │
│  │              ┌─────────────┐  ┌─────────────┐  ┌─────────┐         │   │
│  │              │  Nav.tsx    │  │   UI.tsx    │  │Footer   │         │   │
│  │              │ (Client)    │  │ (Shared)    │  │(Shared) │         │   │
│  │              └─────────────┘  └─────────────┘  └─────────┘         │   │
│  └────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼ HTTP Requests
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API LAYER                                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────────┐  │
│  │  /api/stories   │  │  /api/find-path │  │  /api/profile-by-email      │  │
│  │     POST        │  │     POST        │  │      GET                    │  │
│  │                 │  │                 │  │                             │  │
│  │ • Validate input│  │ • Exact match   │  │ • Lookup profile            │  │
│  │ • Gen embedding │  │ • Semantic      │  │   by email                  │  │
│  │ • Insert story  │  │   fallback      │  │                             │  │
│  │ • Insert        │  │ • Synthesize    │  │                             │  │
│  │   resources     │  │   results       │  │                             │  │
│  │ • Insert        │  │                 │  │                             │  │
│  │   roadmap       │  │                 │  │                             │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                    /api/seed-embeddings  (POST)                          ││
│  │              Batch generate Cohere embeddings for existing stories       ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼ Database Queries / Auth
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATA & AI LAYER                                    │
│                                                                              │
│  ┌─────────────────────────────┐      ┌─────────────────────────────────┐   │
│  │        Supabase             │      │         Cohere AI               │   │
│  │    (PostgreSQL + pgvector)  │      │      (embed-english-v3.0)       │   │
│  │                             │      │                                 │   │
│  │  ┌─────────────────────┐  │      │  • Generate story embeddings    │   │
│  │  │     profiles        │  │      │    on create                    │   │
│  │  │  - id (PK)          │  │      │                                 │   │
│  │  │  - email (unique)   │  │      │  • Generate query embeddings    │   │
│  │  │  - name, role, etc  │  │      │    on search                    │   │
│  │  └─────────────────────┘  │      │                                 │   │
│  │  ┌─────────────────────┐  │      └─────────────────────────────────┘   │
│  │  │      stories        │  │                                            │
│  │  │  - id (PK)          │  │      ┌─────────────────────────────────┐   │
│  │  │  - category         │  │      │      match_stories() RPC        │   │
│  │  │  - starting_level   │  │      │      (pgvector cosine sim)      │   │
│  │  │  - reason           │  │      │                                 │   │
│  │  │  - duration_value   │  │      │  Input: query_embedding[]       │   │
│  │  │  - duration_unit    │  │      │         match_threshold float   │   │
│  │  │  - felt_ready       │  │      │         match_count int         │   │
│  │  │  - what_worked      │  │      │  Output: matched stories[]    │   │
│  │  │  - embedding (vector│  │      │         with similarity score   │   │
│  │  └─────────────────────┘  │      └─────────────────────────────────┘   │
│  │  ┌─────────────────────┐  │                                            │
│  │  │     resources       │  │                                            │
│  │  │  - id (PK)          │  │                                            │
│  │  │  - story_id (FK)    │  │                                            │
│  │  │  - type, title      │  │                                            │
│  │  │  - links[]          │  │                                            │
│  │  │  - cost, language   │  │                                            │
│  │  │  - tags[]           │  │                                            │
│  │  └─────────────────────┘  │                                            │
│  │  ┌─────────────────────┐  │                                            │
│  │  │     roadmaps        │  │                                            │
│  │  │  - id (PK)          │  │                                            │
│  │  │  - story_id (FK)    │  │                                            │
│  │  │  - title            │  │                                            │
│  │  └─────────────────────┘  │                                            │
│  │  ┌─────────────────────┐  │                                            │
│  │  │   roadmap_steps       │  │                                            │
│  │  │  - id (PK)          │  │                                            │
│  │  │  - roadmap_id (FK)    │  │                                            │
│  │  │  - step_order, title │  │                                            │
│  │  └─────────────────────┘  │                                            │
│  └─────────────────────────────┘                                            │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼ Deployment
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DEPLOYMENT LAYER                                   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                         Vercel                                       │    │
│  │  • Next.js 14 (App Router)                                          │    │
│  │  • Serverless API Routes                                            │    │
│  │  • Static + Dynamic Rendering                                         │    │
│  │  • Edge Network CDN                                                   │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Data Flow Diagrams

### 2.1 Share Your Story (Write Flow)

```
User (Browser)
    │
    ▼
┌─────────────────┐
│  /share/page    │  ← React Client Component (useState wizard, 6 steps)
│   (Client)      │
└────────┬────────┘
         │
         │ Step 1: Email verify → GET /api/profile-by-email?email=...
         │         (fetches profile_id, name if exists)
         │
         │ Step 2-5: Collect form data (category, level, resources, timeline, review)
         │
         │ Step 6: Submit
         ▼
┌─────────────────┐
│  POST /api/     │
│    stories      │
└────────┬────────┘
         │
         ├── 1. Build embedding text:
         │      "Learning {category}. Starting from {level}. {reason}. {whatWorked}"
         │
         ├── 2. Call Cohere AI embed()
         │      Model: embed-english-v3.0
         │      InputType: search_document
         │
         ├── 3. Insert into `stories` table with embedding vector
         │
         ├── 4. Insert resources into `resources` table (linked by story_id)
         │
         └── 5. Insert roadmap + steps into `roadmaps` / `roadmap_steps`
                  (if roadmap provided)
         │
         ▼
    Supabase (PostgreSQL + pgvector)
```

### 2.2 Find My Path (Read Flow)

```
User (Browser)
    │
    ▼
┌─────────────────┐
│  /flow/page     │  ← React Client Component (wizard: goal → topic → level → time)
│   (Client)      │
└────────┬────────┘
         │
         │ Submit: {topic, startingLevel, timeAvailable, mode, reason}
         ▼
┌─────────────────┐
│  POST /api/     │
│   find-path     │
└────────┬────────┘
         │
         ├── 1. Check if topic is generic/empty
         │      (skip exact match for "Other", "+ Other", empty)
         │
         ├── 2. EXACT MATCH (if specific topic)
         │      SELECT * FROM stories
         │      WHERE category = topic AND starting_level = level
         │      ORDER BY created_at DESC LIMIT 20
         │
         ├── 3. SEMANTIC FALLBACK (if < 3 exact matches OR generic topic)
         │      a. Build search text:
         │         "Learning {topic}. Starting from {level}. Goal: {mode}. {reason}"
         │      b. Call Cohere AI embed()
         │         Model: embed-english-v3.0
         │         InputType: search_query
         │      c. Call Supabase RPC: match_stories(embedding, 0.5, 20)
         │         → Cosine similarity search on pgvector
         │
         ├── 4. DEDUPLICATE
         │      Remove semantic results already in exact matches
         │
         ├── 5. FETCH FULL DATA
         │      SELECT stories + resources + roadmaps for matched IDs
         │
         └── 6. SYNTHESIZE
                  Group by resource, calculate averages, build friction patterns
         │
         ▼
    Response → /results/page → Render matches with match scores, timelines, resources
```

### 2.3 Profile Flow

```
User (Browser)
    │
    ├── GET /profile → Server Component
    │      ├── Read email from cookie (userEmail)
    │      ├── Fetch profile from `profiles` table by email
    │      ├── Count stories by profile_id
    │      └── Render ProfileClient (edit form + heatmap)
    │
    ├── POST /profile/actions (Server Action)
    │      ├── upsertProfile(formData)
    │      │   └── INSERT/UPDATE `profiles` table
    │      └── setEmailCookie(email)
    │          └── Set HTTP-only cookie for session
    │
    └── GET /api/profile-by-email?email=...
           └── Return profile JSON (used in Share flow for auto-fill)
```

---

## 3. Database Schema

### 3.1 Entity Relationship Diagram

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│    profiles     │         │     stories     │         │    resources    │
├─────────────────┤         ├─────────────────┤         ├─────────────────┤
│ id (PK, uuid)   │◄────────│ profile_id (FK) │         │ id (PK, uuid)   │
│ email (unique)  │         │ id (PK, uuid)   │◄────────│ story_id (FK)   │
│ name            │         │ category        │         │ type            │
│ role            │         │ starting_level  │         │ custom_type     │
│ company         │         │ reason          │         │ title           │
│ college         │         │ duration_value  │         │ links (text[])  │
│ github_id       │         │ duration_unit   │         │ cost            │
│ linkedin_id     │         │ felt_ready      │         │ language        │
│ created_at      │         │ extra_time_*    │         │ tags (text[])   │
│ updated_at      │         │ what_worked     │         │ created_at      │
└─────────────────┘         │ wish_i_knew     │         └─────────────────┘
                            │ beginner_friendly│
                            │ embedding (vector│
                            │ email           │         ┌─────────────────┐
                            │ created_at      │         │    roadmaps     │
                            └─────────────────┘         ├─────────────────┤
                                    │                    │ id (PK, uuid)   │
                                    │                    │ story_id (FK)   │◄──┘
                                    │                    │ title           │
                                    │                    │ image_url       │
                                    │                    └─────────────────┘
                                    │                            │
                                    │                    ┌───────┴───────┐
                                    │                    │ roadmap_steps │
                                    │                    ├───────────────┤
                                    │                    │ id (PK, uuid) │
                                    │                    │ roadmap_id(FK)│
                                    │                    │ step_order    │
                                    │                    │ title         │
                                    │                    │ description   │
                                    │                    │ resource_link │
                                    │                    └───────────────┘
                                    ▼
                            ┌─────────────────┐
                            │ match_stories() │
                            │   RPC Function  │
                            ├─────────────────┤
                            │ Input:          │
                            │   query_embedding│
                            │   match_threshold│
                            │   match_count   │
                            │ Output:         │
                            │   story_id      │
                            │   similarity    │
                            │   (cosine sim)  │
                            └─────────────────┘
```

### 3.2 Table Definitions

#### `profiles`
| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() |
| email | text | UNIQUE, NOT NULL |
| name | text | |
| role | text | |
| company | text | |
| college | text | |
| github_id | text | |
| linkedin_id | text | |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

#### `stories`
| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() |
| profile_id | uuid | FOREIGN KEY → profiles(id) |
| email | text | NOT NULL |
| category | text | NOT NULL |
| starting_level | text | NOT NULL |
| reason | text | |
| duration_value | int | |
| duration_unit | text | (Days/Weeks/Months) |
| felt_ready | text | (yes/no) |
| extra_time_value | int | |
| extra_time_unit | text | |
| extra_time_reason | text | |
| what_worked | text | |
| wish_i_knew | text | |
| beginner_friendly | text | |
| embedding | vector(1024) | pgvector extension |
| created_at | timestamptz | DEFAULT now() |

#### `resources`
| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PRIMARY KEY |
| story_id | uuid | FOREIGN KEY → stories(id) |
| type | text | NOT NULL |
| custom_type | text | |
| title | text | NOT NULL |
| links | text[] | ARRAY of URLs |
| cost | text | (Free/Paid) |
| language | text | |
| tags | text[] | ARRAY |
| created_at | timestamptz | DEFAULT now() |

#### `roadmaps`
| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PRIMARY KEY |
| story_id | uuid | FOREIGN KEY → stories(id) |
| title | text | |
| image_url | text | |
| created_at | timestamptz | DEFAULT now() |

#### `roadmap_steps`
| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PRIMARY KEY |
| roadmap_id | uuid | FOREIGN KEY → roadmaps(id) |
| step_order | int | |
| title | text | |
| description | text | |
| resource_link | text | |
| created_at | timestamptz | DEFAULT now() |

---

## 4. API Specification

### 4.1 `POST /api/stories`

**Purpose:** Submit a new learning story with AI-generated embedding.

**Request Body:**
```json
{
  "category": "React",
  "profileId": "uuid",
  "email": "user@example.com",
  "startingLevel": "Nothing at all",
  "reason": "Interview prep",
  "durationValue": 3,
  "durationUnit": "Days",
  "feltReady": "yes",
  "extraTimeValue": null,
  "extraTimeUnit": null,
  "extraTimeReason": null,
  "whatWorked": "Mosh's video for big picture, then freeCodeCamp projects",
  "wishIKnew": "Start building projects immediately, watching alone isn't enough",
  "beginnerFriendly": "yes",
  "resources": [
    {
      "type": "YouTube video",
      "title": "React Tutorial - Programming with Mosh",
      "links": ["https://youtube.com/..."],
      "cost": "Free",
      "language": "English",
      "tags": ["hands-on", "beginner-friendly"]
    }
  ],
  "roadmap": {
    "title": "React Interview Roadmap",
    "steps": [
      { "title": "JSX & Components", "description": "..." },
      { "title": "Hooks & State", "description": "..." }
    ]
  }
}
```

**Flow:**
1. Build embedding text from category + level + reason + whatWorked
2. Call Cohere `embed()` → get 1024-dim vector
3. Insert story with embedding into `stories` table
4. Insert resources into `resources` table
5. Insert roadmap + steps into `roadmaps` / `roadmap_steps`

**Response:**
```json
{
  "success": true,
  "storyId": "uuid",
  "message": "Story shared successfully"
}
```

---

### 4.2 `POST /api/find-path`

**Purpose:** Find matching learning paths for a user's situation.

**Request Body:**
```json
{
  "topic": "React",
  "startingLevel": "Nothing at all",
  "timeAvailable": "A few days",
  "mode": "interview",
  "reason": "Have interview next week"
}
```

**Algorithm:**
```
1. isGenericTopic = !topic OR topic IN ('Other', '+ Other')

2. IF NOT isGenericTopic:
     exactMatches = SELECT * FROM stories
                    WHERE category = topic
                    AND starting_level = startingLevel
                    ORDER BY created_at DESC LIMIT 20

3. IF exactMatches.count < 3 OR isGenericTopic:
     searchText = "Learning {topic}. Starting from {startingLevel}. Goal: {mode}. {reason}"
     queryEmbedding = cohere.embed(searchText, search_query)
     semanticMatches = supabase.rpc('match_stories', {
       query_embedding: queryEmbedding,
       match_threshold: 0.5,
       match_count: 20
     })

4. Deduplicate: semanticMatches.filter(s => s.id NOT IN exactMatches.ids)

5. allMatches = exactMatches + semanticMatches

6. IF allMatches.count > 0:
     fullStories = SELECT * FROM stories
                   WHERE id IN allMatches.ids
                   WITH resources, roadmaps

7. Synthesize:
     - Group by resource title
     - Calculate avg time per resource
     - Extract friction patterns from what_worked/wish_i_knew
     - Calculate match score %
```

**Response:**
```json
{
  "matches": [
    {
      "id": "uuid",
      "category": "React",
      "starting_level": "Nothing at all",
      "match_score": 85,
      "resources": [...],
      "timeline": {
        "duration_value": 3,
        "duration_unit": "Days",
        "felt_ready": "yes"
      },
      "what_worked": "...",
      "profile": {
        "name": "Rakshitha",
        "role": "AI Developer"
      }
    }
  ],
  "synthesis": {
    "resource_patterns": [
      {
        "title": "React Tutorial - Programming with Mosh",
        "cited_by": 3,
        "avg_time": "2-4 days",
        "cost": "Free"
      }
    ],
    "friction_pattern": "Building projects was key — watching alone didn't help"
  },
  "search_method": "exact" | "semantic"
}
```

---

### 4.3 `GET /api/profile-by-email`

**Purpose:** Fetch user profile by email for auto-fill in Share flow.

**Query Params:** `?email=user@example.com`

**Response:**
```json
{
  "profile": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Rakshitha",
    "role": "AI Developer",
    "company": null,
    "college": null,
    "github_id": null,
    "linkedin_id": null
  }
}
```

---

### 4.4 Server Actions (`src/app/profile/actions.ts`)

#### `upsertProfile(formData: FormData)`
- Upserts profile into `profiles` table
- Fields: email, name, role, company, college, github_id, linkedin_id

#### `setEmailCookie(email: string)`
- Sets `userEmail` cookie for client-side session
- Used by Nav.tsx to show personalized links

---

## 5. Authentication & Session Flow

```
User visits site
    │
    ▼
┌─────────────────┐
│  middleware.ts  │  ← Runs on every request (except static assets)
│   (Edge)        │
└────────┬────────┘
         │
         ├── Create Supabase SSR client
         │      (using cookies from request)
         │
         ├── Call supabase.auth.getUser()
         │      (refreshes session if needed)
         │
         └── Pass updated cookies in response
         │
         ▼
    Pages can access session via:
    - Server: createClient() from @/utils/supabase/server
    - Client: cookie-based (userEmail for profile linking)
```

**Session Strategy:**
- No traditional login/password
- Email verification via profile lookup
- Cookie-based session (`userEmail`)
- Supabase Auth for SSR session management
- Middleware auto-refreshes tokens

---

## 6. AI / Embedding Pipeline

### 6.1 Story Embedding (Write)

```
Input: Story data
    │
    ▼
Build text:
"Learning React. Starting from Nothing at all. Interview prep. 
 Mosh's video for big picture, then freeCodeCamp projects"
    │
    ▼
Cohere embed-english-v3.0
    │
    ▼
Output: 1024-dim float vector
    │
    ▼
Store in stories.embedding (pgvector)
```

### 6.2 Query Embedding (Read)

```
Input: User query
    │
    ▼
Build text:
"Learning React. Starting from Nothing at all. Goal: interview. 
 Have interview next week"
    │
    ▼
Cohere embed-english-v3.0 (inputType: search_query)
    │
    ▼
Output: 1024-dim float vector
    │
    ▼
Supabase RPC: match_stories(embedding, 0.5, 20)
    │
    ▼
pgvector cosine similarity search
    │
    ▼
Return: stories ordered by similarity score
```

### 6.3 pgvector `match_stories` Function

```sql
CREATE OR REPLACE FUNCTION match_stories(
  query_embedding vector(1024),
  match_threshold float,
  match_count int
)
RETURNS TABLE(
  id uuid,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    stories.id,
    1 - (stories.embedding <=> query_embedding) AS similarity
  FROM stories
  WHERE 1 - (stories.embedding <=> query_embedding) > match_threshold
  ORDER BY stories.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

**Note:** `<=>` is the cosine distance operator in pgvector. `1 - distance = similarity`.

---

## 7. Frontend Architecture

### 7.1 Page Structure

| Route | Type | Purpose |
|-------|------|---------|
| `/` | Server | Homepage with hero, comparison, steps |
| `/flow` | Client | "Find My Path" wizard (6-step form) |
| `/share` | Client | "Share Your Story" wizard (6-step form) |
| `/results` | Server + Client | Match results with Suspense |
| `/profile` | Server + Client | User profile with edit form |
| `/contributions` | Server | Dashboard of user's stories |
| `/contributions/[id]` | Server | View single story |
| `/contributions/[id]/edit` | Client | Edit story form |
| `/guide` | Server | How-to guide with screenshots |

### 7.2 Component Hierarchy

```
layout.tsx (RootLayout)
    ├── Nav.tsx (Client)
    │     └── Reads userEmail cookie
    │     └── Shows personalized links
    │
    ├── PageTransition (Client - Framer Motion)
    │     └── page content
    │
    └── Footer (Shared)

page.tsx (Homepage)
    └── Hero section
    └── Comparison cards
    └── Pace chips
    └── How it works steps

/flow/page.tsx (Find My Path)
    └── Mode selection (Interview vs Upskill)
    └── Topic selection
    └── Level selection
    └── Time selection
    └── Submit → /results

/share/page.tsx (Share Story)
    └── Step 1: Email + Profile verify
    └── Step 2: Topic + Starting level
    └── Step 3: Resources + Roadmap
    └── Step 4: Timeline
    └── Step 5: Honest review
    └── Step 6: Preview + Submit

/results/page.tsx
    └── Suspense boundary
    └── ResultsContent (Client)
          └── Match cards
          └── Synthesis panel
          └── Resource breakdown

/profile/page.tsx
    └── ProfileClient (Client)
          └── View mode / Edit mode
          └── Contribution heatmap
```

### 7.3 State Management

- **No global state library** (no Redux, Zustand, etc.)
- **Local state** via React `useState` in wizard components
- **Server state** via Server Components + API calls
- **Session state** via cookies (userEmail)
- **Form state** managed per-step in wizards

---

## 8. Deployment & Build

### 8.1 Next.js Config

```js
// next.config.mjs
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  output: 'standalone',  // For Docker/Vercel optimized builds
};
export default nextConfig;
```

### 8.2 Build Output

```
.next/standalone/
    ├── server.js          # Node.js server entry
    ├── .next/             # Static + dynamic assets
    └── node_modules/      # Production dependencies
```

### 8.3 Environment Variables (Production)

| Variable | Source | Used By |
|----------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel Env | Client + Server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel Env | Client + Server |
| `COHERE_API_KEY` | Vercel Env | Server (API routes) |

---

## 9. Security Considerations

| Layer | Measure |
|-------|---------|
| **Auth** | Supabase Auth with SSR, cookie-based sessions |
| **Middleware** | Auto-refresh tokens, protected routes |
| **API** | Input validation on all endpoints |
| **Database** | RLS (Row Level Security) policies on Supabase tables |
| **Env Vars** | Server-only keys never exposed to client |
| **CORS** | Handled by Next.js API routes (same-origin) |

---

## 10. Performance Optimizations

| Strategy | Implementation |
|----------|--------------|
| **Static Generation** | Homepage, Guide page pre-rendered at build time |
| **Dynamic Rendering** | Results, Profile use `force-dynamic` for fresh data |
| **Streaming** | Suspense boundaries on data-heavy pages |
| **Edge Caching** | Vercel CDN for static assets |
| **Image Optimization** | Next.js Image component for guide screenshots |
| **Font Optimization** | `next/font` for Geist + Inter loading |

---

## 11. Future Enhancements

| Feature | Description |
|---------|-------------|
| **OpenAI Integration** | Generate AI-summarized paths from multiple stories |
| **Real-time Updates** | Supabase Realtime for live contribution feed |
| **Social Features** | Follow contributors, comment on stories |
| **Mobile App** | React Native version for on-the-go sharing |
| **Chrome Extension** | One-click share from YouTube/Coursera |
| **Analytics** | Track which paths lead to successful outcomes |

---
