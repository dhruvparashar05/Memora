import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  X,
  HelpCircle,
  TrendingUp,
  Inbox,
  Sparkles
} from "lucide-react";

const Conflicts = () => {
  const { conflicts, meetings, updateConflictStatus } = useMeetings();
  const [activeTab, setActiveTab] = useState("Still Open");
  const [evidenceModalConflict, setEvidenceModalConflict] = useState(null);

  // Filter conflicts by status tab
  const filteredConflicts = useMemo(() => {
    return conflicts.filter(c => c.status === activeTab);
  }, [conflicts, activeTab]);

  // Status counters
  const counts = useMemo(() => {
    return {
      open: conflicts.filter(c => c.status === "Still Open").length,
      ignored: conflicts.filter(c => c.status === "Ignored").length,
      resolved: conflicts.filter(c => c.status === "Resolved").length
    };
  }, [conflicts]);

  // Helper to resolve meeting name and date
  const getMeetingDetails = (meetingId) => {
    if (!meetingId) return { title: "Unknown Sync", date: "" };
    const match = meetings.find(m => m.id === meetingId);
    return match ? { title: match.title, date: match.date, transcript: match.transcript } : { title: "Archived Meeting", date: "" };
  };

  // Helper to extract a relevant transcript quote dynamically
  const getEvidenceExcerpt = (transcript, value) => {
    if (!transcript || !value) return "Direct citation details not found.";
    const lines = transcript.split("\n");
    // Extract keywords of length > 4 to prevent matching common prepositions
    const keywords = value.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ").filter(w => w.length > 4);
    
    let bestLine = "";
    let maxMatches = 0;
    lines.forEach(line => {
      let matches = 0;
      keywords.forEach(kw => {
        if (line.toLowerCase().includes(kw)) matches++;
      });
      if (matches > maxMatches) {
        maxMatches = matches;
        bestLine = line;
      }
    });

    return bestLine ? bestLine.trim() : lines[Math.floor(lines.length / 2)] || "Direct citation details not found.";
  };

  // Open evidence modal
  const handleOpenEvidence = (conflict) => {
    const prevM = getMeetingDetails(conflict.previous_meeting_id);
    const currM = getMeetingDetails(conflict.current_meeting_id);

    const prevExcerpt = getEvidenceExcerpt(prevM.transcript, conflict.previous_value);
    const currExcerpt = getEvidenceExcerpt(currM.transcript, conflict.current_value);

    setEvidenceModalConflict({
      ...conflict,
      prevMeetingTitle: prevM.title,
      prevMeetingDate: prevM.date,
      prevExcerpt,
      currMeetingTitle: currM.title,
      currMeetingDate: currM.date,
      currExcerpt
    });
  };

  // Status transitions
  const handleStatusUpdate = (conflictId, newStatus) => {
    updateConflictStatus(conflictId, newStatus);
    if (evidenceModalConflict && evidenceModalConflict.id === conflictId) {
      setEvidenceModalConflict(prev => ({ ...prev, status: newStatus }));
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Meeting Conflict Detector</h1>
          <p className="text-sm text-gray-500 mt-1">
            Detect and resolve contradictions in timelines, responsibilities, and decisions across workspace syncs.
          </p>
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-white/5 gap-6 text-sm font-semibold select-none">
        {[
          { id: "Still Open", name: "Still Open", count: counts.open, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
          { id: "Resolved", name: "Resolved", count: counts.resolved, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
          { id: "Ignored", name: "Ignored", count: counts.ignored, color: "text-gray-500 bg-neutral-900 border-white/5" }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 relative transition-all ${
                isActive ? "text-indigo-400" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <span>{tab.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${tab.color}`}>
                {tab.count}
              </span>
              {isActive && (
                <motion.div
                  layoutId="active-conflict-tab"
                  className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-500"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Grid List */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredConflicts.length > 0 ? (
          filteredConflicts.map((c, index) => {
            const prevMeeting = getMeetingDetails(c.previous_meeting_id);
            const currMeeting = getMeetingDetails(c.current_meeting_id);

            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 flex flex-col justify-between hover:border-white/10 transition-all gap-5"
              >
                <div className="space-y-4">
                  {/* Top Badges */}
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                      {c.type}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                        c.severity === "High"
                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                          : c.severity === "Medium"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          : "bg-gray-500/10 text-gray-400 border-white/5"
                      }`}
                    >
                      {c.severity} Severity
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-white leading-tight flex items-center gap-2">
                      <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                      {c.title}
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
                      {c.description}
                    </p>
                  </div>

                  {/* Comparison Block */}
                  <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-black/40 border border-white/5 text-xs">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Previous State</span>
                      <p className="text-gray-300 font-medium line-clamp-2 leading-relaxed">{c.previous_value || "N/A"}</p>
                      <span className="text-[9px] text-indigo-400 font-semibold truncate block mt-1.5">
                        {prevMeeting.title}
                      </span>
                    </div>
                    <div className="space-y-1 border-l border-white/5 pl-4">
                      <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Current State</span>
                      <p className="text-white font-semibold line-clamp-2 leading-relaxed">{c.current_value || "N/A"}</p>
                      <span className="text-[9px] text-indigo-400 font-semibold truncate block mt-1.5">
                        {currMeeting.title}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="border-t border-white/5 pt-4 flex flex-wrap items-center justify-between gap-4">
                  <button
                    onClick={() => handleOpenEvidence(c)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-indigo-400 hover:text-white transition-all"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Evidence
                  </button>

                  <div className="flex gap-1.5">
                    {["Still Open", "Resolved", "Ignored"].map((status) => {
                      if (status === activeTab) return null;
                      return (
                        <button
                          key={status}
                          onClick={() => handleStatusUpdate(c.id, status)}
                          className="rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/5 hover:border-white/10 px-2.5 py-1.5 text-[10px] font-bold text-gray-400 hover:text-white transition-all"
                        >
                          Mark {status}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="col-span-2 text-center py-20 border border-dashed border-white/5 rounded-2xl text-gray-500 flex flex-col items-center justify-center">
            <Inbox className="h-8 w-8 text-gray-600 mb-3" />
            <p className="text-sm font-semibold">
              {conflicts.length === 0 ? "No potential conflicts detected." : "No conflicts in this status"}
            </p>
            <p className="text-xs text-gray-600 mt-1 max-w-sm">
              {conflicts.length === 0
                ? "When meetings contain contradictory statements about responsibilities, deadlines, or scope, Memora flags them here."
                : "No items currently match the selected status filter."}
            </p>
            {conflicts.length === 0 && (
              <Link
                to="/app/upload"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg"
              >
                Upload Meeting
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Side-by-Side Evidence Modal */}
      <AnimatePresence>
        {evidenceModalConflict && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl rounded-2xl border border-white/5 bg-[#08080c] p-6 shadow-2xl relative flex flex-col max-h-[85vh]"
            >
              <button
                onClick={() => setEvidenceModalConflict(null)}
                className="absolute right-4 top-4 p-1.5 rounded-lg text-gray-500 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Title Header */}
              <div className="border-b border-white/5 pb-4 mb-5 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Conflict Evidence: {evidenceModalConflict.title}
                  </h3>
                  <span className="text-[10px] text-gray-500 font-bold block mt-0.5">
                    Category: {evidenceModalConflict.type} | Severity: {evidenceModalConflict.severity}
                  </span>
                </div>
              </div>

              {/* Details Excerpt */}
              <div className="flex-1 overflow-y-auto space-y-6 pr-1 pb-4">
                <p className="text-xs text-gray-400 leading-relaxed bg-white/[0.01] border border-white/5 rounded-xl p-4">
                  {evidenceModalConflict.description}
                </p>

                {/* Side-by-side Columns */}
                <div className="grid md:grid-cols-2 gap-5">
                  {/* Left Column: Previous Meeting */}
                  <div className="space-y-3 rounded-xl border border-white/5 bg-white/[0.01] p-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                        <div>
                          <h4 className="text-xs font-bold text-white truncate w-48">
                            {evidenceModalConflict.prevMeetingTitle}
                          </h4>
                          <span className="text-[9px] text-gray-500 font-semibold">
                            Date: {evidenceModalConflict.prevMeetingDate}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Extracted Conflict Parameter</span>
                        <p className="text-xs text-gray-300 font-medium leading-relaxed bg-neutral-900 border border-white/5 rounded-lg p-2.5">
                          {evidenceModalConflict.previous_value}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-indigo-400" /> Transcript Excerpt Citation
                        </span>
                        <blockquote className="text-[11px] text-gray-400 italic bg-black/40 border border-white/5 rounded-lg p-3 leading-relaxed">
                          "{evidenceModalConflict.prevExcerpt}"
                        </blockquote>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Current Meeting */}
                  <div className="space-y-3 rounded-xl border border-indigo-500/10 bg-indigo-500/[0.01] p-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                        <div>
                          <h4 className="text-xs font-bold text-white truncate w-48">
                            {evidenceModalConflict.currMeetingTitle}
                          </h4>
                          <span className="text-[9px] text-gray-500 font-semibold">
                            Date: {evidenceModalConflict.currMeetingDate}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Extracted Conflict Parameter</span>
                        <p className="text-xs text-white font-semibold leading-relaxed bg-neutral-900 border border-white/5 rounded-lg p-2.5">
                          {evidenceModalConflict.current_value}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-indigo-400" /> Transcript Excerpt Citation
                        </span>
                        <blockquote className="text-[11px] text-gray-400 italic bg-black/40 border border-white/5 rounded-lg p-3 leading-relaxed">
                          "{evidenceModalConflict.currExcerpt}"
                        </blockquote>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-bold">
                  Status: <span className="text-amber-400 font-semibold uppercase">{evidenceModalConflict.status}</span>
                </span>

                <div className="flex gap-2">
                  {evidenceModalConflict.status !== "Resolved" && (
                    <button
                      onClick={() => handleStatusUpdate(evidenceModalConflict.id, "Resolved")}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white shadow-md transition-all"
                    >
                      Resolve Conflict
                    </button>
                  )}
                  {evidenceModalConflict.status !== "Ignored" && (
                    <button
                      onClick={() => handleStatusUpdate(evidenceModalConflict.id, "Ignored")}
                      className="rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/5 px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition-all"
                    >
                      Ignore Conflict
                    </button>
                  )}
                  {evidenceModalConflict.status !== "Still Open" && (
                    <button
                      onClick={() => handleStatusUpdate(evidenceModalConflict.id, "Still Open")}
                      className="rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/5 px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition-all"
                    >
                      Re-open Conflict
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Conflicts;
