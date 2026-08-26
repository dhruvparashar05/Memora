import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Users,
  Video,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Link2,
  LogOut,
  Maximize2
} from "lucide-react";

const CalendarPage = () => {
  const { calendarEvents, meetings, addCalendarEvent, disconnectCalendar } = useMeetings();
  const navigate = useNavigate();

  const [isConnected, setIsConnected] = useState(() => {
    return localStorage.getItem("memora_gcal_connected") === "true";
  });
  const [activeView, setActiveView] = useState("Month"); // "Month" | "Week" | "Day" | "Upcoming"
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 21)); // Seeding to August 21, 2026 to align with mock data

  const handleConnect = () => {
    localStorage.setItem("memora_gcal_connected", "true");
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    localStorage.setItem("memora_gcal_connected", "false");
    setIsConnected(false);
    disconnectCalendar();
  };

  // Helper to format dates
  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const year = currentDate.getFullYear();

  // Switch months
  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (activeView === "Month") {
      newDate.setMonth(currentDate.getMonth() - 1);
    } else if (activeView === "Week") {
      newDate.setDate(currentDate.getDate() - 7);
    } else {
      newDate.setDate(currentDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (activeView === "Month") {
      newDate.setMonth(currentDate.getMonth() + 1);
    } else if (activeView === "Week") {
      newDate.setDate(currentDate.getDate() + 7);
    } else {
      newDate.setDate(currentDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  // Process Calendar Event Click
  const handleProcessEvent = (event) => {
    navigate("/app/upload", {
      state: {
        prefilledTitle: event.title,
        prefilledDate: new Date(event.start_time).toISOString().split("T")[0],
        googleEventId: event.google_event_id
      }
    });
  };

  // Filter events matching the currently viewed date ranges
  const eventsInView = useMemo(() => {
    return calendarEvents.filter(event => {
      const eventDate = new Date(event.start_time);
      if (activeView === "Day") {
        return eventDate.toDateString() === currentDate.toDateString();
      }
      if (activeView === "Week") {
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        
        eventDate.setHours(0,0,0,0);
        startOfWeek.setHours(0,0,0,0);
        endOfWeek.setHours(23,59,59,999);
        return eventDate >= startOfWeek && eventDate <= endOfWeek;
      }
      if (activeView === "Month") {
        return eventDate.getMonth() === currentDate.getMonth() && eventDate.getFullYear() === currentDate.getFullYear();
      }
      return true; // "Upcoming" shows all chronological items
    }).sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
  }, [calendarEvents, activeView, currentDate]);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Google Calendar Sync</h1>
          <p className="text-sm text-gray-500 mt-1">
            Map upcoming Google Calendar events directly into Memora's AI transcription workspace.
          </p>
        </div>

        {isConnected && (
          <button
            onClick={handleDisconnect}
            className="rounded-xl border border-white/5 bg-white/[0.01] hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400 text-xs font-semibold text-gray-400 px-4 py-2 transition-all flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" /> Disconnect Calendar
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!isConnected ? (
          /* Secure OAuth Onboarding Portal */
          <motion.div
            key="connect-portal"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="rounded-3xl border border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent p-12 text-center max-w-xl mx-auto space-y-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10"></div>
            
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/5">
                <CalendarIcon className="h-8 w-8" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white tracking-tight">Sync Workspace Schedule</h3>
              <p className="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
                Authorize Google Calendar integration. Memora will fetch title, time, and participant parameters securely.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#08080c]/50 border border-white/5 text-xs text-gray-500 leading-relaxed text-left space-y-2">
              <p>🔒 <strong>Privacy Safeguard</strong>:</p>
              <p>• Only meeting titles, times, and participant directories are synced.</p>
              <p>• All tokens and access endpoints remain secure and server-proxied.</p>
            </div>

            <button
              onClick={handleConnect}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl py-3.5 transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2"
            >
              Connect Google Calendar
            </button>
          </motion.div>
        ) : (
          /* Live Calendar Workspace */
          <motion.div
            key="calendar-workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* View selectors & navigation controllers */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              {/* Date controllers */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrev}
                  className="p-2 rounded-lg border border-white/5 hover:border-white/10 hover:bg-white/5 text-gray-400 hover:text-white transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold text-white uppercase tracking-wider min-w-[140px] text-center select-none">
                  {activeView === "Day" 
                    ? currentDate.toLocaleDateString(undefined, { dateStyle: "medium" })
                    : activeView === "Week"
                    ? `Wk of ${new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay())).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
                    : `${monthName} ${year}`
                  }
                </span>
                <button
                  onClick={handleNext}
                  className="p-2 rounded-lg border border-white/5 hover:border-white/10 hover:bg-white/5 text-gray-400 hover:text-white transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* View modes toggles */}
              <div className="flex gap-1.5 bg-neutral-900 border border-white/5 rounded-xl p-1 shrink-0">
                {["Month", "Week", "Day", "Upcoming"].map(view => (
                  <button
                    key={view}
                    onClick={() => setActiveView(view)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeView === view
                        ? "bg-indigo-600 text-white shadow"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {view}
                  </button>
                ))}
              </div>
            </div>

            {/* Views Renderer */}
            <div className="min-h-[400px]">
              {activeView === "Upcoming" ? (
                /* Chronological List of Events */
                <div className="space-y-4">
                  {eventsInView.length > 0 ? (
                    eventsInView.map(event => {
                      const isProcessed = event.status === "Processed";
                      const startTime = new Date(event.start_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
                      const endTime = new Date(event.end_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
                      
                      return (
                        <div
                          key={event.id}
                          className="flex flex-col md:flex-row md:items-center justify-between gap-5 p-5 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-all"
                        >
                          <div className="flex items-start gap-4">
                            <div className={`p-2.5 rounded-xl border mt-0.5 shrink-0 ${
                              isProcessed
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                : "bg-neutral-800 border-white/5 text-gray-400"
                            }`}>
                              <Video className="h-5 w-5" />
                            </div>
                            <div className="space-y-1">
                              <h3 className="text-sm font-bold text-white">{event.title}</h3>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500 font-semibold">
                                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {startTime} — {endTime} ({new Date(event.start_time).toLocaleDateString(undefined, { dateStyle: "short" })})</span>
                                <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {(event.attendees || []).length} Participants</span>
                              </div>
                              
                              {/* Metadata checks if processed */}
                              {isProcessed ? (
                                <div className="flex gap-3 text-[10px] text-emerald-400 font-semibold mt-2">
                                  <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Transcript</span>
                                  <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Summary</span>
                                  <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Action Items</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 text-[10px] text-amber-500 font-semibold mt-2">
                                  <AlertCircle className="h-3 w-3" /> Pending transcription
                                </div>
                              )}
                            </div>
                          </div>

                          {isProcessed ? (
                            <button
                              onClick={() => navigate(`/app/meetings/${event.meeting_id}`)}
                              className="self-start md:self-auto rounded-lg bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500 px-4 py-2 text-xs font-bold text-indigo-400 hover:text-white transition-all flex items-center gap-1.5"
                            >
                              View Insights <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleProcessEvent(event)}
                              className="self-start md:self-auto rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-bold transition-all shadow-md"
                            >
                              Process Meeting
                            </button>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl text-gray-500 text-xs">
                      No scheduled meetings in range.
                    </div>
                  )}
                </div>
              ) : activeView === "Month" ? (
                /* Month Grid Matrix View */
                <div className="rounded-2xl border border-white/5 bg-[#08080c]/30 overflow-hidden">
                  {/* Day labels header */}
                  <div className="grid grid-cols-7 border-b border-white/5 bg-black/40 text-center py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    <span>Sun</span>
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                  </div>

                  {/* Calendar Days Matrix (August 2026 starts on Saturday, 1st) */}
                  <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-white/5">
                    {/* Fill padding for preceding days */}
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div key={`pad-${idx}`} className="h-28 bg-black/10"></div>
                    ))}
                    
                    {/* Render Days */}
                    {Array.from({ length: 31 }).map((_, idx) => {
                      const dayNumber = idx + 1;
                      const thisDay = new Date(2026, 7, dayNumber);
                      const dayEvents = calendarEvents.filter(e => new Date(e.start_time).toDateString() === thisDay.toDateString());

                      return (
                        <div key={dayNumber} className="h-28 p-2 flex flex-col justify-between hover:bg-white/[0.01] transition-all relative">
                          <span className="text-[10px] font-bold text-gray-600 select-none">{dayNumber}</span>
                          
                          {/* Day Event Titles Stack */}
                          <div className="flex-1 overflow-y-auto space-y-1 mt-1">
                            {dayEvents.map(e => (
                              <div
                                key={e.id}
                                onClick={() => e.status === "Processed" ? navigate(`/app/meetings/${e.meeting_id}`) : handleProcessEvent(e)}
                                className={`text-[9px] px-1.5 py-0.5 rounded font-semibold truncate cursor-pointer transition-all border ${
                                  e.status === "Processed"
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                    : "bg-indigo-600/10 border-indigo-500/20 text-indigo-400"
                                }`}
                              >
                                {e.title}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : activeView === "Week" ? (
                /* Week grid mapping */
                <div className="rounded-2xl border border-white/5 bg-[#08080c]/30 overflow-hidden divide-y divide-white/5">
                  <div className="grid grid-cols-7 divide-x divide-white/5 bg-black/40 text-center py-4">
                    {Array.from({ length: 7 }).map((_, dayIdx) => {
                      const startOfWeek = new Date(currentDate);
                      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay() + dayIdx);
                      return (
                        <div key={dayIdx} className="space-y-1 select-none">
                          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">
                            {startOfWeek.toLocaleString("default", { weekday: "short" })}
                          </span>
                          <span className="text-sm font-bold text-white block">
                            {startOfWeek.getDate()}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-7 divide-x divide-white/5 h-[350px] p-2">
                    {Array.from({ length: 7 }).map((_, dayIdx) => {
                      const dayVal = new Date(currentDate);
                      dayVal.setDate(currentDate.getDate() - currentDate.getDay() + dayIdx);
                      const dayEvents = calendarEvents.filter(e => new Date(e.start_time).toDateString() === dayVal.toDateString());

                      return (
                        <div key={dayIdx} className="h-full space-y-2 overflow-y-auto p-1">
                          {dayEvents.map(e => {
                            const isProcessed = e.status === "Processed";
                            return (
                              <div
                                key={e.id}
                                onClick={() => isProcessed ? navigate(`/app/meetings/${e.meeting_id}`) : handleProcessEvent(e)}
                                className={`p-2.5 rounded-xl border cursor-pointer hover:scale-102 transition-all space-y-1.5 ${
                                  isProcessed
                                    ? "bg-emerald-500/10 border-emerald-500/20"
                                    : "bg-white/[0.01] border-white/5"
                                }`}
                              >
                                <h4 className="text-[10px] font-bold text-white line-clamp-2 leading-tight">
                                  {e.title}
                                </h4>
                                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border block w-max uppercase ${
                                  isProcessed
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                    : "bg-indigo-600/10 border-indigo-500/20 text-indigo-400"
                                }`}>
                                  {isProcessed ? "Active" : "Process"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Day timeline checklist */
                <div className="space-y-4 max-w-xl mx-auto">
                  <div className="text-center py-4 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                      Agenda Timeline
                    </span>
                  </div>

                  {eventsInView.length > 0 ? (
                    eventsInView.map(e => {
                      const isProcessed = e.status === "Processed";
                      const startTime = new Date(e.start_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
                      const endTime = new Date(e.end_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
                      
                      return (
                        <div
                          key={e.id}
                          className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02]"
                        >
                          <div className="text-xs text-gray-500 font-bold shrink-0 w-16">
                            {startTime}
                          </div>
                          <div className="h-8 w-px bg-white/5"></div>
                          <div className="flex-1 flex items-center justify-between gap-4">
                            <div>
                              <h4 className="text-xs font-bold text-white">{e.title}</h4>
                              <p className="text-[10px] text-gray-500 mt-0.5">Duration: 60 mins</p>
                            </div>
                            
                            {isProcessed ? (
                              <button
                                onClick={() => navigate(`/app/meetings/${e.meeting_id}`)}
                                className="p-1 rounded-lg text-indigo-400 hover:bg-white/5 hover:text-white"
                              >
                                <Maximize2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleProcessEvent(e)}
                                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold px-2.5 py-1.5 transition-all"
                              >
                                Process
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-10 border border-dashed border-white/5 rounded-2xl text-gray-500 text-xs">
                      No meetings scheduled for today.
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarPage;
