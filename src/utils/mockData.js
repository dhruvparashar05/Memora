export const MOCK_USERS = [
  { id: "u-1", name: "David Miller", email: "david.miller@memora.ai" },
  { id: "u-2", name: "Alice Smith", email: "alice.smith@memora.ai" },
  { id: "u-3", name: "John Doe", email: "john.doe@memora.ai" },
  { id: "u-4", name: "Bob Johnson", email: "bob.johnson@memora.ai" },
  { id: "u-5", name: "Sarah Jenkins", email: "sarah.jenkins@memora.ai" }
];

export const MOCK_MEETINGS = [
  {
    id: "m-1",
    title: "Project Alpha Kickoff & Architecture Alignment",
    date: "2026-06-15",
    audio_url: null,
    transcript: `Speaker 1: Welcome everyone to the kickoff for Project Alpha. We need to align on the technical stack and outline key deliverables for the next two weeks.
Speaker 2: Regarding the database, I recommend we go with PostgreSQL, specifically using Supabase since it handles authentication and gives us an instant REST API.
Speaker 3: I agree. It will save us weeks of backend setup. What about hosting the frontend?
Speaker 2: Let's deploy the React app to Vercel. It's fast, has great preview deployments, and integrates perfectly with our GitHub workflow.
Speaker 4: That sounds good. For the CI/CD pipeline, I'll configure GitHub Actions to run unit tests and automatically deploy to our staging environment on every pull request.
Speaker 1: Great. Let's make sure John sets up the repository by tomorrow, Alice drafts the database schema by Friday, and Bob creates the initial GitHub workflow.
Speaker 3: We should also target a public beta release by the end of next month. Let's keep that in mind.`,
    summary: {
      executiveSummary: "The team aligned on the tech stack for Project Alpha, selecting React for the frontend, Supabase (PostgreSQL) for the database/auth, and Vercel for hosting. Key backend and DevOps responsibilities were assigned to establish the repository and CI/CD foundations by the end of the week.",
      keyTopics: [
        { topic: "Database Selection", details: "Decision to use Supabase to accelerate development and leverage built-in authentication." },
        { topic: "Frontend Hosting", details: "Vercel selected for staging and production hosting due to its Git integration." },
        { topic: "DevOps & CI/CD", details: "Setting up GitHub Actions for automated linting, testing, and staging deployments." }
      ],
      decisionsMade: [
        "Use Supabase as the backend/database solution.",
        "Host the React frontend on Vercel.",
        "Deploy automatically to a staging environment on pull request merge."
      ],
      takeaways: [
        "Supabase was selected to bypass initial database infrastructure overhead.",
        "A staging pipeline will be configured immediately to support rapid UX feedback loops.",
        "Public beta target is set for the end of July."
      ]
    },
    created_at: "2026-06-15T10:00:00Z"
  },
  {
    id: "m-2",
    title: "Marketing Strategy & Q3 Campaign Planning",
    date: "2026-06-16",
    audio_url: null,
    transcript: `Speaker 5: Thanks for joining, team. Today we're mapping out our marketing initiatives for Q3. We need to drive more signups for our enterprise beta.
Speaker 1: What channels have performed best recently?
Speaker 5: LinkedIn ads have given us the highest quality leads, though the cost per acquisition is slightly high. Google Search campaigns are a close second.
Speaker 3: I suggest we allocate 60% of our ad budget to LinkedIn, 30% to Google Search, and use the remaining 10% for retargeting.
Speaker 5: That sounds reasonable. I'll write the copy for the LinkedIn ads and design some creative templates.
Speaker 1: David, could you approve the final budget sheet by Thursday so we can launch on Monday?
Speaker 1: Also, we should hold off on the TikTok ads campaign. We don't have the video content for it right now, and our target audience is mostly B2B.
Speaker 5: Agreed. Let's focus on B2B professional networks first.`,
    summary: {
      executiveSummary: "Q3 planning focused on B2B customer acquisition. The team decided to focus ad spend on LinkedIn (60%) and Google Search (30%), with TikTok campaigns postponed due to B2B targeting alignment and resource limitations. Ad creatives and budget approvals are scheduled for completion prior to Monday's launch.",
      keyTopics: [
        { topic: "Ad Budget Allocation", details: "60% LinkedIn, 30% Google Search, 10% Retargeting." },
        { topic: "Campaign Timing & Launch", details: "Launch targeted for next Monday, dependent on Thursday budget approval." },
        { topic: "TikTok Postponement", details: "Decision to shelve TikTok ads due to demographic fit and creative constraints." }
      ],
      decisionsMade: [
        "Focus Q3 ad budget on LinkedIn (60%) and Google Search (30%).",
        "Postpone the TikTok campaign indefinitely.",
        "Launch B2B campaigns next Monday."
      ],
      takeaways: [
        "LinkedIn remains the highest quality lead generator for enterprise software.",
        "Acquisition efficiency will be prioritized over volume.",
        "B2B professional channels will be the exclusive focus of the initial Q3 push."
      ]
    },
    created_at: "2026-06-16T14:30:00Z"
  },
  {
    id: "m-3",
    title: "Product Feedback & UX Review Session",
    date: "2026-06-17",
    audio_url: null,
    transcript: `Speaker 2: I want to share the mockups for the new user onboarding flow. We've seen a high drop-off rate at the third step.
Speaker 1: The current setup requires too many fields upfront. We should simplify it.
Speaker 2: Yes, I redesigned it to require only an email and password initially, then collect profile info after the account is created.
Speaker 3: That's much better. Do we enforce email verification right away?
Speaker 1: Let's do lazy email verification. They can access the dashboard immediately, but some features will be locked until they verify.
Speaker 2: Got it. I'll finalize these high-fidelity mockups, and John can review them for feasibility.
Speaker 3: I can look at them on Friday. The simplified flow should boost signup conversions significantly.`,
    summary: {
      executiveSummary: "The product team reviewed onboarding drop-off metrics and agreed to shorten the onboarding signup form. A simplified 2-field startup screen will be implemented with lazy email verification, allowing immediate dashboard access to improve registration completion rates.",
      keyTopics: [
        { topic: "Onboarding Drop-off", details: "Analysis of where users exit the signup funnel. Step 3 was identified as the bottleneck." },
        { topic: "Simplified Signup Flow", details: "Reduce fields to Email and Password, deferring profiles to post-onboarding." },
        { topic: "Verification Strategy", details: "Implementation of lazy verification to reduce onboarding friction." }
      ],
      decisionsMade: [
        "Shorten onboarding form to just email and password.",
        "Implement lazy verification to allow immediate entry to the dashboard.",
        "Review mockups on Friday for technical feasibility."
      ],
      takeaways: [
        "Reducing initial friction is expected to increase completion rates by 25%.",
        "Profile creation will be gamified inside the core application.",
        "Lazy verification balances security and conversion optimization."
      ]
    },
    created_at: "2026-06-17T11:15:00Z"
  }
];

export const MOCK_ACTION_ITEMS = [
  {
    id: "a-1",
    meeting_id: "m-1",
    task: "Set up the Project Alpha repository and Git permissions",
    assignee: "John Doe",
    deadline: "2026-06-19",
    priority: "High",
    status: "Completed"
  },
  {
    id: "a-2",
    meeting_id: "m-1",
    task: "Draft the database schema design and Supabase tables",
    assignee: "Alice Smith",
    deadline: "2026-06-22",
    priority: "High",
    status: "In Progress"
  },
  {
    id: "a-3",
    meeting_id: "m-1",
    task: "Set up GitHub Actions staging deployment pipeline",
    assignee: "Bob Johnson",
    deadline: "2026-06-23",
    priority: "Medium",
    status: "Pending"
  },
  {
    id: "a-4",
    meeting_id: "m-2",
    task: "Write copy and design assets for LinkedIn ad campaign",
    assignee: "Sarah Jenkins",
    deadline: "2026-06-20",
    priority: "High",
    status: "In Progress"
  },
  {
    id: "a-5",
    meeting_id: "m-2",
    task: "Approve the Q3 marketing budget allocation sheet",
    assignee: "David Miller",
    deadline: "2026-06-18",
    priority: "High",
    status: "Completed"
  },
  {
    id: "a-6",
    meeting_id: "m-3",
    task: "Finalize high-fidelity mockups for simplified onboarding flow",
    assignee: "Alice Smith",
    deadline: "2026-06-20",
    priority: "Medium",
    status: "Pending"
  }
];

export const MOCK_DECISIONS = [
  { 
    id: "d-1", 
    meeting_id: "m-1", 
    project_id: "node-prj1", 
    decision: "Use Supabase (PostgreSQL) for backend authentication and database storage.",
    decision_date: "2026-06-15",
    previous_decision_id: null,
    status: "Active"
  },
  { 
    id: "d-2", 
    meeting_id: "m-1", 
    project_id: "node-prj1", 
    decision: "Host frontend on Vercel with automatic pull request preview environments.",
    decision_date: "2026-06-15",
    previous_decision_id: null,
    status: "Active"
  },
  { 
    id: "d-3", 
    meeting_id: "m-2", 
    project_id: "node-prj2", 
    decision: "Focus Q3 ad budget primarily on B2B professional channels (LinkedIn 60% and Google 30%).",
    decision_date: "2026-06-16",
    previous_decision_id: null,
    status: "Active"
  },
  { 
    id: "d-4", 
    meeting_id: "m-2", 
    project_id: "node-prj2", 
    decision: "Postpone TikTok B2C campaign due to creative resource constraints and B2B audience fit.",
    decision_date: "2026-06-16",
    previous_decision_id: null,
    status: "Active"
  },
  { 
    id: "d-5", 
    meeting_id: "m-3", 
    project_id: "node-prj3", 
    decision: "Simplify onboarding registration steps to only require Email and Password initially.",
    decision_date: "2026-06-17",
    previous_decision_id: null,
    status: "Active"
  },
  { 
    id: "d-6", 
    meeting_id: "m-3", 
    project_id: "node-prj3", 
    decision: "Implement lazy email verification to let users explore the dashboard instantly.",
    decision_date: "2026-06-17",
    previous_decision_id: null,
    status: "Active"
  },
  {
    id: "d-7",
    meeting_id: "m-1",
    project_id: "node-prj1",
    decision: "Initial Project Alpha launch date planned for July 15.",
    decision_date: "2026-06-10",
    previous_decision_id: null,
    status: "Superseded"
  },
  {
    id: "d-8",
    meeting_id: "m-1",
    project_id: "node-prj1",
    decision: "Backend services moved to AWS infrastructure to support scalability.",
    decision_date: "2026-06-18",
    previous_decision_id: null,
    status: "Active"
  },
  {
    id: "d-9",
    meeting_id: "m-1",
    project_id: "node-prj1",
    decision: "Launch postponed to July 30 due to QA database indexing delays.",
    decision_date: "2026-06-25",
    previous_decision_id: "d-7",
    status: "Superseded"
  },
  {
    id: "d-10",
    meeting_id: "m-1",
    project_id: "node-prj1",
    decision: "Payment provider changed from Stripe to Adyen to support EU currencies.",
    decision_date: "2026-07-02",
    previous_decision_id: null,
    status: "Active"
  },
  {
    id: "d-11",
    meeting_id: "m-1",
    project_id: "node-prj1",
    decision: "Final launch date confirmed: August 1.",
    decision_date: "2026-07-08",
    previous_decision_id: "d-9",
    status: "Active"
  }
];

export const MOCK_GRAPH_NODES = [
  // Meetings
  { id: "node-m1", type: "Meeting", label: "Project Alpha Kickoff", details: { date: "2026-06-15" } },
  { id: "node-m2", type: "Meeting", label: "Q3 Marketing Planning", details: { date: "2026-06-16" } },
  { id: "node-m3", type: "Meeting", label: "UX Onboarding Review", details: { date: "2026-06-17" } },
  
  // People
  { id: "node-p1", type: "Person", label: "David Miller", details: { role: "Product Manager" } },
  { id: "node-p2", type: "Person", label: "Alice Smith", details: { role: "UX Designer" } },
  { id: "node-p3", type: "Person", label: "John Doe", details: { role: "Lead Engineer" } },
  { id: "node-p4", type: "Person", label: "Bob Johnson", details: { role: "DevOps Engineer" } },
  { id: "node-p5", type: "Person", label: "Sarah Jenkins", details: { role: "Marketing Director" } },

  // Projects
  { id: "node-prj1", type: "Project", label: "Project Alpha", details: { status: "Active" } },
  { id: "node-prj2", type: "Project", label: "Q3 Campaign", details: { status: "Active" } },
  { id: "node-prj3", type: "Project", label: "Onboarding Redesign", details: { status: "Planning" } },

  // Tasks
  { id: "node-t1", type: "Task", label: "Set up Repo", details: { status: "Completed", assignee: "John Doe" } },
  { id: "node-t2", type: "Task", label: "Design Schema", details: { status: "In Progress", assignee: "Alice Smith" } },
  { id: "node-t3", type: "Task", label: "LinkedIn Copy", details: { status: "In Progress", assignee: "Sarah Jenkins" } },
  
  // Decisions
  { id: "node-d1", type: "Decision", label: "Use Supabase", details: { meeting: "Project Alpha Kickoff" } },
  { id: "node-d2", type: "Decision", label: "Focus LinkedIn Ads", details: { meeting: "Q3 Marketing Planning" } },
  { id: "node-d3", type: "Decision", label: "Lazy Verification", details: { meeting: "UX Onboarding Review" } }
];

export const MOCK_GRAPH_EDGES = [
  // Meeting attendance
  { id: "edge-1", source: "node-p1", target: "node-m1", label: "attended" },
  { id: "edge-2", source: "node-p2", target: "node-m1", label: "attended" },
  { id: "edge-3", source: "node-p3", target: "node-m1", label: "attended" },
  { id: "edge-4", source: "node-p4", target: "node-m1", label: "attended" },
  { id: "edge-5", source: "node-p1", target: "node-m2", label: "attended" },
  { id: "edge-6", source: "node-p5", target: "node-m2", label: "attended" },
  { id: "edge-7", source: "node-p1", target: "node-m3", label: "attended" },
  { id: "edge-8", source: "node-p2", target: "node-m3", label: "attended" },
  { id: "edge-9", source: "node-p3", target: "node-m3", label: "attended" },

  // Project discussions
  { id: "edge-10", source: "node-prj1", target: "node-m1", label: "discussed in" },
  { id: "edge-11", source: "node-prj2", target: "node-m2", label: "discussed in" },
  { id: "edge-12", source: "node-prj3", target: "node-m3", label: "discussed in" },

  // Task assignments
  { id: "edge-13", source: "node-p3", target: "node-t1", label: "assigned to" },
  { id: "edge-14", source: "node-p2", target: "node-t2", label: "assigned to" },
  { id: "edge-15", source: "node-p5", target: "node-t3", label: "assigned to" },

  // Tasks belonging to projects
  { id: "edge-16", source: "node-t1", target: "node-prj1", label: "belongs to" },
  { id: "edge-17", source: "node-t2", target: "node-prj1", label: "belongs to" },
  { id: "edge-18", source: "node-t3", target: "node-prj2", label: "belongs to" },

  // Decisions made in meetings
  { id: "edge-19", source: "node-d1", target: "node-m1", label: "made in" },
  { id: "edge-20", source: "node-d2", target: "node-m2", label: "made in" },
  { id: "edge-21", source: "node-d3", target: "node-m3", label: "made in" }
];

export const MOCK_CONFLICTS = [
  {
    id: "c-1",
    type: "Responsibility Conflict",
    title: "Frontend UI Ownership",
    description: "Contradiction in frontend engineering roles. Sarah Jenkins was designated lead UX/UI engineer in the UX review, but John Doe was assigned frontend repository and layout setup in the kickoff.",
    previous_value: "Sarah Jenkins is responsible for final frontend mockups and styles.",
    current_value: "John Doe is assigned frontend repository and layout setup.",
    previous_meeting_id: "m-3",
    current_meeting_id: "m-1",
    severity: "Medium",
    status: "Still Open",
    created_at: "2026-06-18T10:00:00Z"
  },
  {
    id: "c-2",
    type: "Deadline Conflict",
    title: "Project Alpha Launch Date Shift",
    description: "Contradictory launch dates discussed across planning syncs. Early architectures scoped July 15, which was later postponed to July 30 and August 1.",
    previous_value: "Beta target is end of next month (July 15).",
    current_value: "Final launch confirmed for August 1.",
    previous_meeting_id: "m-1",
    current_meeting_id: "m-1",
    severity: "High",
    status: "Resolved",
    created_at: "2026-06-25T11:00:00Z"
  },
  {
    id: "c-3",
    type: "Project Decision Conflict",
    title: "Ad Budget Allocation Mix",
    description: "Discrepancy in marketing investment priorities between Q3 campaign sync and budget spreadsheet approvals.",
    previous_value: "Focus exclusively on B2B professional channels (LinkedIn 60% / Google 30%).",
    current_value: "Allocate 15% budget to test viral TikTok campaigns.",
    previous_meeting_id: "m-2",
    current_meeting_id: "m-2",
    severity: "Low",
    status: "Ignored",
    created_at: "2026-06-16T15:00:00Z"
  }
];

export const MOCK_CALENDAR_EVENTS = [
  {
    id: "cal-1",
    google_event_id: "g-event-01",
    meeting_id: "m-1",
    title: "Project Alpha Kickoff & Architecture Alignment",
    start_time: "2026-06-15T10:00:00+05:30",
    end_time: "2026-06-15T11:00:00+05:30",
    attendees: [
      { name: "David Miller", email: "david.miller@memora.ai" },
      { name: "Alice Smith", email: "alice.smith@memora.ai" },
      { name: "John Doe", email: "john.doe@memora.ai" },
      { name: "Bob Johnson", email: "bob.johnson@memora.ai" }
    ],
    status: "Processed"
  },
  {
    id: "cal-2",
    google_event_id: "g-event-02",
    meeting_id: "m-2",
    title: "Marketing Strategy & Q3 Campaign Planning",
    start_time: "2026-06-16T14:30:00+05:30",
    end_time: "2026-06-16T15:30:00+05:30",
    attendees: [
      { name: "David Miller", email: "david.miller@memora.ai" },
      { name: "Sarah Jenkins", email: "sarah.jenkins@memora.ai" }
    ],
    status: "Processed"
  },
  {
    id: "cal-3",
    google_event_id: "g-event-03",
    meeting_id: "m-3",
    title: "Product Feedback & UX Review Session",
    start_time: "2026-06-17T11:15:00+05:30",
    end_time: "2026-06-17T12:15:00+05:30",
    attendees: [
      { name: "David Miller", email: "david.miller@memora.ai" },
      { name: "Alice Smith", email: "alice.smith@memora.ai" },
      { name: "John Doe", email: "john.doe@memora.ai" }
    ],
    status: "Processed"
  },
  {
    id: "cal-4",
    google_event_id: "g-event-04",
    meeting_id: null,
    title: "Upcoming Project Alpha QA Checkpoint",
    start_time: "2026-08-22T10:00:00+05:30",
    end_time: "2026-08-22T11:00:00+05:30",
    attendees: [
      { name: "John Doe", email: "john.doe@memora.ai" },
      { name: "Bob Johnson", email: "bob.johnson@memora.ai" }
    ],
    status: "Pending"
  },
  {
    id: "cal-5",
    google_event_id: "g-event-05",
    meeting_id: null,
    title: "Weekly Design Critique & Layout Sync",
    start_time: "2026-08-22T14:00:00+05:30",
    end_time: "2026-08-22T15:00:00+05:30",
    attendees: [
      { name: "Alice Smith", email: "alice.smith@memora.ai" },
      { name: "David Miller", email: "david.miller@memora.ai" }
    ],
    status: "Pending"
  },
  {
    id: "cal-6",
    google_event_id: "g-event-06",
    meeting_id: null,
    title: "Today's Q3 Marketing Review",
    start_time: "2026-08-21T15:00:00+05:30",
    end_time: "2026-08-21T16:00:00+05:30",
    attendees: [
      { name: "Sarah Jenkins", email: "sarah.jenkins@memora.ai" },
      { name: "David Miller", email: "david.miller@memora.ai" }
    ],
    status: "Pending"
  }
];

export const MOCK_FOLLOWUPS = [
  {
    id: "f-1",
    meeting_id: "m-1",
    subject: "Follow-up — Project Alpha Kickoff & Architecture Alignment",
    content: "Hi team,\n\nThanks for a productive kickoff today! Here is a recap of what was agreed:\n\nWe decided to use Supabase (PostgreSQL) for database and authentication, and host our React frontend on Vercel.\n\nAction Items:\n- John: Set up repo (Due June 19)\n- Alice: Draft schema (Due June 22)\n- Bob: DevOps workflow config (Due June 23)\n\nLet's sync up on Friday!\n\nBest,\nDavid",
    created_at: "2026-06-15T11:30:00Z"
  }
];
