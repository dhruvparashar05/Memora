import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "./AuthContext";
import { processMeetingPipeline, searchMeetingsRAG } from "../services/meetingService";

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

  // Dynamic user workspace configuration
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("memora_settings");
    const parsed = saved ? JSON.parse(saved) : {};
    const hasSupabase = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

    return {
      appearance: parsed.appearance || "dark",
      aiPreferences: parsed.aiPreferences || {
        summaryLength: "medium",
        autoGenerateActionItems: true,
        defaultLanguage: "en"
      },
      workspace: parsed.workspace || {
        teamName: "My Workspace",
        members: []
      },
      notifications: parsed.notifications || {
        emailNotifications: true,
        meetingCompletionAlerts: true,
        weeklyReports: false
      },
      security: parsed.security || {
        twoFactorEnabled: false
      },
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

  // Sync workspace owner with authenticated user
  useEffect(() => {
    if (user) {
      setSettings(prev => ({
        ...prev,
        workspace: {
          teamName: prev.workspace.teamName || "My Workspace",
          members: prev.workspace.members.length > 0 ? prev.workspace.members : [
            {
              name: user.user_metadata?.name || user.email.split("@")[0],
              email: user.email,
              role: "Owner"
            }
          ]
        }
      }));
    }
  }, [user]);

  // Handle theme synchronization
  useEffect(() => {
    const root = window.document.documentElement;
    const theme = settings.appearance || "dark";
    if (theme === "system") {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (systemDark) root.classList.add("dark");
      else root.classList.remove("dark");
    } else if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings.appearance]);

  // Storage partition helpers for local per-user sandboxing
  const getUserStorageKey = useCallback((entity) => {
    const uId = user ? user.id : "guest";
    return `memora_${uId}_${entity}`;
  }, [user]);

  const saveUserLocalData = useCallback((newMeetings, newActions, newDecisions, newNodes, newEdges, newConflicts, newCalendar, newFollowups) => {
    if (!user) return;
    localStorage.setItem(getUserStorageKey("meetings"), JSON.stringify(newMeetings));
    localStorage.setItem(getUserStorageKey("action_items"), JSON.stringify(newActions));
    localStorage.setItem(getUserStorageKey("decisions"), JSON.stringify(newDecisions));
    localStorage.setItem(getUserStorageKey("nodes"), JSON.stringify(newNodes));
    localStorage.setItem(getUserStorageKey("edges"), JSON.stringify(newEdges));
    localStorage.setItem(getUserStorageKey("conflicts"), JSON.stringify(newConflicts || conflicts));
    localStorage.setItem(getUserStorageKey("calendar"), JSON.stringify(newCalendar || calendarEvents));
    localStorage.setItem(getUserStorageKey("followups"), JSON.stringify(newFollowups || followups));
  }, [user, getUserStorageKey, conflicts, calendarEvents, followups]);

  // Load User Data: Cloud Mode or Partitioned Local Mode
  useEffect(() => {
    const loadUserData = async () => {
      setLoading(true);

      if (!user) {
        // No user authenticated: clean empty state
        setMeetings([]);
        setActionItems([]);
        setDecisions([]);
        setNodes([]);
        setEdges([]);
        setConflicts([]);
        setCalendarEvents([]);
        setFollowups([]);
        setLoading(false);
        return;
      }

      if (settings.useCloudMode && supabase) {
        try {
          // Fetch authenticated user's meetings
          const { data: meetingsData, error: mErr } = await supabase
            .from("meetings")
            .select("*")
            .eq("user_id", user.id)
            .order("date", { ascending: false });

          if (mErr) throw mErr;
          const userMeetings = meetingsData || [];
          const meetingIds = userMeetings.map(m => m.id);

          let userActions = [];
          let userDecisions = [];
          let userNodes = [];
          let userEdges = [];
          let userFollowups = [];

          if (meetingIds.length > 0) {
            const { data: aData } = await supabase.from("action_items").select("*").in("meeting_id", meetingIds);
            const { data: dData } = await supabase.from("decisions").select("*").in("meeting_id", meetingIds);
            const { data: gnData } = await supabase.from("graph_nodes").select("*").in("meeting_id", meetingIds);
            const { data: geData } = await supabase.from("graph_edges").select("*");
            const { data: fData } = await supabase.from("followups").select("*").in("meeting_id", meetingIds);

            userActions = aData || [];
            userDecisions = dData || [];
            userNodes = gnData || [];
            userEdges = geData || [];
            userFollowups = fData || [];
          }

          const { data: conflictsData } = await supabase.from("conflicts").select("*").eq("user_id", user.id);
          const { data: calendarData } = await supabase.from("calendar_events").select("*").eq("user_id", user.id);

          // Sign private audio urls
          const meetingsWithSignedUrls = await Promise.all(
            userMeetings.map(async (m) => {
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
          setActionItems(userActions);
          setDecisions(userDecisions);
          setNodes(userNodes);
          setEdges(userEdges);
          setConflicts(conflictsData || []);
          setCalendarEvents(calendarData || []);
          setFollowups(userFollowups);
        } catch (err) {
          console.warn("Cloud load failed, falling back to local partitioned store:", err);
          loadFromLocalPartition();
        }
      } else {
        loadFromLocalPartition();
      }
      setLoading(false);
    };

    const loadFromLocalPartition = () => {
      if (!user) return;
      const sMeetings = localStorage.getItem(getUserStorageKey("meetings"));
      const sActions = localStorage.getItem(getUserStorageKey("action_items"));
      const sDecisions = localStorage.getItem(getUserStorageKey("decisions"));
      const sNodes = localStorage.getItem(getUserStorageKey("nodes"));
      const sEdges = localStorage.getItem(getUserStorageKey("edges"));
      const sConflicts = localStorage.getItem(getUserStorageKey("conflicts"));
      const sCalendar = localStorage.getItem(getUserStorageKey("calendar"));
      const sFollowups = localStorage.getItem(getUserStorageKey("followups"));

      setMeetings(sMeetings ? JSON.parse(sMeetings) : []);
      setActionItems(sActions ? JSON.parse(sActions) : []);
      setDecisions(sDecisions ? JSON.parse(sDecisions) : []);
      setNodes(sNodes ? JSON.parse(sNodes) : []);
      setEdges(sEdges ? JSON.parse(sEdges) : []);
      setConflicts(sConflicts ? JSON.parse(sConflicts) : []);
      setCalendarEvents(sCalendar ? JSON.parse(sCalendar) : []);
      setFollowups(sFollowups ? JSON.parse(sFollowups) : []);
    };

    loadUserData();
  }, [user, settings.useCloudMode, getUserStorageKey]);

  /**
   * Upload and process a new meeting through the complete pipeline
   */
  const addMeeting = async (title, date, file, progressCallback, linkedCalendarEventId = null) => {
    if (!user) {
      throw new Error("You must be logged in to upload meetings.");
    }

    try {
      progressCallback?.("Initiating meeting ingestion...", 5);

      const result = await processMeetingPipeline(
        title,
        date,
        file,
        {
          ...settings,
          hasServerKey,
          existingDecisions: decisions,
          existingActionItems: actionItems,
          existingNodes: nodes,
          existingEdges: edges,
          existingMeetings: meetings,
          userId: user.id
        },
        progressCallback
      );

      const { newMeeting, newActionItems, newDecisions, newGraphNodes, newGraphEdges, newConflicts } = result;

      // Update decision statuses if any were superseded
      const updatedExistingDecisions = decisions.map(d => {
        const matchNew = newDecisions.find(nd => nd.previous_decision_id === d.id);
        if (matchNew && matchNew.evolution_type === "SUPERSEDES") {
          return { ...d, status: "Superseded" };
        }
        return d;
      });

      // Assemble new state collections
      const updatedMeetings = [newMeeting, ...meetings];
      const updatedActions = [...newActionItems, ...actionItems];
      const updatedDecisions = [...newDecisions, ...updatedExistingDecisions];

      // Merge graph nodes without duplicates
      const nodeMap = new Map();
      nodes.forEach(n => nodeMap.set(n.id, n));
      newGraphNodes.forEach(n => nodeMap.set(n.id, n));
      const updatedNodes = Array.from(nodeMap.values());

      // Merge graph edges without duplicates
      const edgeMap = new Map();
      edges.forEach(e => edgeMap.set(e.id, e));
      newGraphEdges.forEach(e => edgeMap.set(e.id, e));
      const updatedEdges = Array.from(edgeMap.values());

      const updatedConflicts = [...(newConflicts || []), ...conflicts];

      // Link calendar event if requested
      let updatedCalendar = [...calendarEvents];
      if (linkedCalendarEventId) {
        updatedCalendar = calendarEvents.map(evt =>
          evt.id === linkedCalendarEventId || evt.google_event_id === linkedCalendarEventId
            ? { ...evt, meeting_id: newMeeting.id, status: "Processed" }
            : evt
        );
      }

      // Update React State
      setMeetings(updatedMeetings);
      setActionItems(updatedActions);
      setDecisions(updatedDecisions);
      setNodes(updatedNodes);
      setEdges(updatedEdges);
      setConflicts(updatedConflicts);
      setCalendarEvents(updatedCalendar);

      // Persist to user's storage partition
      saveUserLocalData(
        updatedMeetings,
        updatedActions,
        updatedDecisions,
        updatedNodes,
        updatedEdges,
        updatedConflicts,
        updatedCalendar,
        followups
      );

      return { success: true, meetingId: newMeeting.id };
    } catch (err) {
      console.error("Meeting processing error:", err);
      return { success: false, error: err.message };
    }
  };

  const updateActionItemStatus = async (itemId, newStatus) => {
    if (settings.useCloudMode && supabase) {
      try {
        await supabase.from("action_items").update({ status: newStatus }).eq("id", itemId);
      } catch (e) {
        console.error("Supabase action update error:", e);
      }
    }

    const updatedActions = actionItems.map(item =>
      item.id === itemId ? { ...item, status: newStatus } : item
    );
    setActionItems(updatedActions);

    // Update node details in knowledge graph
    const updatedNodes = nodes.map(node =>
      node.id === `node-t-${itemId}` || node.id.includes(itemId)
        ? { ...node, details: { ...node.details, status: newStatus } }
        : node
    );
    setNodes(updatedNodes);

    saveUserLocalData(meetings, updatedActions, decisions, updatedNodes, edges, conflicts, calendarEvents, followups);
  };

  const deleteMeeting = async (meetingId) => {
    if (settings.useCloudMode && supabase) {
      try {
        await supabase.from("meetings").delete().eq("id", meetingId);
      } catch (e) {
        console.error("Supabase meeting delete error:", e);
      }
    }

    const updatedMeetings = meetings.filter(m => m.id !== meetingId);
    const updatedActions = actionItems.filter(a => a.meeting_id !== meetingId);
    const updatedDecisions = decisions.filter(d => d.meeting_id !== meetingId);
    const updatedConflicts = conflicts.filter(c => c.current_meeting_id !== meetingId && c.previous_meeting_id !== meetingId);
    const updatedFollowups = followups.filter(f => f.meeting_id !== meetingId);

    const mNodeId = `node-m-${meetingId}`;
    const updatedNodes = nodes.filter(n => n.meeting_id !== meetingId && n.id !== mNodeId);
    const nodeIds = new Set(updatedNodes.map(n => n.id));
    const updatedEdges = edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));

    setMeetings(updatedMeetings);
    setActionItems(updatedActions);
    setDecisions(updatedDecisions);
    setConflicts(updatedConflicts);
    setFollowups(updatedFollowups);
    setNodes(updatedNodes);
    setEdges(updatedEdges);

    saveUserLocalData(updatedMeetings, updatedActions, updatedDecisions, updatedNodes, updatedEdges, updatedConflicts, calendarEvents, updatedFollowups);
  };

  const updateConflictStatus = async (conflictId, newStatus) => {
    if (settings.useCloudMode && supabase) {
      try {
        await supabase.from("conflicts").update({ status: newStatus }).eq("id", conflictId);
      } catch (e) {
        console.error("Supabase conflict update error:", e);
      }
    }

    const updatedConflicts = conflicts.map(c =>
      c.id === conflictId ? { ...c, status: newStatus } : c
    );
    setConflicts(updatedConflicts);
    saveUserLocalData(meetings, actionItems, decisions, nodes, edges, updatedConflicts, calendarEvents, followups);
  };

  const updateCalendarEvent = async (eventId, eventData) => {
    if (settings.useCloudMode && supabase) {
      try {
        await supabase.from("calendar_events").update(eventData).eq("id", eventId);
      } catch (e) {
        console.error("Supabase calendar update error:", e);
      }
    }

    const updatedCalendar = calendarEvents.map(e => e.id === eventId ? { ...e, ...eventData } : e);
    setCalendarEvents(updatedCalendar);
    saveUserLocalData(meetings, actionItems, decisions, nodes, edges, conflicts, updatedCalendar, followups);
  };

  const addCalendarEvent = async (eventData) => {
    const newEvent = {
      id: "cal-" + Date.now(),
      user_id: user?.id || null,
      ...eventData,
      status: eventData.status || "Pending"
    };

    if (settings.useCloudMode && supabase) {
      try {
        await supabase.from("calendar_events").insert(newEvent);
      } catch (e) {
        console.error("Supabase calendar insert error:", e);
      }
    }

    const updatedCalendar = [newEvent, ...calendarEvents];
    setCalendarEvents(updatedCalendar);
    saveUserLocalData(meetings, actionItems, decisions, nodes, edges, conflicts, updatedCalendar, followups);
  };

  const disconnectCalendar = async () => {
    if (settings.useCloudMode && supabase && user) {
      try {
        await supabase.from("calendar_events").delete().eq("user_id", user.id).eq("status", "Pending");
      } catch (e) {
        console.error("Supabase calendar disconnect error:", e);
      }
    }

    const updatedCalendar = calendarEvents.filter(e => e.status !== "Pending");
    setCalendarEvents(updatedCalendar);
    saveUserLocalData(meetings, actionItems, decisions, nodes, edges, conflicts, updatedCalendar, followups);
  };

  const saveFollowup = async (meetingId, subject, content) => {
    const existing = followups.find(f => f.meeting_id === meetingId);
    const newFollowup = {
      id: existing ? existing.id : "f-" + Date.now(),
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
      } catch (e) {
        console.error("Supabase followup error:", e);
      }
    }

    const updatedFollowups = existing
      ? followups.map(f => f.id === existing.id ? newFollowup : f)
      : [newFollowup, ...followups];

    setFollowups(updatedFollowups);
    saveUserLocalData(meetings, actionItems, decisions, nodes, edges, conflicts, calendarEvents, updatedFollowups);
  };

  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem("memora_settings", JSON.stringify(newSettings));
  };

  const askAISearch = async (query) => {
    return await searchMeetingsRAG(query, meetings, {
      ...settings,
      hasServerKey,
      decisions,
      conflicts,
      calendarEvents
    });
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
