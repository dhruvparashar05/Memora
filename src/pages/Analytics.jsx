import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  TrendingUp,
  Clock,
  CheckCircle,
  FileText,
  User,
  Users,
  Activity,
  Layers,
  AlertTriangle
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const COLORS = ["#6366f1", "#a855f7", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

const Analytics = () => {
  const { meetings, actionItems, decisions, conflicts, nodes } = useMeetings();

  // Metric Computations
  const totalDuration = useMemo(() => meetings.length * 45, [meetings]); // Mocking avg 45m per session
  const avgDuration = useMemo(() => (meetings.length > 0 ? 45 : 0), [meetings]);
  const taskCompletionRate = useMemo(() => {
    if (actionItems.length === 0) return 0;
    const completed = actionItems.filter(i => i.status === "Completed").length;
    return Math.round((completed / actionItems.length) * 100);
  }, [actionItems]);

  // Chart 1: Activity Volume Over Time (Dates)
  const volumeData = useMemo(() => {
    const dates = {};
    meetings.forEach(m => {
      const d = new Date(m.date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
      dates[d] = (dates[d] || 0) + 1;
    });

    // If empty, mock standard dates
    if (Object.keys(dates).length === 0) {
      return [
        { name: "Jun 10", meetings: 1 },
        { name: "Jun 15", meetings: 2 },
        { name: "Jun 16", meetings: 1 },
        { name: "Jun 17", meetings: 1 }
      ];
    }

    return Object.entries(dates)
      .map(([name, count]) => ({ name, meetings: count }))
      .reverse()
      .slice(0, 7);
  }, [meetings]);

  // Chart 2: Task Workloads by Assignee
  const workloadData = useMemo(() => {
    const workloads = {};
    actionItems.forEach(item => {
      workloads[item.assignee] = (workloads[item.assignee] || 0) + 1;
    });

    if (Object.keys(workloads).length === 0) return [];
    return Object.entries(workloads).map(([name, tasks]) => ({ name: name.split(" ")[0], tasks }));
  }, [actionItems]);

  // Chart 3: Decisions by Project Distribution
  const decisionsData = useMemo(() => {
    const counts = {};
    decisions.forEach(d => {
      const projId = d.project_id || "General";
      let projLabel = projId;
      if (projId.startsWith("node-prj")) {
        const match = nodes.find(n => n.id === projId);
        projLabel = match ? match.label : "General";
      }
      counts[projLabel] = (counts[projLabel] || 0) + 1;
    });

    if (Object.keys(counts).length === 0) return [];
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [decisions, nodes]);

  // Chart 4: Sentiment Trend Mock Data
  const sentimentData = [
    { name: "Sprint 1", sentiment: 78 },
    { name: "Sprint 2", sentiment: 82 },
    { name: "Sprint 3", sentiment: 80 },
    { name: "Sprint 4", sentiment: 88 },
    { name: "Sprint 5", sentiment: 91 }
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Workspace Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">
          Deep diagnostic metrics compiled automatically across transcripts, decisions, and tasks.
        </p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Sync Time", value: `${totalDuration} mins`, icon: Clock, color: "text-indigo-400", bg: "bg-indigo-500/5" },
          { label: "Avg Session Length", value: `${avgDuration} mins`, icon: Clock, color: "text-cyan-400", bg: "bg-cyan-500/5" },
          { label: "Task Execution Velocity", value: `${taskCompletionRate}%`, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/5", sub: "Items completion rate" },
          { label: "Detected Contradictions", value: conflicts.length, icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/5", sub: `${conflicts.filter(c => c.status === "Still Open").length} open conflicts` }
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="rounded-2xl border border-white/5 bg-white/[0.01] p-5 flex flex-col justify-between hover:border-white/10 transition-all"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{card.label}</span>
                <div className={`p-2 rounded-xl ${card.bg} border border-white/5`}>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-bold text-white tracking-tight">{card.value}</h3>
                <p className="text-[10px] text-gray-500 mt-1 font-medium">{card.sub || "Workspace analytics"}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Grid Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Chart 1: Activity Volume */}
        <div className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sync Volume Trends</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Total meetings conducted per timeframe</p>
            </div>
            <TrendingUp className="h-4.5 w-4.5 text-indigo-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorMeetings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#0a0a0c", borderColor: "rgba(255, 255, 255, 0.08)", borderRadius: "10px" }}
                  labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                />
                <Area type="monotone" dataKey="meetings" name="Meetings" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorMeetings)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Workloads */}
        <div className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Member Workload Index</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Number of assigned action items per person</p>
            </div>
            <Users className="h-4.5 w-4.5 text-cyan-400" />
          </div>

          <div className="h-64 w-full">
            {workloadData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadData}>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(255, 255, 255, 0.02)" }}
                    contentStyle={{ background: "#0a0a0c", borderColor: "rgba(255, 255, 255, 0.08)", borderRadius: "10px" }}
                  />
                  <Bar dataKey="tasks" name="Action Items" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-24 text-xs text-gray-500">No workload records found.</div>
            )}
          </div>
        </div>

        {/* Chart 3: Decisions Mix */}
        <div className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Decisions Mix</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Decisions grouped by active projects</p>
            </div>
            <Layers className="h-4.5 w-4.5 text-purple-400" />
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {decisionsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={decisionsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {decisionsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "#0a0a0c", borderColor: "rgba(255, 255, 255, 0.08)", borderRadius: "10px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "10px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-gray-500">No decisions grouped yet.</div>
            )}
          </div>
        </div>

        {/* Chart 4: Sentiment Trend */}
        <div className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sentiment Health Score</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Average meeting sentiment index trend</p>
            </div>
            <Activity className="h-4.5 w-4.5 text-emerald-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sentimentData}>
                <defs>
                  <linearGradient id="colorSentiment" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} domain={[50, 100]} />
                <Tooltip
                  contentStyle={{ background: "#0a0a0c", borderColor: "rgba(255, 255, 255, 0.08)", borderRadius: "10px" }}
                  labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                />
                <Area type="monotone" dataKey="sentiment" name="Health Score" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSentiment)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
