import React, { useState, useRef, useEffect } from "react";
import { useMeetings } from "../context/MeetingContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  Send,
  MessageSquare,
  FileText,
  Calendar,
  Zap,
  ArrowUpRight,
  BookOpen
} from "lucide-react";

const parseInlineStyles = (lineText) => {
  if (!lineText) return "";
  
  // Match **bold** and *italic*
  const regex = /(\*\*.*?\*\*|\*.*?\*)/g;
  const tokens = lineText.split(regex);

  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return <strong key={i} className="font-bold text-white">{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return <em key={i} className="italic text-gray-300">{token.slice(1, -1)}</em>;
    }
    return token;
  });
};

const SUGGESTED_QUERIES = [
  "Who was assigned deployment tasks?",
  "What decisions were made about Project Alpha?",
  "What deadlines were discussed this month?",
  "Summarize all marketing discussions.",
  "What action items are still pending?"
];

const AISearch = () => {
  const { askAISearch } = useMeetings();
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, isSearching]);

  const handleSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const userMsg = { role: "user", text: searchQuery };
    setConversations((prev) => [...prev, userMsg]);
    setQuery("");

    try {
      const result = await askAISearch(searchQuery);
      
      const aiMsg = {
        role: "ai",
        answer: result.answer,
        citations: result.citations || [],
        referencedMeetings: result.referencedMeetings || []
      };
      
      setConversations((prev) => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
      const errorMsg = {
        role: "ai",
        answer: "I encountered an error querying the meeting database. Please try again or verify your settings connection.",
        citations: [],
        referencedMeetings: []
      };
      setConversations((prev) => [...prev, errorMsg]);
    } finally {
      setIsSearching(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-4xl mx-auto relative select-none">
      
      {/* Search Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-indigo-500 fill-indigo-500/10" /> AI Knowledge Search
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Perform semantic retrieval queries across all meeting transcripts.
        </p>
      </div>

      {/* Main Conversation Log */}
      <div className={`flex-1 pr-2 space-y-6 ${conversations.length === 0 ? "overflow-hidden" : "overflow-y-auto pb-24"}`}>
        {conversations.length === 0 ? (
          // Empty State Suggestions
          <div className="flex flex-col items-center justify-center py-4 text-center space-y-4 max-w-xl mx-auto">
            <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <BookOpen className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Ask anything about your meetings</h3>
              <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                Memora scans all audio files and transcripts to resolve questions with inline source references.
              </p>
            </div>

            <div className="w-full space-y-2">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block text-left mb-3">Suggested Queries</span>
              <div className="grid sm:grid-cols-2 gap-2 text-left">
                {SUGGESTED_QUERIES.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSearch(q)}
                    className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10 text-xs text-gray-300 font-semibold transition-all hover:text-indigo-400 flex items-center justify-between"
                  >
                    <span>{q}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-gray-600" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          // Active Conversations
          <div className="space-y-6">
            {conversations.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex flex-col gap-3 ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                {/* Message bubble */}
                <div
                  className={`max-w-[85%] rounded-2xl p-5 border text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-indigo-600/15 border-indigo-500/20 text-white font-medium"
                      : "bg-[#08080c]/60 border-white/5 text-gray-300"
                  }`}
                >
                  {msg.role === "user" ? (
                    <p>{msg.text}</p>
                  ) : (
                    // Simple Formatted AI Answer Simulator
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2 mb-2">
                        <Sparkles className="h-4.5 w-4.5 text-indigo-400 fill-indigo-400/10" />
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Memora AI Engine</span>
                      </div>
                      <div className="space-y-3">
                        {msg.answer.split("\n\n").map((para, pIdx) => {
                          if (para.trim().startsWith("-") || para.trim().startsWith("*")) {
                            return (
                              <ul key={pIdx} className="list-disc pl-5 space-y-1 text-xs text-gray-400">
                                {para.split("\n").map((li, lIdx) => (
                                  <li key={lIdx}>{parseInlineStyles(li.replace(/^[\-*]\s*/, "").trim())}</li>
                                ))}
                              </ul>
                            );
                          }
                          return <p key={pIdx} className="text-xs text-gray-400 leading-relaxed">{parseInlineStyles(para)}</p>;
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Citations / References (AI response only) */}
                {msg.role === "ai" && msg.citations.length > 0 && (
                  <div className="w-full pl-2 space-y-3">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Sources Cited</span>
                    <div className="flex flex-wrap gap-2">
                      {msg.citations.map((cite, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex items-center gap-2 bg-white/[0.01] border border-white/5 rounded-lg p-2.5 text-xs text-gray-400"
                        >
                          <FileText className="h-4 w-4 text-indigo-400" />
                          <div>
                            <span className="font-semibold text-white block">{cite.title}</span>
                            <span className="text-[9px] text-gray-600 block">
                              {cite.date ? new Date(cite.date).toLocaleDateString() : "Meeting Record"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}

            {isSearching && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 bg-[#08080c]/40 border border-white/5 rounded-2xl p-5 max-w-[200px]"
              >
                <Zap className="h-4.5 w-4.5 text-indigo-500 animate-bounce" />
                <span className="text-xs text-gray-500 font-semibold animate-pulse">Running semantic search...</span>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Floating Query Form */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#030303] via-[#030303] to-transparent pt-6 pb-2">
        <form onSubmit={onSubmit} className="relative max-w-3xl mx-auto">
          <input
            type="text"
            placeholder="Ask a question about Project Alpha stack, Q3 budget, or onboarding issues..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isSearching}
            className="w-full bg-[#09090d] border border-white/5 rounded-2xl py-4 pl-5 pr-14 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-[#0c0c14] focus:shadow-lg focus:shadow-indigo-600/5 transition-all"
          />
          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="absolute right-3.5 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:bg-neutral-900 disabled:text-gray-600 transition-all shadow-md"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

    </div>
  );
};

export default AISearch;
