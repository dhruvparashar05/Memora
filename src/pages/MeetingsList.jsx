import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  Search,
  Video,
  Calendar,
  CheckCircle,
  FileText,
  Trash2,
  AlertCircle,
  AlertTriangle,
  Clock,
  Users
} from "lucide-react";

const MeetingsList = () => {
  const { meetings, actionItems, decisions, conflicts, deleteMeeting } = useMeetings();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMeetings = meetings.filter((meeting) =>
    (meeting.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (meeting.transcript || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id, e) => {
    e.preventDefault();
    if (confirm("Are you sure you want to delete this meeting? This will remove all associated action items, decisions, and knowledge graph relations.")) {
      deleteMeeting(id);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  const formatMeetingDate = (dateStr) => {
    if (!dateStr) return "Recent";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, { dateStyle: "long" });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">All Meetings</h1>
          <p className="text-sm text-gray-500 mt-1">Repository of your workspace's actual meeting intelligence.</p>
        </div>
        <Link
          to="/app/upload"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg self-start sm:self-auto"
        >
          Upload Meeting
        </Link>
      </div>

      {/* Search Bar */}
      {meetings.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search by title, transcript contents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.04] transition-all"
          />
        </div>
      )}

      {/* Meetings Grid */}
      {filteredMeetings.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredMeetings.map((m) => {
              const meetingActions = actionItems.filter((item) => item.meeting_id === m.id);
              const completedActions = meetingActions.filter((i) => i.status === "Completed").length;
              const meetingDecisions = decisions.filter((d) => d.meeting_id === m.id);
              const meetingConflicts = conflicts.filter((c) => c.current_meeting_id === m.id || c.previous_meeting_id === m.id);
              const participants = m.participants || [];

              return (
                <motion.div
                  key={m.id}
                  variants={itemVariants}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] hover:border-white/10 p-6 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="h-10 w-10 shrink-0 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <Video className="h-5 w-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-bold text-emerald-400 uppercase">
                          {m.status || "COMPLETED"}
                        </span>
                        <button
                          onClick={(e) => handleDelete(m.id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                          title="Delete Meeting"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Metadata & Title */}
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                        {m.title}
                      </h3>
                      <div className="flex items-center gap-3 text-[10px] text-gray-500 font-semibold mt-1.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatMeetingDate(m.date)}
                        </span>
                        {m.duration ? (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {m.duration} mins
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Participants Chips */}
                    {participants.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {participants.slice(0, 3).map((p, pIdx) => (
                          <span
                            key={pIdx}
                            className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] text-gray-300 font-medium"
                          >
                            {typeof p === "string" ? p : p.name}
                          </span>
                        ))}
                        {participants.length > 3 && (
                          <span className="text-[9px] text-gray-500 self-center">
                            +{participants.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Excerpt */}
                    <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                      {m.summary?.executiveSummary || "Summary processing..."}
                    </p>
                  </div>

                  {/* Footer Stats & Button */}
                  <div className="border-t border-white/5 mt-6 pt-4 flex items-center justify-between gap-4">
                    <div className="flex gap-2.5 text-[9px] text-gray-500 font-bold">
                      <span className="flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5 text-purple-400" />
                        {completedActions}/{meetingActions.length} Tasks
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5 text-emerald-400" />
                        {meetingDecisions.length} Decisions
                      </span>
                      {meetingConflicts.length > 0 && (
                        <span className="flex items-center gap-1 text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {meetingConflicts.length} Conflicts
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/app/meetings/${m.id}`}
                      className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      Analyze <FileText className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/5 p-16 text-center max-w-xl mx-auto">
          <div className="h-12 w-12 rounded-xl bg-neutral-900/50 border border-white/5 flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Video className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-white">
            {meetings.length === 0 ? "No meetings uploaded yet." : "No meetings found"}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {meetings.length === 0
              ? "Upload an audio file, video recording, or text transcript to begin building your organizational memory."
              : "We couldn't find any meetings matching your search query."}
          </p>
          <Link
            to="/app/upload"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg"
          >
            Upload Meeting
          </Link>
        </div>
      )}
    </div>
  );
};

export default MeetingsList;
