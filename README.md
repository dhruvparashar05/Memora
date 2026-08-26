# 🧠 Memora AI - Smart Meeting Intelligence Platform

Memora AI is a next-generation meeting assistant that transforms raw audio recordings into structured, searchable, and interconnected organizational knowledge. Built on a **Zero-Trust Client** architecture, Memora provides meeting transcription, semantic RAG search, interactive knowledge graphs, chronological decision ledgers, automated cross-meeting conflict detection, and granular analytics.

It supports dual execution modes: a fully functional **Local Sandbox Mode** using local storage and in-browser mock states, and a **Secure Cloud Mode** backed by Supabase (with pgvector extensions) and Gemini API.

---

## ✨ Features

### 1. 🎙️ Meeting Transcription & AI Summary
* **Audio Processing**: Secure ingestion of `.mp3`, `.wav`, and `.m4a` files (capped at 150MB) with frontend extension and MIME validations.
* **AI Analysis**: Integrates Gemini API models for high-fidelity audio transcription, key topics extraction, and action items generation.
* **Smart Follow-ups**: Drafts ready-to-send email summaries for meeting participants based on the transcript and key decisions.

### 2. 🔍 Cross-Meeting Semantic Search (RAG)
* **Cloud RAG**: Generates query embeddings with `text-embedding-004` and queries a Supabase PostgreSQL backend using the `pgvector` similarity search RPC (`match_meeting_chunks`).
* **Local Sandbox RAG**: Employs client-side data-minimization paragraph keyword filtering.
* **Delimited Context Ingestion**: Combines transcript excerpts with decisions, conflicts, and calendar events context, utilizing strict prompt delimiters to prevent injection attacks.

### 3. 🕸️ Interactive Knowledge Graph
* **Visualization**: Renders visual nodes and edges representing **People, Projects, Tasks, Decisions, and Meetings** using `reactflow`.
* **Dynamic Layout**: Computes node positions dynamically utilizing a custom coordinate hierarchy layout.

### 4. ⚖️ Automated Conflict & Collision Detection
* Identifies contradictions across different meetings (e.g. Responsibility Conflict, Launch Date Conflict, Requirement Conflict, Prior Commitments).
* Details severe discrepancies, tracking status (Open, Ignored, Resolved) and severity (Low, Medium, High).

### 5. 📜 Chronological Decision Ledger
* Tracks strategic company and project decisions over time.
* Supports historical versioning (superseded, active, obsolete) linked directly back to the origin meeting.

### 6. 📊 Analytics & Reporting
* Displays data-driven charts for meeting duration trends, action item statuses, and focus categories using `recharts`.
* Synthesizes KPI summaries on the main dashboard for quick workspace metrics.

### 7. 📅 Google Calendar Integration
* Syncs calendar event metadata and visualizes schedule entries in a user-friendly calendar layout.

---

## 🔒 Security Architecture (Zero-Trust)

Memora is engineered to safeguard corporate assets:
* **No Exposed Credentials**: Frontend bundle cannot hold server-side secrets. The Gemini client routes all requests through a secure proxy server middleware configured inside `vite.config.js`.
* **Row-Level Security (RLS)**: PostgreSQL tables feature multi-tenant tenant isolation. Access checks ensure users can only query resources where `meetings.user_id = auth.uid()`.
* **Temporary Media Access**: Audio files reside in a private bucket. Playback uses signed URLs that expire after 1 hour, preventing permanent link leaks.
* **Safe Rate Limits**: Implements sliding window local limits (max 5 searches/min) to prevent API quota exploitation.
* **Audit Logging**: Logs key system operations both locally and in the cloud database to trace administrative activities.

---

## 🛠️ Technology Stack

* **Frontend Framework**: React 19, Vite, Tailwind CSS 3
* **State Management**: React Context API
* **Routing**: React Router DOM v7
* **Data Visualization**: Recharts, ReactFlow
* **Database & Auth**: Supabase (PostgreSQL with `pgvector` extension)
* **AI Engine**: Gemini AI (`gemini-1.5-flash`, `text-embedding-004`)
* **Icons & Animation**: Lucide React, Framer Motion

---

## 💾 Database Schema

Memora's schema is structured around a multi-tenant relational system with pgvector compatibility. The database schema defines:
* **`users`**: Account profiles linked to Supabase Auth.
* **`meetings`**: Master records holding title, date, private audio storage paths, and AI summary payloads.
* **`action_items`**: Tasks tracked by status, priority, assignee, and deadlines.
* **`decisions`**: Versioned ledger points mapping previous decisions to current states.
* **`conflicts`**: Collisions flagged between historical meetings.
* **`embeddings`**: 1536-dimensional vectors for semantic search matches.

Setup scripts can be found in [`schema.sql`](file:///c:/Users/Dhruv%20Parashar/Desktop/meeting_assistant/schema.sql).

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Node.js (v18+) installed.

### 2. Installation
Install project dependencies:
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
# Gemini API Key (Required for Client-Side API Proxy)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE

# Supabase Configurations (Optional - unlocks Cloud Mode)
VITE_SUPABASE_URL=YOUR_SUPABASE_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### 4. Running the Development Server
Launch the local server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Running Build Validation
To verify production bundle readiness:
```bash
npm run build
```
