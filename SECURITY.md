# Memora AI Security & Privacy Policy (SECURITY.md)

This document provides a detailed overview of the security architecture, threat model, data lifecycle, and mitigations implemented in Memora AI to protect sensitive meeting intelligence and corporate memory assets.

---

## 1. Threat Model

Memora AI is designed under a **Zero-Trust Client** security posture to safeguard sensitive workspace data against three primary threat vectors:

### A. Malicious Co-Tenants (Cross-Tenant Exposure)
* **Threat**: Malicious users within the same SaaS instance attempt to access, modify, or delete meetings, transcripts, action items, or graph nodes belonging to another tenant/user by guessing UUIDs (IDOR) or querying exposed RPC methods.
* **Defense**: 
  * Strict Row Level Security (RLS) is enabled on all tables. Dependent tables use subqueries to join the `meetings` table, verifying that `meetings.user_id = auth.uid()`.
  * The pgvector search RPC `match_meeting_chunks` joins `meetings` and filters strictly by `meetings.user_id = auth.uid()` to prevent semantic leaks.

### B. External Eavesdroppers (Data in Transit & Rest)
* **Threat**: Attackers sniffing traffic or gaining unauthorized read access to storage buckets to steal raw audio files.
* **Defense**:
  * The Supabase Storage bucket (`meeting-audio`) is configured as **PRIVATE**. Public access is completely blocked.
  * Audio playback links are not permanent. The application generates **short-lived signed URLs (valid for 1 hour)** dynamically in memory only when a authorized user session requests meeting details.

### C. Compromised Frontend Clients (Secret Leakage)
* **Threat**: A client browser bundle is inspected, or environment logs are parsed to extract third-party secrets (e.g., `GEMINI_API_KEY`).
* **Defense**:
  * Frontend code is prohibited from accessing or holding server-side secrets. The Gemini client always defaults to a secure dev proxy layer (`/api/gemini/*`) which appends secrets server-side, protecting api keys.
  * Developer configuration files (`.env*`) are excluded from tracking inside `.gitignore`.

---

## 2. Data Lifecycle

Memora AI enforces strict data minimizations and privacy safeguards at every stage of the data lifecycle:

```mermaid
graph TD
    A[Audio Upload] -->|Service Layer Validation| B(Private Storage Bucket)
    B -->|Short-Lived Signed URL| C[Browser Player]
    A -->|Vite Secure Proxy| D(Gemini AI Processing)
    D -->|RAG Embedding & Summary| E[(Supabase DB with RLS)]
    E -->|Account Deletion Request| F[Purge Cascade]
    F -->|Trigger Cascade| G[(Delete Profiles, Meetings, RAG, Graph Nodes)]
```

1. **Ingestion & Validation**:
   * During audio upload, files are validated at the service layer to confirm extensions (`.mp3`, `.wav`, `.m4a`), MIME types, and file sizes (capped at 150MB).
   * Safe random filename formatting prevents directory traversal injections.
   * Users receive a clear **Participant Consent Notice** to ensure compliance with privacy laws.
2. **Storage & Access**:
   * Recordings reside in private buckets. Transcripts, summaries, action items, timeline decisions, and knowledge graph relations reside in PostgreSQL tables secured via tenant RLS.
   * Embeddings are stored in a 1536-dimensional HNSW vector index.
3. **Retrieval (RAG Data Minimization)**:
   * Instead of sending full meeting history transcripts, a client-side keyword-based paragraph filter extracts the most relevant excerpts to include as context. This minimizes exposure and saves token usage.
   * Prompts use clear system block delimiters to prevent prompt injection attacks.
4. **Purging & Deletion**:
   * Triggering **Delete Meeting** deletes the meeting row, cascading deletes to all action items, decisions, embeddings, conflicts, and follow-ups.
   * Triggering **Delete Account** deletes the user profile row in `public.users`, cascading deletions to all tenant resources and integration records.
   * Disconnecting Google Calendar automatically purges any unsynced calendar events.

---

## 3. Vulnerabilities Resolved

During the security audit, the following vulnerabilities were identified and resolved:

| Vulnerability / Weakness | Impact | Mitigation Done |
| :--- | :--- | :--- |
| **Insecure Database RLS Policies** | High | Replaced open `using (true)` policies with strict tenant ownership checks matching `auth.uid() = user_id`. |
| **Cross-Tenant Vector Retrieval** | High | Patched pgvector similarity search RPC to enforce user ownership check. |
| **Unrestricted File Uploads** | Medium | Implemented file extension, size, and MIME validation in the processing service. |
| **Exposed Secret API Key** | Medium | Migrated frontend Gemini calls to route exclusively through secure server-side proxy middleware. |
| **Permanent Public Audio Links** | Medium | Converted audio URLs to use private storage paths mapped to dynamic 1-hour signed URLs. |
| **Mocked Account Deletion** | Low | Implemented real cascade deletes on user row deletion. |
| **Consolidated Prompt Injections** | Low | Structured System Instructions separately from retrieved contexts and user queries. |
| **Vulnerable Dependencies** | Low | Audited package configuration using `npm audit` to verify integrity. |
| **Untracked Environment Configs** | Low | Updated git ignores to exclude local env and config credential files. |
| **Exorbitant AI Token Consumptions** | Low | Implemented localStorage sliding window rate limits (e.g. max 5 searches/min). |

---

## 4. Security Incident Reporting

To report security issues, vulnerabilities, or data privacy concerns, please contact the workspace administrator or security operations team. Do not file public GitHub issues for security reports.
