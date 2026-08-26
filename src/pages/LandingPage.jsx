import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Upload,
  Search,
  Network,
  CheckCircle,
  Clock,
  Zap,
  ArrowRight,
  Shield,
  MessageSquare,
  Play,
  ChevronDown
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Seamless Audio Ingestion",
    description: "Drag and drop MP3, WAV, or M4A recordings. Our pipeline processes them automatically."
  },
  {
    icon: BrainCircuit,
    title: "AI Summaries & Action Items",
    description: "Generate executive summaries and assign checkable action items with deadlines."
  },
  {
    icon: Search,
    title: "Cross-Meeting Semantic Search",
    description: "Ask natural questions like 'What did we decide about marketing?' and get answers with citations."
  },
  {
    icon: Network,
    title: "Interactive Knowledge Graphs",
    description: "Visualize relationships between attendees, projects, discussions, and decisions in real-time."
  }
];

const faqs = [
  {
    question: "What audio file formats are supported?",
    answer: "Memora supports MP3, WAV, and M4A audio files. High-fidelity recordings yield the best transcription and AI insights."
  },
  {
    question: "How does the AI search feature work?",
    answer: "We use a Retrieval Augmented Generation (RAG) pipeline. Your transcript is chunked and vectorized using Gemini. When you ask a question, we query those vectors in Supabase (pgvector) to find relevant excerpts, then Gemini answers based on them."
  },
  {
    question: "Can I connect my own Supabase database?",
    answer: "Yes! In the settings panel, you can toggle into 'Live Cloud Mode' and enter your Supabase URL, Anon Key, and Gemini API Key to run everything on your own cloud infrastructure."
  },
  {
    question: "Is my meeting data secure?",
    answer: "Absolutely. In simulation mode, your data is saved strictly in your local browser storage. In cloud mode, everything is hosted on your own Supabase instance, giving you full data sovereignty."
  }
];

const LandingPage = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#030303] text-gray-300 font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* Background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-500/5 blur-[150px]" />
      </div>

      {/* Header */}
      <header className="fixed top-0 inset-x-0 h-20 border-b border-white/5 bg-black/50 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Memora Logo" className="h-12 w-12 object-contain rounded-xl shadow-md" />
            <span className="font-bold tracking-tight text-white text-xl">Memora</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-semibold text-white hover:text-gray-300 transition-colors">
              Sign In
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-36 pb-20 px-6 max-w-7xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-xs font-semibold text-indigo-400 mb-6">
            <Zap className="h-3.5 w-3.5 fill-indigo-400/10" /> Next-Generation Meeting Intelligence
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-sans tracking-tight text-white mb-6 leading-tight">
            Transform Meetings Into{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
              Searchable Knowledge
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-400 mb-10 leading-relaxed">
            AI-powered transcription, summaries, action items, and knowledge discovery from every conversation. Search across history instantly.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white hover:bg-indigo-500 hover:shadow-indigo-600/10 hover:shadow-lg transition-all"
            >
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] px-6 py-3.5 font-semibold text-white transition-all"
            >
              <Play className="h-4 w-4 fill-white" /> Watch Demo
            </Link>
          </div>
        </motion.div>

      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 border-t border-white/5 bg-black/20 relative z-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Platform Capabilities</h2>
            <p className="text-gray-400">Everything you need to capture decisions, distribute alignment, and build your team's collective brain.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 hover:bg-white/[0.03] hover:border-white/10 transition-all group">
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3">{f.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 border-t border-white/5 relative z-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-gray-400">From audio files to actionable knowledge map in four simple steps.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 border-t border-dashed border-white/5 hidden md:block -z-10" />

            {[
              { num: "01", title: "Ingestion", desc: "Upload WAV/MP3 recording" },
              { num: "02", title: "Transcription", desc: "Separate audio into speaker timelines" },
              { num: "03", title: "Synthesis", desc: "Generate summary and action items" },
              { num: "04", title: "Mapping", desc: "Populate decisions into the connection graph" }
            ].map((step, idx) => (
              <div key={idx} className="rounded-2xl bg-[#08080c] border border-white/5 p-6 relative">
                <span className="absolute -top-4 -left-2 text-6xl font-black text-indigo-500/5 select-none">{step.num}</span>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block mb-4">Step {step.num}</span>
                <h4 className="text-lg font-bold text-white mb-2">{step.title}</h4>
                <p className="text-sm text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24 border-t border-white/5 bg-black/20 relative z-10 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Drive Team Speed & Accountability</h2>
            <p className="text-gray-400 mb-8 leading-relaxed">
              Memora captures who was assigned what, which decisions were set in stone, and why they were made. Keep everyone on the page without writing meeting minutes.
            </p>

            <div className="space-y-4">
              {[
                { title: "Reduce Follow-up Time", desc: "Action items are generated instantly with assignees and dates." },
                { title: "Perfect Memory", desc: "Search and read exactly what was discussed months ago with simple context prompts." },
                { title: "Self-Healing Context", desc: "Catch up on missed discussions instantly with automated timeline briefs." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">
                    <CheckCircle className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-base font-semibold text-white">{item.title}</h4>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h4 className="text-white font-bold text-sm">Productivity Analytics</h4>
              <Clock className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-400">Meeting Prep Time Saved</span>
                  <span className="text-emerald-400">+8.5 hrs/week</span>
                </div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: "85%" }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-400">Decision Alignment Accuracy</span>
                  <span className="text-emerald-400">98.4%</span>
                </div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: "98%" }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-400">Action Item Completion Velocity</span>
                  <span className="text-emerald-400">2.4x Faster</span>
                </div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-cyan-500 rounded-full" style={{ width: "70%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 border-t border-white/5 relative z-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Loved by Teams</h2>
            <p className="text-gray-400">Hear from engineers, PMs, and marketing leads moving faster with Memora.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "We use the RAG search daily. Being able to ask 'what dependencies did John mention' instead of digging through Zoom links saves hours.",
                name: "Marcus Vance",
                role: "VP of Engineering, CloudCore"
              },
              {
                quote: "The interactive knowledge graph is impressive. It visually represents how task items map back to our core product projects.",
                name: "Elena Rostova",
                role: "Product Director, SyncLoop"
              },
              {
                quote: "No more writing action items manually. Our marketing kickoff summaries are generated perfectly within seconds.",
                name: "Sarah Jenkins",
                role: "Marketing Director, MindMind"
              }
            ].map((t, i) => (
              <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 flex flex-col justify-between">
                <p className="text-gray-400 italic mb-6 leading-relaxed">"{t.quote}"</p>
                <div>
                  <h5 className="font-semibold text-white">{t.name}</h5>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 border-t border-white/5 bg-black/20 relative z-10 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-400">Quick answers about capabilities, cloud mode, and security.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="rounded-xl border border-white/5 bg-white/[0.01] overflow-hidden">
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-6 text-left hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="font-semibold text-white">{faq.question}</span>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 text-sm text-gray-400 border-t border-white/5 bg-black/40">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 relative z-10 px-6 bg-[#030303]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Memora Logo" className="h-8 w-8 object-contain rounded-lg" />
            <span className="font-bold text-white text-lg">Memora</span>
          </div>
          <p>© {new Date().getFullYear()} Memora. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
