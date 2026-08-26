import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  MOCK_MEETINGS, 
  MOCK_ACTION_ITEMS, 
  MOCK_DECISIONS, 
  MOCK_GRAPH_NODES, 
  MOCK_GRAPH_EDGES,
  MOCK_CONFLICTS,
  MOCK_CALENDAR_EVENTS,
  MOCK_FOLLOWUPS
} from "../utils/mockData";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "./AuthContext";
import { generateAISummaryAndDetails, searchMeetingsRAG } from "../services/meetingService";

const MeetingContext = createContext();

export const useMeetings = () => useContext(MeetingContext);

export const MeetingProvider = ({ children }) => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasServerKey, setHasServerKey] = useState(false);

  // Connection settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("memora_settings");
    const parsed = saved ? JSON.parse(saved) : {};
    
    // Automatically run in cloud mode if Supabase env parameters are active
    const hasSupabase = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

    return {
      appearance: parsed.appearance || "dark",
      aiPreferences: parsed.aiPreferences || {
        summaryLength: "medium", // "short" | "medium" | "long"
        autoGenerateActionItems: true,
        defaultLanguage: "en"
      },
      workspace: parsed.workspace || {
        teamName: "Design & Product Team",
        members: [
          { name: "David Miller", email: "david.miller@memora.ai", role: "Owner" },
          { name: "Alice Smith", email: "alice.smith@memora.ai", role: "Member" },
          { name: "John Doe", email: "john.doe@memora.ai", role: "Member" }
        ]
      },
      notifications: parsed.notifications || {
        emailNotifications: true,
        meetingCompletionAlerts: true,
        weeklyReports: false
      },
      security: parsed.security || {
        twoFactorEnabled: false
      },
      // Keep credentials hidden from user input but available in context
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL || "",
      supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
      geminiApiKey: "",
      useCloudMode: hasSupabase
    };
  });

  // Check server-side Gemini key status on mount
  useEffect(() => {
    const checkServerKeyStatus = async () => {
      try {
        const res = await fetch("/api/gemini/config");
        if (res.ok) {
          const data = await res.json();
          setHasServerKey(!!data.hasServerKey);
        }
      } catch (e) {
        console.warn("Failed to retrieve server API key status:", e);
      }
    };
    checkServerKeyStatus();
  }, []);

  const logAuditAction = async (action, resourceType = null, resourceId = null) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
      user_id: user?.id || null,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      timestamp
    };

    if (settings.useCloudMode && supabase && user) {
      try {
        await supabase.from("audit_logs").insert({
          user_id: user.id,
          action,
          resource_type: resourceType,
          resource_id: resourceId ? String(resourceId) : null
        });
      } catch (e) {
        console.warn("Failed to write to audit log in Supabase", e);
      }
    } else {
      const savedLogs = localStorage.getItem("memora_audit_logs");
      const logs = savedLogs ? JSON.parse(savedLogs) : [];
      const newLogs = [{ id: "log-" + Date.now(), ...logEntry }, ...logs].slice(0, 100);
      localStorage.setItem("memora_audit_logs", JSON.stringify(newLogs));
    }
  };

  const checkRateLimit = (operationName, limit = 5, durationMs = 60000) => {
    const now = Date.now();
    const storageKey = `rate_limit_${operationName}`;
    const saved = localStorage.getItem(storageKey);
    const timestamps = saved ? JSON.parse(saved) : [];
    
    const validTimestamps = timestamps.filter(t => now - t < durationMs);
    
    if (validTimestamps.length >= limit) {
      throw new Error("You have reached the rate limit for this action. Please wait a moment before trying again.");
    }
    
    validTimestamps.push(now);
    localStorage.setItem(storageKey, JSON.stringify(validTimestamps));
  };

  // Handle theme synchronization side effect
  useEffect(() => {
    const applyTheme = () => {
      const root = window.document.documentElement;
      const theme = settings.appearance || "dark";
      
      if (theme === "system") {
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        if (systemTheme === "dark") {
          root.classList.add("dark");
        } else {
          root.classList.remove("dark");
        }
      } else if (theme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    applyTheme();

    // Setup listener for system theme changes if set to system
    if (settings.appearance === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleSystemThemeChange = (e) => {
        const root = window.document.documentElement;
        if (e.matches) {
          root.classList.add("dark");
        } else {
          root.classList.remove("dark");
        }
      };
      
      mediaQuery.addEventListener("change", handleSystemThemeChange);
      return () => mediaQuery.removeEventListener("change", handleSystemThemeChange);
    }
  }, [settings.appearance]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      
      if (settings.useCloudMode && supabase) {
        try {
          // Fetch from Supabase
          const { data: meetingsData } = await supabase.from("meetings").select("*").order("date", { ascending: false });
          const { data: actionItemsData } = await supabase.from("action_items").select("*");
          const { data: decisionsData } = await supabase.from("decisions").select("*");
          const { data: nodesData } = await supabase.from("graph_nodes").select("*");
          const { data: edgesData } = await supabase.from("graph_edges").select("*");
          const { data: conflictsData } = await supabase.from("conflicts").select("*");
          const { data: calendarData } = await supabase.from("calendar_events").select("*");
          const { data: followupsData } = await supabase.from("followups").select("*");

          // Map raw relative audio paths to temporary signed urls
          const meetingsWithSignedUrls = await Promise.all(
            (meetingsData || []).map(async (m) => {
              if (m.audio_url && !m.audio_url.startsWith("http")) {
                const { data: signedData } = await supabase.storage
                  .from("meeting-audio")
                  .createSignedUrl(m.audio_url, 3600);
                return { ...m, audio_url: signedData?.signedUrl || null };
              }
              return m;
            })
          );

          setMeetings(meetingsWithSignedUrls);
          setActionItems(actionItemsData || []);
          setDecisions(decisionsData || []);
          setNodes(nodesData || []);
          setEdges(edgesData || []);
          setConflicts(conflictsData || []);
          setCalendarEvents(calendarData || []);
          setFollowups(followupsData || []);
          
          if (user) {
            logAuditAction("Secure workspace dashboard loaded");
          }
        } catch (e) {
          console.error("Failed to load Supabase data, loading from local storage...", e);
          loadLocalStorageData();
        }
      } else {
        loadLocalStorageData();
      }
      setLoading(false);
    };

    loadData();
  }, [settings.useCloudMode, user]);

  const loadLocalStorageData = () => {
    const savedMeetings = localStorage.getItem("meetings");
    const savedActions = localStorage.getItem("action_items");
    const savedDecisions = localStorage.getItem("decisions");
    const savedNodes = localStorage.getItem("graph_nodes");
    const savedEdges = localStorage.getItem("graph_edges");
    const savedConflicts = localStorage.getItem("conflicts");
    const savedCalendar = localStorage.getItem("calendar_events");
    const savedFollowups = localStorage.getItem("followups");

    if (savedMeetings) {
      setMeetings(JSON.parse(savedMeetings));
      setActionItems(JSON.parse(savedActions || "[]"));
      setDecisions(JSON.parse(savedDecisions || "[]"));
      setNodes(JSON.parse(savedNodes || "[]"));
      setEdges(JSON.parse(savedEdges || "[]"));
      setConflicts(JSON.parse(savedConflicts || "[]"));
      setCalendarEvents(JSON.parse(savedCalendar || "[]"));
      setFollowups(JSON.parse(savedFollowups || "[]"));
    } else {
      // Seed with initial high-fidelity data
      localStorage.setItem("meetings", JSON.stringify(MOCK_MEETINGS));
      localStorage.setItem("action_items", JSON.stringify(MOCK_ACTION_ITEMS));
      localStorage.setItem("decisions", JSON.stringify(MOCK_DECISIONS));
      localStorage.setItem("graph_nodes", JSON.stringify(MOCK_GRAPH_NODES));
      localStorage.setItem("graph_edges", JSON.stringify(MOCK_GRAPH_EDGES));
      localStorage.setItem("conflicts", JSON.stringify(MOCK_CONFLICTS));
      localStorage.setItem("calendar_events", JSON.stringify(MOCK_CALENDAR_EVENTS));
      localStorage.setItem("followups", JSON.stringify(MOCK_FOLLOWUPS));

      setMeetings(MOCK_MEETINGS);
      setActionItems(MOCK_ACTION_ITEMS);
      setDecisions(MOCK_DECISIONS);
      setNodes(MOCK_GRAPH_NODES);
      setEdges(MOCK_GRAPH_EDGES);
      setConflicts(MOCK_CONFLICTS);
      setCalendarEvents(MOCK_CALENDAR_EVENTS);
      setFollowups(MOCK_FOLLOWUPS);
    }
  };

  const saveToLocalStorage = (newMeetings, newActions, newDecisions, newNodes, newEdges, newConflicts, newCalendar, newFollowups) => {
    localStorage.setItem("meetings", JSON.stringify(newMeetings));
    localStorage.setItem("action_items", JSON.stringify(newActions));
    localStorage.setItem("decisions", JSON.stringify(newDecisions));
    localStorage.setItem("graph_nodes", JSON.stringify(newNodes));
    localStorage.setItem("graph_edges", JSON.stringify(newEdges));
    localStorage.setItem("conflicts", JSON.stringify(newConflicts || conflicts));
    localStorage.setItem("calendar_events", JSON.stringify(newCalendar || calendarEvents));
    localStorage.setItem("followups", JSON.stringify(newFollowups || followups));
  };

  const addMeeting = async (title, date, audioFile, progressCallback, linkedCalendarEventId = null) => {
    try {
      checkRateLimit("upload", 2);
      progressCallback?.("Analyzing audio file details...", 10);
      
      // Call service to process mock or real meeting
      // Pass existing context so conflict detection can occur
      const result = await generateAISummaryAndDetails(
        title,
        date,
        audioFile,
        { ...settings, hasServerKey, existingDecisions: decisions, existingActionItems: actionItems },
        progressCallback
      );

      const { newMeeting, newActionItems, newDecisions, newGraphNodes, newGraphEdges, newConflicts } = result;

      // Link calendar event if ID is passed
      let updatedCalendarEvents = [...calendarEvents];
      if (linkedCalendarEventId || settings.useCloudMode) {
        const targetId = linkedCalendarEventId || (audioFile?.googleEventId);
        if (targetId) {
          if (settings.useCloudMode && supabase) {
            await supabase.from("calendar_events").update({ meeting_id: newMeeting.id, status: "Processed" }).eq("id", targetId);
          } else {
            updatedCalendarEvents = calendarEvents.map(evt => 
              evt.id === targetId || evt.google_event_id === targetId 
                ? { ...evt, meeting_id: newMeeting.id, status: "Processed" } 
                : evt
            );
          }
        }
      }

      if (settings.useCloudMode && supabase) {
        // Save conflicts to Supabase
        if (newConflicts && newConflicts.length > 0) {
          const conflictsToInsert = newConflicts.map(c => ({
            ...c,
            previous_meeting_id: c.previous_meeting_id || null,
            current_meeting_id: newMeeting.id,
            user_id: user?.id || null
          }));
          await supabase.from("conflicts").insert(conflictsToInsert);
        }

        // Reload Supabase data to refresh local state.
        const { data: m } = await supabase.from("meetings").select("*").order("date", { ascending: false });
        const { data: a } = await supabase.from("action_items").select("*");
        const { data: d } = await supabase.from("decisions").select("*");
        const { data: gn } = await supabase.from("graph_nodes").select("*");
        const { data: ge } = await supabase.from("graph_edges").select("*");
        const { data: c } = await supabase.from("conflicts").select("*");
        const { data: cal } = await supabase.from("calendar_events").select("*");
        const { data: f } = await supabase.from("followups").select("*");

        // Map reloaded meeting relative paths to signed URLs
        const meetingsWithSignedUrls = await Promise.all(
          (m || []).map(async (meeting) => {
            if (meeting.audio_url && !meeting.audio_url.startsWith("http")) {
              const { data: signedData } = await supabase.storage
                .from("meeting-audio")
                .createSignedUrl(meeting.audio_url, 3600);
              return { ...meeting, audio_url: signedData?.signedUrl || null };
            }
            return meeting;
          })
        );

        setMeetings(meetingsWithSignedUrls);
        setActionItems(a || []);
        setDecisions(d || []);
        setNodes(gn || []);
        setEdges(ge || []);
        setConflicts(c || []);
        setCalendarEvents(cal || []);
        setFollowups(f || []);
        
        logAuditAction("Meeting processed successfully", "meetings", newMeeting.id);
      } else {
        // Mock Save
        const updatedMeetings = [newMeeting, ...meetings];
        const updatedActions = [...actionItems, ...newActionItems];
        const updatedDecisions = [...decisions, ...newDecisions];
        const updatedNodes = [...nodes, ...newGraphNodes];
        const updatedEdges = [...edges, ...newGraphEdges];
        
        const preparedConflicts = (newConflicts || []).map((c, idx) => ({
          id: `c-${Date.now()}-${idx}`,
          ...c,
          previous_meeting_id: c.previous_meeting_id || null,
          current_meeting_id: newMeeting.id,
          status: "Still Open",
          created_at: new Date().toISOString()
        }));
        const updatedConflicts = [...conflicts, ...preparedConflicts];

        setMeetings(updatedMeetings);
        setActionItems(updatedActions);
        setDecisions(updatedDecisions);
        setNodes(updatedNodes);
        setEdges(updatedEdges);
        setConflicts(updatedConflicts);
        setCalendarEvents(updatedCalendarEvents);

        saveToLocalStorage(updatedMeetings, updatedActions, updatedDecisions, updatedNodes, updatedEdges, updatedConflicts, updatedCalendarEvents);
        
        logAuditAction("Mock meeting processed successfully", "meetings", newMeeting.id);
      }

      return { success: true, meetingId: newMeeting.id };
    } catch (error) {
      console.error(error);
      return { success: false, error: error.message };
    }
  };

  const updateActionItemStatus = async (itemId, newStatus) => {
    if (settings.useCloudMode && supabase) {
      try {
        const { error } = await supabase
          .from("action_items")
          .update({ status: newStatus })
          .eq("id", itemId);
        if (error) throw error;
        
        setActionItems(prev => prev.map(item => item.id === itemId ? { ...item, status: newStatus } : item));
      } catch (e) {
        console.error("Supabase update failed", e);
      }
    } else {
      const updatedActions = actionItems.map((item) =>
        item.id === itemId ? { ...item, status: newStatus } : item
      );
      setActionItems(updatedActions);
      
      // Update action item node label in graph
      const targetAction = actionItems.find(item => item.id === itemId);
      let updatedNodes = nodes;
      if (targetAction) {
        const nodeName = `node-t-${itemId.substr(0, 5)}`;
        updatedNodes = nodes.map(node => 
          node.id === nodeName || node.id === `node-t-${itemId}`
            ? { ...node, details: { ...node.details, status: newStatus } }
            : node
        );
        setNodes(updatedNodes);
      }

      saveToLocalStorage(meetings, updatedActions, decisions, updatedNodes, edges);
    }
  };

  const deleteMeeting = async (meetingId) => {
    if (settings.useCloudMode && supabase) {
      try {
        const { error } = await supabase.from("meetings").delete().eq("id", meetingId);
        if (error) throw error;
        
        // Reload all data
        const { data: m } = await supabase.from("meetings").select("*").order("date", { ascending: false });
        const { data: a } = await supabase.from("action_items").select("*");
        const { data: d } = await supabase.from("decisions").select("*");
        const { data: gn } = await supabase.from("graph_nodes").select("*");
        const { data: ge } = await supabase.from("graph_edges").select("*");
        const { data: c } = await supabase.from("conflicts").select("*");
        const { data: cal } = await supabase.from("calendar_events").select("*");
        const { data: f } = await supabase.from("followups").select("*");

        // Map reloaded meeting relative paths to signed URLs
        const meetingsWithSignedUrls = await Promise.all(
          (m || []).map(async (meeting) => {
            if (meeting.audio_url && !meeting.audio_url.startsWith("http")) {
              const { data: signedData } = await supabase.storage
                .from("meeting-audio")
                .createSignedUrl(meeting.audio_url, 3600);
              return { ...meeting, audio_url: signedData?.signedUrl || null };
            }
            return meeting;
          })
        );

        setMeetings(meetingsWithSignedUrls);
        setActionItems(a || []);
        setDecisions(d || []);
        setNodes(gn || []);
        setEdges(ge || []);
        setConflicts(c || []);
        setCalendarEvents(cal || []);
        setFollowups(f || []);
        
        logAuditAction("Meeting deleted", "meetings", meetingId);
      } catch (e) {
        console.error("Supabase delete failed", e);
      }
    } else {
      const updatedMeetings = meetings.filter(m => m.id !== meetingId);
      const updatedActions = actionItems.filter(a => a.meeting_id !== meetingId);
      const updatedDecisions = decisions.filter(d => d.meeting_id !== meetingId);
      
      // Clean up graph nodes & edges associated with this meeting
      const nodeMeetingId = `node-m-${meetingId.substr(0, 5)}`;
      const updatedNodes = nodes.filter(n => 
        n.id !== `node-m-${meetingId}` && 
        n.id !== nodeMeetingId &&
        n.id !== `node-d-${meetingId}` &&
        !(n.type === "Task" && updatedActions.every(a => `node-t-${a.id}` !== n.id && `node-t-${a.id.substr(0, 5)}` !== n.id))
      );

      const remainingNodeIds = new Set(updatedNodes.map(n => n.id));
      const updatedEdges = edges.filter(e => 
        remainingNodeIds.has(e.source) && remainingNodeIds.has(e.target)
      );

      setMeetings(updatedMeetings);
      setActionItems(updatedActions);
      setDecisions(updatedDecisions);
      setNodes(updatedNodes);
      setEdges(updatedEdges);

      saveToLocalStorage(updatedMeetings, updatedActions, updatedDecisions, updatedNodes, updatedEdges);
      
      logAuditAction("Mock meeting deleted", "meetings", meetingId);
    }
  };

  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem("memora_settings", JSON.stringify(newSettings));
  };

  const updateConflictStatus = async (conflictId, newStatus) => {
    if (settings.useCloudMode && supabase) {
      try {
        const { error } = await supabase
          .from("conflicts")
          .update({ status: newStatus })
          .eq("id", conflictId);
        if (error) throw error;
        
        setConflicts(prev => prev.map(c => c.id === conflictId ? { ...c, status: newStatus } : c));
      } catch (e) {
        console.error("Supabase conflict update failed", e);
      }
    } else {
      const updatedConflicts = conflicts.map(c => c.id === conflictId ? { ...c, status: newStatus } : c);
      setConflicts(updatedConflicts);
      saveToLocalStorage(meetings, actionItems, decisions, nodes, edges, updatedConflicts);
    }
  };

  const updateCalendarEvent = async (eventId, eventData) => {
    if (settings.useCloudMode && supabase) {
      try {
        const { error } = await supabase
          .from("calendar_events")
          .update(eventData)
          .eq("id", eventId);
        if (error) throw error;
        
        setCalendarEvents(prev => prev.map(e => e.id === eventId ? { ...e, ...eventData } : e));
      } catch (e) {
        console.error("Supabase calendar event update failed", e);
      }
    } else {
      const updatedCalendar = calendarEvents.map(e => e.id === eventId ? { ...e, ...eventData } : e);
      setCalendarEvents(updatedCalendar);
      saveToLocalStorage(meetings, actionItems, decisions, nodes, edges, conflicts, updatedCalendar);
    }
  };

  const addCalendarEvent = async (eventData) => {
    const newEvent = {
      id: "cal-" + Math.random().toString(36).substr(2, 9),
      ...eventData,
      status: eventData.status || "Pending",
      user_id: user?.id || null
    };

    if (settings.useCloudMode && supabase) {
      try {
        const { error } = await supabase.from("calendar_events").insert(newEvent);
        if (error) throw error;
        setCalendarEvents(prev => [newEvent, ...prev]);
        logAuditAction("Calendar event scheduled", "calendar_events", newEvent.id);
      } catch (e) {
        console.error("Supabase calendar event insert failed", e);
      }
    } else {
      const updatedCalendar = [newEvent, ...calendarEvents];
      setCalendarEvents(updatedCalendar);
      saveToLocalStorage(meetings, actionItems, decisions, nodes, edges, conflicts, updatedCalendar);
      logAuditAction("Mock calendar event scheduled", "calendar_events", newEvent.id);
    }
  };

  const saveFollowup = async (meetingId, subject, content) => {
    try {
      checkRateLimit("followup", 3);
      const existing = followups.find(f => f.meeting_id === meetingId);
      const newFollowup = {
        id: existing ? existing.id : "f-" + Math.random().toString(36).substr(2, 9),
        meeting_id: meetingId,
        subject,
        content,
        created_at: new Date().toISOString()
      };

      if (settings.useCloudMode && supabase) {
        try {
          if (existing) {
            await supabase.from("followups").update({ subject, content }).eq("id", existing.id);
          } else {
            await supabase.from("followups").insert(newFollowup);
          }
          setFollowups(prev => {
            if (existing) return prev.map(f => f.id === existing.id ? newFollowup : f);
            return [newFollowup, ...prev];
          });
          logAuditAction("Follow-up draft updated", "followups", meetingId);
        } catch (e) {
          console.error("Supabase followup save failed", e);
        }
      } else {
        let updatedFollowups;
        if (existing) {
          updatedFollowups = followups.map(f => f.id === existing.id ? newFollowup : f);
        } else {
          updatedFollowups = [newFollowup, ...followups];
        }
        setFollowups(updatedFollowups);
        saveToLocalStorage(meetings, actionItems, decisions, nodes, edges, conflicts, calendarEvents, updatedFollowups);
        logAuditAction("Mock follow-up draft updated", "followups", meetingId);
      }
    } catch (e) {
      console.error("Follow-up save rate limited or failed", e);
      throw e;
    }
  };

  const disconnectCalendar = async () => {
    if (settings.useCloudMode && supabase) {
      try {
        const { error } = await supabase.from("calendar_events").delete().eq("status", "Pending");
        if (error) throw error;
        const { data: cal } = await supabase.from("calendar_events").select("*");
        setCalendarEvents(cal || []);
        logAuditAction("Calendar integration disconnected");
      } catch (e) {
        console.error("Supabase calendar disconnect failed", e);
      }
    } else {
      const updatedCalendar = calendarEvents.filter(e => e.status !== "Pending");
      setCalendarEvents(updatedCalendar);
      saveToLocalStorage(meetings, actionItems, decisions, nodes, edges, conflicts, updatedCalendar);
      logAuditAction("Mock calendar integration disconnected");
    }
  };

  const askAISearch = async (query) => {
    checkRateLimit("search", 5);
    logAuditAction("AI Search executed", "queries", query);
    return await searchMeetingsRAG(query, meetings, { ...settings, hasServerKey, decisions, conflicts, calendarEvents });
  };

  const value = {
    meetings,
    actionItems,
    decisions,
    nodes,
    edges,
    conflicts,
    calendarEvents,
    followups,
    loading,
    settings,
    hasServerKey,
    saveSettings,
    addMeeting,
    updateActionItemStatus,
    deleteMeeting,
    updateConflictStatus,
    updateCalendarEvent,
    addCalendarEvent,
    saveFollowup,
    disconnectCalendar,
    askAISearch
  };

  return <MeetingContext.Provider value={value}>{children}</MeetingContext.Provider>;
};
