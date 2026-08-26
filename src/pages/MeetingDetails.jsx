import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import { useAuth } from "../context/AuthContext";
import { getGeminiClient } from "../lib/geminiClient";
import {
  ArrowLeft,
  Calendar,
  Sparkles,
  FileText,
  Video,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  Play,
  Check,
  User,
  Trash2,
  Zap,
  X
} from "lucide-react";

// Helper to parse simple markdown to JSX safely, preventing crashes and formatting properly
const parseMarkdownToJSX = (text) => {
  if (!text) {
    return <p className="text-xs text-gray-500 italic">No summary content available.</p>;
  }

  const lines = text.split("\n");
  const elements = [];
  let currentList = [];
  let listKey = 0;

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${listKey++}`} className="list-disc pl-5 my-2 space-y-1 text-xs text-gray-600 dark:text-gray-400">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  const parseInlineStyles = (lineText) => {
    if (!lineText) return "";
    
    // Match **bold** and *italic*
    const regex = /(\*\*.*?\*\*|\*.*?\*)/g;
    const tokens = lineText.split(regex);

    return tokens.map((token, i) => {
      if (token.startsWith("**") && token.endsWith("**")) {
        return <strong key={i} className="font-bold text-gray-900 dark:text-white">{token.slice(2, -2)}</strong>;
      }
      if (token.startsWith("*") && token.endsWith("*")) {
        return <em key={i} className="italic text-gray-800 dark:text-gray-200">{token.slice(1, -1)}</em>;
      }
      return token;
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Handle headers
    if (trimmed.startsWith("#")) {
      flushList();
      const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const headerText = match[2];
        const parsedContent = parseInlineStyles(headerText);

        if (level === 1) {
          elements.push(<h1 key={i} className="text-lg font-extrabold text-gray-950 dark:text-white mt-5 mb-2">{parsedContent}</h1>);
        } else if (level === 2) {
          elements.push(<h2 key={i} className="text-base font-bold text-gray-900 dark:text-gray-100 mt-4 mb-2">{parsedContent}</h2>);
        } else if (level === 3) {
          elements.push(<h3 key={i} className="text-sm font-bold text-gray-900 dark:text-indigo-400 mt-3 mb-1.5">{parsedContent}</h3>);
        } else {
          elements.push(<h4 key={i} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-2 mb-1">{parsedContent}</h4>);
        }
        continue;
      }
    }

    // Handle list items
    const listMatch = trimmed.match(/^([*\-+]|\d+\.)\s+(.*)$/);
    if (listMatch) {
      const itemContent = listMatch[2];
      currentList.push(
        <li key={`li-${i}`} className="leading-relaxed">
          {parseInlineStyles(itemContent)}
        </li>
      );
      continue;
    }

    // Handle blank lines
    if (trimmed === "") {
      flushList();
      continue;
    }

    // Handle normal text paragraphs
    flushList();
    elements.push(
      <p key={i} className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-2.5">
        {parseInlineStyles(trimmed)}
      </p>
    );
  }

  flushList();
  return elements;
};

const MeetingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    meetings, 
    actionItems, 
    decisions, 
    updateActionItemStatus, 
    deleteMeeting, 
    settings, 
    hasServerKey,
    followups,
    saveFollowup
  } = useMeetings();
  
  const [meeting, setMeeting] = useState(null);
  const [activeTab, setActiveTab] = useState("summary");
  
  // Catch Me Up state
  const [isCatchingUp, setIsCatchingUp] = useState(false);
  const [catchUpText, setCatchUpText] = useState("");
  const [showCatchUpModal, setShowCatchUpModal] = useState(false);

  // Follow-up Generator state
  const [isGeneratingFollowup, setIsGeneratingFollowup] = useState(false);
  const [followupSubject, setFollowupSubject] = useState("");
  const [followupContent, setFollowupContent] = useState("");
  const [isEditingFollowup, setIsEditingFollowup] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const existingFollowup = useMemo(() => {
    if (!meeting) return null;
    return followups.find(f => f.meeting_id === meeting.id);
  }, [followups, meeting]);

  useEffect(() => {
    if (existingFollowup) {
      setFollowupSubject(existingFollowup.subject);
      setFollowupContent(existingFollowup.content);
    } else {
      setFollowupSubject("");
      setFollowupContent("");
    }
  }, [existingFollowup]);

  useEffect(() => {
    const found = meetings.find((m) => m.id === id);
    if (found) {
      setMeeting(found);
    }
  }, [id, meetings]);

  if (!meeting) {
    return (
      <div className="text-center py-20">
        <h3 className="text-lg font-semibold text-white">Meeting not found</h3>
        <p className="text-xs text-gray-500 mt-2">The meeting file may have been deleted or is unavailable.</p>
        <Link to="/app/meetings" className="mt-4 inline-flex items-center gap-2 text-indigo-400 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back to meetings
        </Link>
      </div>
    );
  }

  // Filter items matching this meeting
  const meetingActions = actionItems.filter((item) => item.meeting_id === meeting.id);
  const meetingDecisions = decisions.filter((d) => d.meeting_id === meeting.id);

  // Status transitions
  const handleStatusChange = (itemId, newStatus) => {
    updateActionItemStatus(itemId, newStatus);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this meeting permanently?")) {
      deleteMeeting(meeting.id);
      navigate("/app/meetings");
    }
  };

  // Generate speaker styling helper
  const getSpeakerStyle = (speaker) => {
    const sp = speaker.toLowerCase();
    if (sp.includes("speaker 1")) return { bg: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20", label: "David Miller" };
    if (sp.includes("speaker 2")) return { bg: "bg-purple-500/10 text-purple-400 border-purple-500/20", label: "Alice Smith" };
    if (sp.includes("speaker 3")) return { bg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20", label: "John Doe" };
    if (sp.includes("speaker 4")) return { bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", label: "Bob Johnson" };
    if (sp.includes("speaker 5")) return { bg: "bg-amber-500/10 text-amber-400 border-amber-500/20", label: "Sarah Jenkins" };
    return { bg: "bg-gray-500/10 text-gray-400 border-gray-500/20", label: speaker };
  };

  // Run Catch Me Up feature
  const triggerCatchMeUp = async () => {
    setIsCatchingUp(true);
    setShowCatchUpModal(true);
    setCatchUpText("");

    if (settings.geminiApiKey || hasServerKey) {
      try {
        const clientGemini = getGeminiClient(settings.geminiApiKey);
        const model = clientGemini.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
          The user missed this meeting called "${meeting.title}" held on ${meeting.date}.
          The user's name is "${user?.user_metadata?.name || "David Miller"}".
          Here is the transcript:
          ${meeting.transcript}

          Please write a quick, engaging "Catch Me Up" briefing in markdown formatting.
          You MUST structure your response into these exact uppercase headings:
          
          ### ⚡ WHAT HAPPENED
          Summarize the key discussion points of the meeting.
          
          ### 🎯 WHAT WAS DECIDED
          Highlight all important decisions made during the session.
          
          ### 🔄 WHAT CHANGED
          Highlight any changes, updates, delays, or pivots compared to previous decisions.
          
          ### 📝 WHAT DO I NEED TO DO
          Highlight tasks specifically assigned to the user (${user?.user_metadata?.name || "David Miller"}). If none, say so.
          
          ### 🚀 WHAT'S NEXT
          Outline upcoming deadlines, deliverables, and next steps for the team.
          
          Keep it friendly, highly structured, and conversational.
        `;

        const result = await model.generateContent(prompt);
        const textResponse = result?.response?.text ? result.response.text() : "";
        if (textResponse) {
          setCatchUpText(textResponse);
        } else {
          throw new Error("Empty text returned from Gemini API");
        }
      } catch (e) {
        console.warn("Gemini catch up request failed, using simulation briefs", e);
        await generateMockCatchUp();
      }
    } else {
      await generateMockCatchUp();
    }
    setIsCatchingUp(false);
  };

  const generateMockCatchUp = () => {
    const userName = user?.user_metadata?.name || "David Miller";
    const userTasks = meetingActions
      .filter(a => a.assignee.toLowerCase().includes(userName.toLowerCase()))
      .map(a => `* **${a.task}** (Due: ${a.deadline || "N/A"})`)
      .join("\n");

    return new Promise((resolve) => {
      setTimeout(() => {
        const mockBrief = `### ⚡ Catch Me Up: ${meeting.title}

Here is what you missed in this session:

### ⚡ WHAT HAPPENED
The team synced to align on core milestones and check dependencies. There was strong focus on removing blocking tasks to keep on target.

### 🎯 WHAT WAS DECIDED
* **Milestone Dates Alignment**: Confirmed targets to fit into Q3 scheduling requirements.
* **Architecture / Process Focus**: Decided to prioritize database indices and configuration testing before deployment releases.

### 🔄 WHAT CHANGED
* **Database Stack**: Replaced custom database APIs with Supabase backend authentication and storage to save development time.
* **Timeline**: Collapsed secondary links into Collapsible Sidebar state to declutter sidebar.

### 📝 WHAT DO I NEED TO DO
${userTasks || "* No direct action items assigned to you in this meeting sync."}

### 🚀 WHAT'S NEXT
Review the assigned tasks and complete schema drafts so coding files can be organized. Bob Johnson will run configuration optimize checks on databases by Tuesday.`;
        setCatchUpText(mockBrief);
        resolve();
      }, 1500);
    });
  };

  const generateFollowupEmail = async () => {
    setIsGeneratingFollowup(true);
    
    if (settings.geminiApiKey || hasServerKey) {
      try {
        const clientGemini = getGeminiClient(settings.geminiApiKey);
        const jsonModel = clientGemini.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: { responseMimeType: "application/json" }
        });
        const prompt = `
          Based on this meeting details, generate a professional follow-up email to send to the participants.
          Meeting: "${meeting.title}" (Held on ${meeting.date})
          
          Transcript:
          ${meeting.transcript}
          
          Decisions Made:
          ${JSON.stringify(meetingDecisions.map(d => d.decision))}
          
          Action Items:
          ${JSON.stringify(meetingActions.map(a => `${a.task} - assigned to ${a.assignee} (due ${a.deadline})`))}
          
          Return a JSON object matching this schema EXACTLY:
          {
            "subject": "Follow-up subject line",
            "content": "Follow-up email body content"
          }
        `;
        
        const result = await jsonModel.generateContent(prompt);
        const responseText = result.response.text();
        const data = JSON.parse(responseText);
        
        setFollowupSubject(data.subject);
        setFollowupContent(data.content);
        await saveFollowup(meeting.id, data.subject, data.content);
      } catch (e) {
        console.warn("Follow-up generation failed, running simulation fallback", e);
        await runSimulationFollowup();
      }
    } else {
      await runSimulationFollowup();
    }
    setIsGeneratingFollowup(false);
  };

  const runSimulationFollowup = async () => {
    return new Promise((resolve) => {
      setTimeout(async () => {
        const subject = `Follow-up — ${meeting.title}`;
        const actionItemsList = meetingActions.map(a => `• ${a.assignee}: ${a.task} (Due: ${a.deadline || "N/A"})`).join("\n");
        const decisionsList = meetingDecisions.map(d => `• ${d.decision}`).join("\n");

        const content = `Hi team,

Thanks for today's discussion regarding "${meeting.title}".

Here is a quick summary of what was agreed:

Decisions Made:
${decisionsList || "• No major decisions logged."}

Action Items:
${actionItemsList || "• No pending action items."}

Please complete your assigned tasks before the noted deadlines. Let's sync up in our next checkpoint.

Best,
${user?.user_metadata?.name || "David Miller"}`;

        setFollowupSubject(subject);
        setFollowupContent(content);
        await saveFollowup(meeting.id, subject, content);
        resolve();
      }, 1200);
    });
  };

  const handleCopyFollowup = () => {
    const text = `Subject: ${followupSubject}\n\n${followupContent}`;
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleSendEmail = () => {
    const mailto = `mailto:?subject=${encodeURIComponent(followupSubject)}&body=${encodeURIComponent(followupContent)}`;
    window.open(mailto, "_blank");
  };

  const handleSaveFollowupLocal = async () => {
    await saveFollowup(meeting.id, followupSubject, followupContent);
    setIsEditingFollowup(false);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Navigation & Actions Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <Link to="/app/meetings" className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to meetings
        </Link>
        <button
          onClick={handleDelete}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/10 px-3 py-1.5 rounded-lg transition-all"
        >
          <Trash2 className="h-4 w-4" /> Delete Meeting
        </button>
      </div>

      {/* Main Metadata Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">{meeting.title}</h1>
          <div className="flex items-center gap-4 mt-2.5 text-xs text-gray-500 font-semibold">
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {new Date(meeting.date).toLocaleDateString(undefined, { dateStyle: "long" })}</span>
            <span className="flex items-center gap-1.5"><Video className="h-4 w-4" /> Audio Recording processed</span>
          </div>
        </div>

        <button
          onClick={triggerCatchMeUp}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white transition-all shadow-lg shadow-indigo-600/10 self-start md:self-auto"
        >
          <Sparkles className="h-4 w-4 fill-white/10" /> Catch Me Up
        </button>
      </div>

      {/* Tabs Row */}
      <div className="flex border-b border-white/5 gap-6 text-sm font-semibold select-none">
        {[
          { id: "summary", name: "AI Summary", icon: FileText },
          { id: "transcript", name: "Transcript", icon: Video },
          { id: "action-items", name: "Action Items", icon: ListTodo },
          { id: "followup", name: "Smart Follow-up", icon: Sparkles }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 relative transition-all ${
                isActive ? "text-indigo-400" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {tab.name}
              {isActive && (
                <motion.div
                  layoutId="active-tab-indicator"
                  className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-500"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tabs Content */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {activeTab === "summary" && (
            <motion.div
              key="summary-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Executive Summary Card */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Executive Summary</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{meeting.summary.executiveSummary}</p>
              </div>

              {/* Topics & Decisions Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Key Topics */}
                <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Discussed Topics</h3>
                  <div className="space-y-4">
                    {meeting.summary.keyTopics.map((topic, i) => (
                      <div key={i} className="space-y-1">
                        <h4 className="text-sm font-semibold text-white">{topic.topic}</h4>
                        <p className="text-xs text-gray-400 leading-relaxed">{topic.details}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Decisions Made */}
                <div className="rounded-2xl border border-white/5 bg-[#08080c]/30 p-6 space-y-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Decisions Extracted</h3>
                  <div className="space-y-3">
                    {meetingDecisions.length > 0 ? (
                      meetingDecisions.map((d, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
                          <span className="text-xs text-gray-300 font-medium leading-relaxed">{d.decision}</span>
                        </div>
                      ))
                    ) : (
                      (meeting.summary.decisionsMade || []).map((decision, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
                          <span className="text-xs text-gray-300 font-medium leading-relaxed">{decision}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Takeaways Card */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Important Takeaways</h3>
                <ul className="list-disc pl-5 space-y-2.5 text-sm text-gray-300">
                  {(meeting.summary.takeaways || []).map((takeaway, i) => (
                    <li key={i} className="leading-relaxed">{takeaway}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {activeTab === "transcript" && (
            <motion.div
              key="transcript-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-white/5 bg-[#050508]/40 p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Speaker-Separated Timeline</span>
                <span className="text-[10px] bg-white/5 text-gray-400 rounded-md px-2 py-1 font-semibold">AI Classified</span>
              </div>

              <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                {meeting.transcript.split("\n").map((line, i) => {
                  const colonIndex = line.indexOf(":");
                  if (colonIndex === -1) return null;
                  
                  const speaker = line.substring(0, colonIndex).trim();
                  const content = line.substring(colonIndex + 1).trim();
                  const style = getSpeakerStyle(speaker);

                  return (
                    <div key={i} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${style.bg}`}>
                          {style.label}
                        </span>
                        <span className="text-[9px] text-gray-600 font-medium">00:{i * 12 + 10}</span>
                      </div>
                      <p className="text-sm text-gray-300 pl-1 leading-relaxed">{content}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === "action-items" && (
            <motion.div
              key="action-items-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Action Items</span>
                <span className="text-xs text-gray-500 font-semibold">Total: {meetingActions.length}</span>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {meetingActions.length > 0 ? (
                  meetingActions.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                        item.status === "Completed"
                          ? "bg-emerald-500/[0.01] border-emerald-500/10 opacity-70"
                          : "bg-white/[0.01] border-white/5"
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-start gap-3">
                          <h4 className={`text-sm font-semibold text-white leading-relaxed ${item.status === "Completed" ? "line-through text-gray-500" : ""}`}>
                            {item.task}
                          </h4>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              item.priority === "High"
                                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                : item.priority === "Medium"
                                ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                                : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                            }`}
                          >
                            {item.priority}
                          </span>
                        </div>

                        {/* Assignee Card */}
                        <div className="flex items-center gap-2 text-xs">
                          <div className="h-6 w-6 rounded-full bg-indigo-500/10 flex items-center justify-center text-[10px] font-bold text-indigo-400">
                            {item.assignee[0]}
                          </div>
                          <span className="font-semibold text-gray-300">{item.assignee}</span>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="border-t border-white/5 pt-4 flex items-center justify-between gap-4">
                        <span className="text-[10px] text-gray-500 font-bold flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Due {item.deadline ? new Date(item.deadline).toLocaleDateString(undefined, { dateStyle: "short" }) : "N/A"}
                        </span>

                        <div className="flex gap-1.5">
                          {["Pending", "In Progress", "Completed"].map((status) => (
                            <button
                              key={status}
                              onClick={() => handleStatusChange(item.id, status)}
                              className={`text-[9px] font-bold px-2 py-1 rounded-md transition-all border ${
                                item.status === status
                                  ? status === "Completed"
                                    ? "bg-emerald-600/10 border-emerald-500/30 text-emerald-400"
                                    : status === "In Progress"
                                    ? "bg-purple-600/10 border-purple-500/30 text-purple-400"
                                    : "bg-gray-600/10 border-gray-500/30 text-gray-400"
                                  : "border-transparent text-gray-500 hover:text-gray-300"
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-10 rounded-2xl border border-dashed border-white/5 text-gray-500 text-sm">
                    No action items extracted for this meeting.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "followup" && (
            <motion.div
              key="followup-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {isGeneratingFollowup ? (
                <div className="flex flex-col items-center justify-center py-20 border border-white/5 rounded-2xl bg-white/[0.01] gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"></div>
                  <p className="text-xs text-gray-500 font-semibold animate-pulse">Drafting professional email...</p>
                </div>
              ) : followupContent ? (
                /* Follow-up View Card */
                <div className="rounded-2xl border border-white/5 bg-[#08080c]/30 p-6 space-y-6">
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <div>
                      <h4 className="text-white font-bold text-sm uppercase tracking-wider">AI Follow-up Email</h4>
                      <p className="text-xs text-gray-500 mt-0.5 font-semibold">Review and copy or edit this generated draft.</p>
                    </div>

                    <div className="flex gap-2">
                      {isEditingFollowup ? (
                        <button
                          onClick={handleSaveFollowupLocal}
                          className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white transition-all"
                        >
                          Save Draft
                        </button>
                      ) : (
                        <button
                          onClick={() => setIsEditingFollowup(true)}
                          className="rounded-lg bg-neutral-900 border border-white/5 hover:bg-neutral-800 px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-white transition-all"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        onClick={handleCopyFollowup}
                        className="rounded-lg bg-neutral-900 border border-white/5 hover:bg-neutral-800 px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-white transition-all"
                      >
                        {copySuccess ? "Copied!" : "Copy"}
                      </button>
                      <button
                        onClick={generateFollowupEmail}
                        className="rounded-lg bg-neutral-900 border border-white/5 hover:bg-neutral-800 px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-white transition-all"
                      >
                        Regenerate
                      </button>
                    </div>
                  </div>

                  {/* Subject and Body Area */}
                  <div className="space-y-4 text-xs font-semibold">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Subject Line</label>
                      {isEditingFollowup ? (
                        <input
                          type="text"
                          value={followupSubject}
                          onChange={(e) => setFollowupSubject(e.target.value)}
                          className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-indigo-500/50 transition-all font-sans font-semibold"
                        />
                      ) : (
                        <p className="bg-white/[0.01] border border-white/5 rounded-xl py-2.5 px-4 text-xs text-gray-300">
                          {followupSubject}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Email Body</label>
                      {isEditingFollowup ? (
                        <textarea
                          rows={12}
                          value={followupContent}
                          onChange={(e) => setFollowupContent(e.target.value)}
                          className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500/50 transition-all font-sans leading-relaxed font-semibold resize-none"
                        />
                      ) : (
                        <pre className="bg-white/[0.01] border border-white/5 rounded-xl py-3 px-4 text-xs text-gray-300 whitespace-pre-wrap leading-relaxed font-sans font-semibold">
                          {followupContent}
                        </pre>
                      )}
                    </div>
                  </div>

                  {/* Gmail mailto link */}
                  <div className="border-t border-white/5 pt-4 flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 font-bold">Email status: Ready to send</span>
                    <button
                      onClick={handleSendEmail}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 transition-all shadow-md shadow-indigo-600/10 flex items-center gap-1.5"
                    >
                      Send via Gmail
                    </button>
                  </div>
                </div>
              ) : (
                /* Generation Launcher Panel */
                <div className="text-center py-20 border border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center gap-4 bg-white/[0.01]">
                  <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Create Smart Follow-up Email</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm leading-relaxed mx-auto">
                      Automatically synthesize meeting decisions, task assignments, deadlines, and transcript metrics into a professional follow-up draft.
                    </p>
                  </div>
                  <button
                    onClick={generateFollowupEmail}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2.5 transition-all shadow-lg shadow-indigo-600/10"
                  >
                    Generate Follow-up
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Catch Me Up Modal */}
      <AnimatePresence>
        {showCatchUpModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-2xl border border-white/5 bg-[#08080c] p-6 shadow-2xl relative flex flex-col max-h-[80vh]"
            >
              <button
                onClick={() => setShowCatchUpModal(false)}
                className="absolute right-4 top-4 p-1 rounded-lg text-gray-500 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Meeting Catch Up</h3>
              </div>

              <div className="flex-1 overflow-y-auto text-sm text-gray-300 space-y-4 pr-1 leading-relaxed">
                {isCatchingUp ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <Zap className="h-8 w-8 text-indigo-500 animate-bounce" />
                    <p className="text-xs text-gray-500 font-medium animate-pulse">Consulting Gemini models...</p>
                  </div>
                ) : (
                  <div className="space-y-4 text-left">
                    {parseMarkdownToJSX(catchUpText)}
                  </div>
                )}
              </div>

              <div className="border-t border-white/5 pt-4 mt-4 text-right">
                <button
                  onClick={() => setShowCatchUpModal(false)}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white px-4 py-2"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MeetingDetails;
