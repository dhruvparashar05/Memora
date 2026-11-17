import React, { useState, useEffect, useCallback, useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType
} from "reactflow";
import "reactflow/dist/style.css";
import { useMeetings } from "../context/MeetingContext";
import { getLayoutedElements } from "../utils/graphLayout";
import { motion, AnimatePresence } from "framer-motion";
import { Handle, Position } from "reactflow";
import {
  User,
  Video,
  AlertCircle,
  Briefcase,
  CheckSquare,
  Search,
  X,
  Maximize2,
  Calendar,
  Sparkles,
  Link as LinkIcon
} from "lucide-react";
import { Link } from "react-router-dom";

// Custom node styling mapping
const NODE_CONFIG = {
  Person: { icon: User, border: "border-cyan-500/20", glow: "shadow-cyan-500/5", iconColor: "text-cyan-400" },
  Meeting: { icon: Video, border: "border-indigo-500/20", glow: "shadow-indigo-500/5", iconColor: "text-indigo-400" },
  Decision: { icon: AlertCircle, border: "border-emerald-500/20", glow: "shadow-emerald-500/5", iconColor: "text-emerald-400" },
  Project: { icon: Briefcase, border: "border-purple-500/20", glow: "shadow-purple-500/5", iconColor: "text-purple-400" },
  Task: { icon: CheckSquare, border: "border-amber-500/20", glow: "shadow-amber-500/5", iconColor: "text-amber-400" }
};

// React Flow Custom Node Component
const CustomNode = ({ data, selected }) => {
  const config = NODE_CONFIG[data.type] || NODE_CONFIG.Meeting;
  const Icon = config.icon;
  
  return (
    <div
      className={`glassmorphism-card border px-4 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center gap-3 w-52 shadow-md transition-all ${config.border} ${config.glow} ${
        selected ? "ring-2 ring-indigo-500 border-indigo-400" : ""
      }`}
    >
      <Handle type="target" position={Position.Left} className="w-1.5 h-1.5 bg-gray-600 border-none" />
      <div className={`p-1.5 rounded-lg bg-white/[0.02] border border-white/5 shrink-0`}>
        <Icon className={`h-4 w-4 ${config.iconColor}`} />
      </div>
      <div className="overflow-hidden leading-tight flex-1">
        <span className="block truncate text-white text-[11px] font-bold">{data.label}</span>
        <span className="block text-[8px] text-gray-500 uppercase tracking-widest mt-0.5">{data.type}</span>
      </div>
      <Handle type="source" position={Position.Right} className="w-1.5 h-1.5 bg-gray-600 border-none" />
    </div>
  );
};

const KnowledgeGraph = () => {
  const { nodes: contextNodes, edges: contextEdges, meetings, actionItems, decisions, conflicts } = useMeetings();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  const [selectedNode, setSelectedNode] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDrawer, setShowDrawer] = useState(false);

  // Layout calculations on load/update
  useEffect(() => {
    if (contextNodes.length > 0) {
      // Color-code and layout the items
      const formattedNodes = contextNodes.map(node => ({
        ...node,
        type: node.type // React Flow matches node.type to nodeTypes registration
      }));

      // Add SVG arrow markers and animation configs to edges
      const formattedEdges = contextEdges.map(edge => ({
        ...edge,
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "rgba(255,255,255,0.15)",
          width: 15,
          height: 15
        }
      }));

      const layouted = getLayoutedElements(formattedNodes, formattedEdges);
      setNodes(layouted.nodes);
      setEdges(layouted.edges);
    } else {
      setNodes([]);
      setEdges([]);
    }
  }, [contextNodes, contextEdges, setNodes, setEdges]);

  // Register Custom Node types inside React Flow config
  const nodeTypes = useMemo(() => ({
    Person: CustomNode,
    Meeting: CustomNode,
    Decision: CustomNode,
    Project: CustomNode,
    Task: CustomNode
  }), []);

  // Node Selection Action
  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setShowDrawer(true);
  }, []);

  // Search filter
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (term.trim() === "") {
      // Reset highlights
      setNodes(prev => prev.map(n => ({ ...n, selected: false })));
      return;
    }

    const lowerTerm = term.toLowerCase();
    const updatedNodes = nodes.map(n => {
      const isMatch = n.data.label.toLowerCase().includes(lowerTerm) || n.data.type.toLowerCase().includes(lowerTerm);
      return {
        ...n,
        selected: isMatch
      };
    });

    setNodes(updatedNodes);
  };

  // Compile relations details for Drawer
  const nodeDetailsData = useMemo(() => {
    if (!selectedNode) return null;
    const { type, label, details } = selectedNode.data;
    
    const related = {
      tasks: [],
      meetings: [],
      decisions: [],
      people: []
    };

    const nodeId = selectedNode.id;

    // Filter associations based on edges
    contextEdges.forEach(edge => {
      if (edge.source === nodeId || edge.target === nodeId) {
        const targetId = edge.source === nodeId ? edge.target : edge.source;
        const matchingNode = contextNodes.find(n => n.id === targetId);
        
        if (matchingNode) {
          if (matchingNode.type === "Task") related.tasks.push(matchingNode.label);
          if (matchingNode.type === "Meeting") related.meetings.push({ id: matchingNode.id.replace("node-m-", ""), label: matchingNode.label });
          if (matchingNode.type === "Decision") related.decisions.push(matchingNode.label);
          if (matchingNode.type === "Person") related.people.push(matchingNode.label);
        }
      }
    });

    let projectStats = null;
    if (type === "Project") {
      // Find connected nodes
      const connectedNodeIds = new Set();
      contextEdges.forEach(edge => {
        if (edge.source === nodeId) connectedNodeIds.add(edge.target);
        if (edge.target === nodeId) connectedNodeIds.add(edge.source);
      });

      const meetingsList = contextNodes.filter(n => n.type === "Meeting" && connectedNodeIds.has(n.id));
      const mtgIds = new Set(meetingsList.map(m => m.id.replace("node-m-", "")));

      const tasksCount = actionItems.filter(t => mtgIds.has(t.meeting_id) || connectedNodeIds.has(`node-t-${t.id}`)).length;
      const decisionsCount = decisions.filter(d => mtgIds.has(d.meeting_id) || d.project_id === nodeId || d.project_id === label).length;
      const conflictsCount = conflicts.filter(c => c.status === "Still Open" && (mtgIds.has(c.previous_meeting_id) || mtgIds.has(c.current_meeting_id))).length;

      // Extract people count
      const peopleList = new Set();
      contextEdges.forEach(edge => {
        if (connectedNodeIds.has(edge.source)) {
          const match = contextNodes.find(n => n.id === edge.target && n.type === "Person");
          if (match) peopleList.add(match.label);
        }
        if (connectedNodeIds.has(edge.target)) {
          const match = contextNodes.find(n => n.id === edge.source && n.type === "Person");
          if (match) peopleList.add(match.label);
        }
      });

      projectStats = {
        meetings: meetingsList.length,
        decisions: decisionsCount,
        tasks: tasksCount,
        people: peopleList.size,
        conflicts: conflictsCount
      };
    }

    return {
      type,
      label,
      details,
      related,
      projectStats
    };
  }, [selectedNode, contextEdges, contextNodes, actionItems, decisions, conflicts]);

  return (
    <div className="h-[calc(100vh-140px)] w-full border border-white/5 rounded-2xl bg-[#030303] overflow-hidden relative select-none">
      
      {/* Node Search Bar */}
      {nodes.length > 0 && (
        <div className="absolute top-4 left-4 z-20 flex gap-2 w-full max-w-xs">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full bg-black/70 border border-white/5 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 backdrop-blur-md"
            />
          </div>
        </div>
      )}

      {/* React Flow Canvas */}
      <div className="h-full w-full">
        {nodes.length > 0 ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.2}
            maxZoom={1.5}
          >
            <Background color="rgba(255,255,255,0.03)" gap={20} size={1} />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={() => "rgba(255,255,255,0.03)"}
              maskColor="rgba(0,0,0,0.6)"
              className="!border-white/5 !bg-black/60 rounded-xl overflow-hidden backdrop-blur-md"
            />
          </ReactFlow>
        ) : (
          <div className="flex flex-col h-full w-full items-center justify-center text-center p-8">
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">No meeting knowledge yet</h3>
            <p className="text-xs text-gray-500 max-w-md mb-5 leading-relaxed">
              Upload your first meeting to build your organizational memory.
            </p>
            <Link
              to="/app/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg"
            >
              Upload Meeting
            </Link>
          </div>
        )}
      </div>

      {/* Node Details Slide Drawer */}
      <AnimatePresence>
        {showDrawer && nodeDetailsData && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute right-0 top-0 bottom-0 w-80 border-l border-white/5 bg-[#08080c]/95 backdrop-blur-md z-30 p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-6">
              {/* Drawer Title Section */}
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">
                    {nodeDetailsData.type} Node Details
                  </span>
                  <h3 className="text-base font-bold text-white mt-1 leading-tight">{nodeDetailsData.label}</h3>
                </div>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-lg text-gray-500 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Specific Details */}
              <div className="space-y-4">
                {nodeDetailsData.type === "Person" && (
                  <div className="space-y-1.5 bg-white/[0.01] border border-white/5 rounded-xl p-3.5">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Staff Role</span>
                    <span className="text-xs text-white font-semibold">{nodeDetailsData.details?.role || "Staff Member"}</span>
                  </div>
                )}
                {nodeDetailsData.type === "Project" && (
                  <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-xl p-4 text-xs font-semibold">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-indigo-500/5 rounded-xl border border-white/5">
                        <span className="text-[9px] text-gray-500 uppercase font-bold block">Meetings</span>
                        <p className="text-sm font-extrabold text-white mt-0.5">{nodeDetailsData.projectStats.meetings}</p>
                      </div>
                      <div className="p-3 bg-emerald-500/5 rounded-xl border border-white/5">
                        <span className="text-[9px] text-gray-500 uppercase font-bold block">Decisions</span>
                        <p className="text-sm font-extrabold text-white mt-0.5">{nodeDetailsData.projectStats.decisions}</p>
                      </div>
                      <div className="p-3 bg-amber-500/5 rounded-xl border border-white/5">
                        <span className="text-[9px] text-gray-500 uppercase font-bold block">Tasks</span>
                        <p className="text-sm font-extrabold text-white mt-0.5">{nodeDetailsData.projectStats.tasks}</p>
                      </div>
                      <div className="p-3 bg-cyan-500/5 rounded-xl border border-white/5">
                        <span className="text-[9px] text-gray-500 uppercase font-bold block">People</span>
                        <p className="text-sm font-extrabold text-white mt-0.5">{nodeDetailsData.projectStats.people}</p>
                      </div>
                    </div>
                    <div className="border-t border-white/5 pt-3 mt-1 flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase">
                      <span>Timeline Status:</span>
                      <span className="text-indigo-400 font-bold">Available</span>
                    </div>
                    {nodeDetailsData.projectStats.conflicts > 0 && (
                      <div className="flex justify-between items-center text-[10px] text-red-400 font-bold uppercase">
                        <span>Open Contradictions:</span>
                        <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20">{nodeDetailsData.projectStats.conflicts} Detected</span>
                      </div>
                    )}
                  </div>
                )}
                {nodeDetailsData.type === "Meeting" && (
                  <div className="space-y-1.5 bg-white/[0.01] border border-white/5 rounded-xl p-3.5">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Date Conducted
                    </span>
                    <span className="text-xs text-white font-semibold">{nodeDetailsData.details?.date || "N/A"}</span>
                  </div>
                )}
                {nodeDetailsData.type === "Decision" && (
                  <div className="space-y-1.5 bg-white/[0.01] border border-white/5 rounded-xl p-3.5">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Decision Brief</span>
                    <span className="text-xs text-white font-semibold leading-relaxed block">{nodeDetailsData.details?.decision}</span>
                  </div>
                )}
                {nodeDetailsData.type === "Task" && (
                  <div className="space-y-3 bg-white/[0.01] border border-white/5 rounded-xl p-3.5 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Assignee</span>
                      <span className="text-white font-semibold">{nodeDetailsData.details?.assignee || "Unassigned"}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Milestone Status</span>
                      <span className="text-white font-semibold">{nodeDetailsData.details?.status || "Pending"}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Edge Relationships */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Connection Networks</span>
                
                {/* Related Meetings */}
                {nodeDetailsData.related.meetings.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Associated Meetings</span>
                    <div className="space-y-1.5">
                      {nodeDetailsData.related.meetings.map((m, idx) => (
                        <Link
                          key={idx}
                          to={`/app/meetings/${m.id}`}
                          className="flex items-center justify-between p-2.5 rounded-lg border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] text-xs text-indigo-400 font-semibold"
                        >
                          <span className="truncate pr-2">{m.label}</span>
                          <Maximize2 className="h-3 w-3 shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Related Tasks */}
                {nodeDetailsData.related.tasks.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Linked Tasks</span>
                    <div className="space-y-1.5">
                      {nodeDetailsData.related.tasks.map((t, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-white/5 bg-white/[0.01] text-xs text-gray-400">
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Related Decisions */}
                {nodeDetailsData.related.decisions.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Decisions Made</span>
                    <div className="space-y-1.5">
                      {nodeDetailsData.related.decisions.map((d, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-emerald-500/10 bg-emerald-500/[0.01] text-xs text-emerald-400 leading-relaxed">
                          {d}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Related People */}
                {nodeDetailsData.related.people.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider block">Attendees / Owners</span>
                    <div className="space-y-1.5">
                      {nodeDetailsData.related.people.map((p, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-white/5 bg-white/[0.01] text-xs text-white">
                          {p}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions Footer */}
            {nodeDetailsData.type === "Meeting" && (
              <div className="border-t border-white/5 pt-4">
                <Link
                  to={`/app/meetings/${selectedNode.id.replace("node-m-", "")}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-xs font-semibold text-white transition-all shadow-md"
                >
                  <Sparkles className="h-4 w-4" /> Open Meeting Intelligence
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default KnowledgeGraph;
