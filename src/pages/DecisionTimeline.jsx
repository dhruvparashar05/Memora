import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronRight,
  User,
  Video,
  Layers,
  X,
  FileText,
  AlertCircle,
  CheckCircle2,
  HelpCircle
} from "lucide-react";

const DecisionTimeline = () => {
  const { decisions, meetings, nodes } = useMeetings();
  const [selectedDecisionId, setSelectedDecisionId] = useState(null);
  const [selectedProject, setSelectedProject] = useState("all");

  // Get project names from nodes
  const projects = useMemo(() => {
    const list = nodes.filter(n => n.type === "Project").map(n => ({
      id: n.id,
      label: n.label
    }));
    return [{ id: "all", label: "All Projects" }, ...list];
  }, [nodes]);

  // Safe Date formatter helper - guarantees "INVALID DATE" is impossible
  const formatDecisionDate = (item) => {
    const meeting = meetings.find(m => m.id === item.meeting_id);
    const rawDate = item.decision_date || (meeting && meeting.date) || item.created_at;
    if (!rawDate) return "Recent";

    const d = new Date(rawDate);
    if (isNaN(d.getTime())) {
      return (meeting && meeting.date) ? meeting.date : "Recent";
    }

    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  // Group decisions by project and sort chronologically
  const groupedTimeline = useMemo(() => {
    const getProjectName = (projId) => {
      if (!projId) return "General Decisions";
      const match = nodes.find(n => n.id === projId || n.label.toLowerCase() === projId.toLowerCase());
      return match ? match.label : "General Decisions";
    };

    const filtered = decisions.filter(d => {
      if (selectedProject === "all") return true;
      return d.project_id === selectedProject;
    });

    const groups = {};
    filtered.forEach(d => {
      const projName = getProjectName(d.project_id);
      if (!groups[projName]) {
        groups[projName] = [];
      }
      groups[projName].push({
        ...d,
        projName
      });
    });

    // Sort decisions in each group chronologically
    Object.keys(groups).forEach(projName => {
      groups[projName].sort((a, b) => {
        const dateA = new Date(a.decision_date || a.created_at || 0);
        const dateB = new Date(b.decision_date || b.created_at || 0);
        return dateA - dateB;
      });
    });

    return groups;
  }, [decisions, selectedProject, nodes]);

  // Retrieve details of the selected decision
  const selectedDecisionDetails = useMemo(() => {
    if (!selectedDecisionId) return null;
    const dec = decisions.find(d => d.id === selectedDecisionId);
    if (!dec) return null;

    const meeting = meetings.find(m => m.id === dec.meeting_id);
    const prevDecision = dec.previous_decision_id ? decisions.find(d => d.id === dec.previous_decision_id) : null;
    const projectNode = nodes.find(n => n.id === dec.project_id);

    // People involved
    let peopleInvolved = [];
    if (dec.people && Array.isArray(dec.people) && dec.people.length > 0) {
      peopleInvolved = dec.people;
    } else if (meeting && meeting.participants && Array.isArray(meeting.participants)) {
      peopleInvolved = meeting.participants.map(p => p.name || p);
    }

    // Source quote / evidence
    let evidenceQuote = dec.evidence || "";
    if (!evidenceQuote && meeting && meeting.transcript) {
      const lines = meeting.transcript.split("\n");
      const keywords = dec.decision.toLowerCase().split(" ").filter(w => w.length > 4);
      const bestMatch = lines.find(line => keywords.some(kw => line.toLowerCase().includes(kw)));
      evidenceQuote = bestMatch ? bestMatch.trim() : "Documented in meeting record.";
    }

    return {
      ...dec,
      meeting,
      prevDecision,
      projectLabel: projectNode ? projectNode.label : (dec.project_id || "General"),
      peopleInvolved,
      evidenceQuote
    };
  }, [selectedDecisionId, decisions, meetings, nodes]);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Decision Timeline</h1>
        <p className="text-sm text-gray-500 mt-1">
          Chronological tracing of key project alignments and architectural updates.
        </p>
      </div>

      {/* Project Filter Tags */}
      {projects.length > 1 && (
        <div className="flex flex-wrap gap-2 pb-2">
          {projects.map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedProject(p.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                selectedProject === p.id
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15"
                  : "bg-white/[0.01] border-white/5 text-gray-400 hover:border-white/10 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Timeline Layout */}
      <div className="grid lg:grid-cols-3 gap-8 relative">
        <div className="lg:col-span-2 space-y-12">
          {Object.keys(groupedTimeline).length > 0 ? (
            Object.entries(groupedTimeline).map(([projName, items]) => (
              <div key={projName} className="space-y-6">
                {/* Project Section Divider */}
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                    <Layers className="h-4 w-4" />
                  </div>
                  <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{projName}</h2>
                  <div className="h-px bg-white/5 flex-1"></div>
                </div>

                {/* Timeline Items */}
                <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-white/5">
                  {items.map((item, index) => {
                    const isSuperseded = item.status === "Superseded" || item.status === "Obsolete";
                    const isSelected = selectedDecisionId === item.id;
                    const dateFormatted = formatDecisionDate(item);

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedDecisionId(item.id)}
                        className={`group relative p-5 rounded-2xl border cursor-pointer transition-all ${
                          isSelected
                            ? "bg-indigo-600/10 border-indigo-500/30 text-white shadow-md shadow-indigo-600/5"
                            : isSuperseded
                            ? "bg-white/[0.01] border-white/5 opacity-55 hover:opacity-80"
                            : "bg-white/[0.01] border-white/5 hover:border-white/10 hover:bg-white/[0.02]"
                        }`}
                      >
                        {/* Timeline Node Point */}
                        <div
                          className={`absolute -left-[20px] top-7 h-2.5 w-2.5 rounded-full border transition-all ${
                            isSelected
                              ? "bg-indigo-500 border-indigo-400 ring-4 ring-indigo-500/20 scale-125"
                              : isSuperseded
                              ? "bg-neutral-800 border-neutral-700"
                              : "bg-emerald-500 border-emerald-400 group-hover:scale-110"
                          }`}
                        ></div>

                        {/* Date & Evolution Badges */}
                        <div className="flex items-center gap-2 text-[10px] text-gray-500 font-semibold uppercase tracking-wider mb-2">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{dateFormatted}</span>
                          {isSuperseded && (
                            <span className="ml-2 px-2 py-0.5 rounded bg-neutral-900 border border-white/5 text-[9px] text-gray-400 font-bold uppercase">
                              Superseded
                            </span>
                          )}
                          {item.evolution_type && (
                            <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[9px] text-indigo-400 font-bold uppercase">
                              {item.evolution_type}
                            </span>
                          )}
                        </div>

                        {/* Decision Title */}
                        <p className={`text-sm font-medium leading-relaxed ${isSuperseded ? "line-through text-gray-500" : "text-white"}`}>
                          {item.decision}
                        </p>

                        {/* Trace Indicator */}
                        {item.previous_decision_id && (
                          <div className="mt-3 flex items-center gap-1.5 text-[10px] text-indigo-400 font-semibold">
                            <Clock className="h-3 w-3" />
                            <span>Evolved from earlier decision</span>
                            <ArrowRight className="h-3 w-3" />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl text-gray-500">
              <HelpCircle className="h-8 w-8 mx-auto text-gray-600 mb-3" />
              <p className="text-sm font-semibold">No decisions yet.</p>
              <p className="text-xs text-gray-600 mt-1">Upload your first meeting to begin tracking decisions and timeline evolution.</p>
              <Link
                to="/app/upload"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg"
              >
                Upload Meeting
              </Link>
            </div>
          )}
        </div>

        {/* Timeline Details side panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <AnimatePresence mode="wait">
              {selectedDecisionDetails ? (
                <motion.div
                  key={selectedDecisionDetails.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 space-y-6 relative overflow-hidden backdrop-blur-xl"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl -z-10"></div>

                  <div className="flex justify-between items-start border-b border-white/5 pb-4">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">
                        Decision Insights
                      </span>
                      <h3 className="text-sm font-bold text-white mt-1 uppercase tracking-tight">
                        {selectedDecisionDetails.projectLabel}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedDecisionId(null)}
                      className="p-1 rounded-lg text-gray-500 hover:bg-white/5 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Decision Text */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Decision</span>
                    <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 text-xs text-gray-300 font-semibold leading-relaxed">
                      {selectedDecisionDetails.decision}
                    </div>
                  </div>

                  {/* Evolution details */}
                  {selectedDecisionDetails.prevDecision && (
                    <div className="space-y-3 p-4 rounded-xl bg-indigo-950/10 border border-indigo-500/10 text-xs">
                      <div>
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Previous Decision (Superseded)
                        </span>
                        <p className="text-gray-400 italic line-through leading-relaxed">
                          "{selectedDecisionDetails.prevDecision.decision}"
                        </p>
                      </div>
                      <div className="border-t border-white/5 pt-2 mt-2">
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">
                          Rationale For Evolution
                        </span>
                        <p className="text-gray-300 font-medium">
                          {selectedDecisionDetails.reason || selectedDecisionDetails.why_changed || "Updated in subsequent sync discussion."}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Meeting Details */}
                  {selectedDecisionDetails.meeting && (
                    <div className="space-y-3.5 border-t border-white/5 pt-4">
                      <div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
                          <Video className="h-3.5 w-3.5 text-indigo-400" /> Discussed In
                        </span>
                        <Link
                          to={`/app/meetings/${selectedDecisionDetails.meeting.id}`}
                          className="flex items-center justify-between p-2.5 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] text-xs text-indigo-400 font-semibold"
                        >
                          <span className="truncate pr-2">{selectedDecisionDetails.meeting.title}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-gray-600" />
                        </Link>
                      </div>

                      {/* Excerpt / Evidence */}
                      <div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-indigo-400" /> Source Evidence
                        </span>
                        <blockquote className="p-3.5 rounded-xl bg-black/30 border border-white/5 text-xs text-gray-400 italic leading-relaxed">
                          "{selectedDecisionDetails.evidenceQuote}"
                        </blockquote>
                      </div>

                      {/* People involved */}
                      {selectedDecisionDetails.peopleInvolved.length > 0 && (
                        <div>
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-indigo-400" /> Participants Involved
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedDecisionDetails.peopleInvolved.map((name, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[10px] text-white font-medium"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/5 p-8 text-center text-gray-500 flex flex-col items-center justify-center h-64 text-xs font-semibold">
                  <AlertCircle className="h-6 w-6 text-gray-600 mb-2" />
                  Select a timeline decision to review change history, rationales, and source details.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionTimeline;
