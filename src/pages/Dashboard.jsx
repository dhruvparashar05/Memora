import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  Video,
  CheckSquare,
  Briefcase,
  AlertCircle,
  FileText,
  TrendingUp,
  Clock,
  Sparkles,
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronRight,
  Search,
  UploadCloud
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";

const Dashboard = () => {
  const { meetings, actionItems, decisions, nodes, conflicts, calendarEvents } = useMeetings();

  // Metrics calculation
  const totalMeetings = meetings.length;
  const totalActionItems = actionItems.length;
  const pendingActionItems = actionItems.filter(item => item.status !== "Completed").length;
  const completedActionItems = actionItems.filter(item => item.status === "Completed").length;
  const totalDecisions = decisions.filter(d => d.status === "Active").length;
  const openConflictsCount = conflicts.filter(c => c.status === "Still Open").length;

  // Chart Data: Real meeting volume over past days
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayCounts = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  const dayDurations = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };

  meetings.forEach(m => {
    const d = new Date(m.date);
    if (!isNaN(d.getDay())) {
      const dayName = daysOfWeek[d.getDay()];
      if (dayCounts[dayName] !== undefined) {
        dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
        dayDurations[dayName] = (dayDurations[dayName] || 0) + (m.duration || 45);
      }
    }
  });

  const meetingVolumeData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(name => ({
    name,
    count: dayCounts[name],
    duration: dayDurations[name]
  }));

  // Chart Data: Tasks stats
  const taskStatsData = [
    { name: "Pending", count: actionItems.filter(i => i.status === "Pending").length, fill: "#888888" },
    { name: "In Progress", count: actionItems.filter(i => i.status === "In Progress").length, fill: "#a855f7" },
    { name: "Completed", count: actionItems.filter(i => i.status === "Completed").length, fill: "#10b981" }
  ];

  // Upcoming deadlines (nearest date first, pending/in progress only)
  const upcomingDeadlines = [...actionItems]
    .filter(item => item.status !== "Completed" && item.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4);

  // Recent Meetings (max 3)
  const recentMeetings = [...meetings]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 max-w-7xl mx-auto pb-10"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Workspace Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Real-time meeting transcripts and action item intelligence.</p>
        </div>
        <Link
          to="/app/upload"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/10 self-start md:self-auto"
        >
          Upload Recording
        </Link>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Upload Meeting", desc: "Process new audio record", to: "/app/upload", icon: UploadCloud, color: "text-indigo-400 border-indigo-500/10 hover:border-indigo-500/30 bg-indigo-500/[0.01]" },
          { label: "Ask Memora", desc: "Search history with RAG", to: "/app/search", icon: Search, color: "text-purple-400 border-purple-500/10 hover:border-purple-500/30 bg-purple-500/[0.01]" },
          { label: "View Calendar", desc: "Sync Google schedules", to: "/app/calendar", icon: CalendarIcon, color: "text-cyan-400 border-cyan-500/10 hover:border-cyan-500/30 bg-cyan-500/[0.01]" },
          { label: "View Decisions", desc: "Evolving project timeline", to: "/app/timeline", icon: Clock, color: "text-emerald-400 border-emerald-500/10 hover:border-emerald-500/30 bg-emerald-500/[0.01]" }
        ].map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link
              key={idx}
              to={act.to}
              className={`rounded-2xl border p-4 hover:bg-white/[0.01] transition-all flex flex-col gap-2.5 group ${act.color}`}
            >
              <div className="flex justify-between items-center">
                <div className="p-1.5 rounded-lg bg-white/5 border border-white/5">
                  <Icon className="h-4.5 w-4.5 transition-transform group-hover:scale-105" />
                </div>
                <ChevronRight className="h-4.5 w-4.5 text-gray-600 group-hover:text-white transition-colors" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">{act.label}</h4>
                <p className="text-[10px] text-gray-500 mt-0.5 font-semibold">{act.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { title: "Total Meetings", value: totalMeetings, icon: Video, color: "text-indigo-400", bg: "bg-indigo-500/5" },
          { title: "Pending Tasks", value: pendingActionItems, icon: CheckSquare, color: "text-purple-400", bg: "bg-purple-500/5", subText: `${completedActionItems} completed` },
          { title: "Open Conflicts", value: openConflictsCount, icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/5", subText: "Contradictions detected" },
          { title: "Recent Decisions", value: totalDecisions, icon: AlertCircle, color: "text-emerald-400", bg: "bg-emerald-500/5", subText: "Active decisions timeline" }
        ].map((metric, idx) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={idx}
              variants={itemVariants}
              className="rounded-2xl border border-white/5 bg-white/[0.01] p-5 md:p-6 flex flex-col justify-between hover:border-white/10 transition-all relative group overflow-hidden"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{metric.title}</span>
                <div className={`p-2 rounded-xl ${metric.bg} border border-white/5`}>
                  <Icon className={`h-5 w-5 ${metric.color}`} />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight">{metric.value}</h3>
                {metric.subText ? (
                  <p className="text-[10px] text-gray-500 mt-1 font-medium">{metric.subText}</p>
                ) : (
                  <p className="text-[10px] text-gray-500 mt-1 font-medium">Updated just now</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Weekly Activity</h3>
              <p className="text-xs text-gray-500 mt-0.5">Meeting minutes tracked over past week</p>
            </div>
            <TrendingUp className="h-4 w-4 text-indigo-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={meetingVolumeData}>
                <defs>
                  <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "#0a0a0c", borderColor: "rgba(255, 255, 255, 0.08)", borderRadius: "10px" }}
                  labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                />
                <Area type="monotone" dataKey="duration" name="Minutes" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorDuration)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Task Breakdown */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 flex flex-col"
        >
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">Task Allocation</h3>
            <p className="text-xs text-gray-500 mt-0.5">Action item volume grouped by status</p>
          </div>

          <div className="flex-1 flex items-center justify-center h-64 w-full mt-4">
            {totalActionItems > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskStatsData}>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(255, 255, 255, 0.02)" }}
                    contentStyle={{ background: "#0a0a0c", borderColor: "rgba(255, 255, 255, 0.08)", borderRadius: "10px" }}
                  />
                  <Bar dataKey="count" name="Tasks" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-gray-500">No action items seeded yet.</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Detail Widgets Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Meetings widget */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4"
        >
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Recent Intelligence</h4>
              <p className="text-xs text-gray-500 mt-0.5">Latest summaries and extracted data files</p>
            </div>
            <Link to="/app/meetings" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
              View All
            </Link>
          </div>

          <div className="space-y-4">
            {recentMeetings.length > 0 ? (
              recentMeetings.map((m) => (
                <div
                  key={m.id}
                  className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className="h-10 w-10 shrink-0 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mt-0.5">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <Link to={`/app/meetings/${m.id}`} className="text-sm font-semibold text-white hover:text-indigo-400 transition-colors block">
                        {m.title}
                      </Link>
                      <p className="text-[11px] text-gray-500 mt-1 font-semibold flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" /> {new Date(m.date).toLocaleDateString(undefined, { dateStyle: "medium" })}
                      </p>
                      <p className="text-xs text-gray-400 line-clamp-1 mt-1.5">
                        {m.summary.executiveSummary}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/app/meetings/${m.id}`}
                    className="self-end md:self-auto text-xs font-semibold text-indigo-400 hover:text-white bg-indigo-600/10 border border-indigo-500/15 group-hover:bg-indigo-600 group-hover:text-white rounded-lg px-3 py-1.5 transition-all"
                  >
                    View Insights
                  </Link>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-gray-500 text-sm">No meetings recorded yet. Click Upload to begin.</div>
            )}
          </div>
        </motion.div>

        {/* Right column: Deadlines & AI insights */}
        {/* Right column: Deadlines, Today's Syncs, Conflicts & timeline feeds */}
        <div className="space-y-6">
          {/* Today's Meetings widget */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4"
          >
            <div className="border-b border-white/5 pb-4 flex justify-between items-center">
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider">Today's Schedule</h4>
                <p className="text-xs text-gray-500 mt-0.5">Google Calendar events sync</p>
              </div>
              <CalendarIcon className="h-4.5 w-4.5 text-cyan-400" />
            </div>

            <div className="space-y-3">
              {calendarEvents.filter(e => {
                const eventDate = new Date(e.start_time);
                const now = new Date();
                return eventDate.toDateString() === now.toDateString();
              }).length > 0 ? (
                calendarEvents.filter(e => {
                  const eventDate = new Date(e.start_time);
                  const now = new Date();
                  return eventDate.toDateString() === now.toDateString();
                }).map(e => (
                  <div key={e.id} className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] flex items-center justify-between gap-4">
                    <div className="overflow-hidden">
                      <h5 className="text-xs font-bold text-white truncate">{e.title}</h5>
                      <span className="text-[10px] text-gray-500 font-semibold block mt-1">
                        Time: {new Date(e.start_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                      </span>
                    </div>

                    {e.status === "Processed" ? (
                      <Link
                        to={`/app/meetings/${e.meeting_id}`}
                        className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 text-[10px] font-bold text-emerald-400"
                      >
                        Insights
                      </Link>
                    ) : (
                      <Link
                        to="/app/upload"
                        state={{ prefilledTitle: e.title, prefilledDate: e.start_time.split("T")[0], googleEventId: e.google_event_id }}
                        className="rounded-lg bg-indigo-600 text-white px-2.5 py-1 text-[10px] font-bold transition-all shadow"
                      >
                        Process
                      </Link>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500 text-xs">No meetings scheduled for today.</div>
              )}
            </div>
          </motion.div>

          {/* Potential Conflicts Widget */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4"
          >
            <div className="border-b border-white/5 pb-4 flex justify-between items-center">
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider">Potential Conflicts</h4>
                <p className="text-xs text-gray-500 mt-0.5">Contradictory items needing review</p>
              </div>
              <Link to="/app/conflicts" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                Resolve
              </Link>
            </div>

            <div className="space-y-3">
              {conflicts.filter(c => c.status === "Still Open").slice(0, 2).length > 0 ? (
                conflicts.filter(c => c.status === "Still Open").slice(0, 2).map(c => (
                  <div key={c.id} className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] space-y-1.5">
                    <div className="flex justify-between items-start gap-2">
                      <h5 className="text-xs font-bold text-white line-clamp-1">{c.title}</h5>
                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400">
                        {c.severity}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed">{c.description}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500 text-xs">All contradictions resolved!</div>
              )}
            </div>
          </motion.div>

          {/* Decision Activity Widget */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4"
          >
            <div className="border-b border-white/5 pb-4 flex justify-between items-center">
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider">Decision Activity</h4>
                <p className="text-xs text-gray-500 mt-0.5">Timeline updates feed</p>
              </div>
              <Link to="/app/timeline" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                Timeline
              </Link>
            </div>

            <div className="relative pl-4 space-y-4 before:absolute before:left-1 before:top-1.5 before:bottom-1.5 before:w-px before:bg-white/5">
              {decisions.slice(0, 3).length > 0 ? (
                decisions.slice(0, 3).map(d => (
                  <div key={d.id} className="relative text-xs">
                    <div className="absolute -left-[16px] top-1.5 h-2 w-2 rounded-full bg-emerald-500 border border-emerald-400"></div>
                    <p className="font-semibold text-white line-clamp-2 leading-relaxed">{d.decision}</p>
                    <span className="text-[9px] text-gray-500 mt-0.5 block font-semibold uppercase tracking-wider">
                      {(() => {
                        const dt = new Date(d.decision_date || d.created_at);
                        return isNaN(dt.getTime()) ? "Recent" : dt.toLocaleDateString(undefined, { dateStyle: "short" });
                      })()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500 text-xs pl-0 before:hidden">No recent decisions made.</div>
              )}
            </div>
          </motion.div>

          {/* Upcoming Deadlines Widget */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4"
          >
            <div className="border-b border-white/5 pb-4">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Upcoming Deadlines</h4>
              <p className="text-xs text-gray-500 mt-0.5">Task deadlines sorted by priority</p>
            </div>

            <div className="space-y-3">
              {upcomingDeadlines.length > 0 ? (
                upcomingDeadlines.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-medium text-white line-clamp-1">{item.task}</span>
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
                    <div className="flex justify-between items-center text-[10px] text-gray-500">
                      <span className="font-semibold text-indigo-400">{item.assignee}</span>
                      <span>Due {new Date(item.deadline).toLocaleDateString(undefined, { dateStyle: "short" })}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500 text-xs">No pending deadlines. Excellent work!</div>
              )}
            </div>
          </motion.div>

          {/* AI Productivity Insights */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-indigo-500/10 bg-indigo-500/[0.02] p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-indigo-400 fill-indigo-400/15" />
              <h4 className="text-white font-bold text-xs uppercase tracking-wider">AI Productivity Insights</h4>
            </div>
            <div className="space-y-3 text-xs leading-relaxed text-gray-400">
              <p>
                ⚡ <strong>Funnel Friction</strong>: Simplifying onboarding signup fields is predicted to improve registration conversions by <strong>24%</strong> based on UX audit metrics.
              </p>
              <p>
                🎯 <strong>Velocity Lift</strong>: Meeting decisions were mapped <strong>12% faster</strong> this week. Selecting Supabase early cut backend setup timelines.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
