import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetings } from "../context/MeetingContext";
import {
  validateMeetingFile,
  detectFileType
} from "../utils/audioExtractor";
import {
  UploadCloud,
  FileAudio,
  FileVideo,
  FileText,
  CheckCircle2,
  X,
  Calendar,
  Type,
  AlertCircle
} from "lucide-react";

const UploadMeeting = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [linkedCalendarEventId, setLinkedCalendarEventId] = useState(null);

  useEffect(() => {
    if (location.state) {
      if (location.state.prefilledTitle) setTitle(location.state.prefilledTitle);
      if (location.state.prefilledDate) setDate(location.state.prefilledDate);
      if (location.state.googleEventId) setLinkedCalendarEventId(location.state.googleEventId);
    }
  }, [location.state]);

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Processing States
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState(null);

  const fileInputRef = useRef(null);
  const { addMeeting } = useMeetings();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const res = validateMeetingFile(selectedFile);
    if (!res.valid) {
      setError(res.error || "Unsupported file format.");
      setFile(null);
      setFileType(null);
      return;
    }

    setFile(selectedFile);
    setFileType(res.fileType);
    setError("");

    // Auto-populate title if empty
    if (!title) {
      const nameWithoutExt = selectedFile.name.substring(0, selectedFile.name.lastIndexOf("."));
      const cleanTitle = nameWithoutExt
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      setTitle(cleanTitle);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFileType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) {
      setError("Please provide a meeting title.");
      return;
    }
    if (!file) {
      setError("Please select or drop a recording or text document.");
      return;
    }

    setError("");
    setIsProcessing(true);
    setProgress(5);
    setStatusMessage("Preparing file for processing...");

    const res = await addMeeting(
      title,
      date,
      file,
      (status, percent) => {
        setStatusMessage(status);
        setProgress(percent);
      },
      linkedCalendarEventId
    );

    if (res.success) {
      setSuccessId(res.meetingId);
    } else {
      setIsProcessing(false);
      setError(res.error || "An error occurred during meeting intelligence processing.");
    }
  };

  const getFileIcon = () => {
    if (fileType === "video") return <FileVideo className="h-5 w-5" />;
    if (fileType === "text") return <FileText className="h-5 w-5" />;
    return <FileAudio className="h-5 w-5" />;
  };

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">Upload Meeting</h1>
        <p className="text-sm text-gray-500 mt-1">
          Convert audio, video, or text documents into organizational memory and connected knowledge.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!isProcessing && !successId ? (
          // Main Form State
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs font-semibold text-red-400 flex items-start gap-2.5">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Inputs */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Type className="h-3.5 w-3.5" /> Meeting Title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Q3 Marketing Roadmap Sync"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2.5 px-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.04] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Date of Meeting
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2.5 px-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.04] transition-all"
                />
              </div>
            </div>

            {/* Uploader Dropzone */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Meeting Recording or Document</label>

              {!file ? (
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border border-dashed rounded-2xl py-12 px-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                    dragActive
                      ? "border-indigo-500 bg-indigo-500/[0.03]"
                      : "border-white/5 bg-white/[0.01] hover:bg-white/[0.02] hover:border-white/10"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".mp3,.wav,.m4a,.ogg,.mp4,.webm,.mov,.txt,.md,.srt,.vtt,audio/*,video/*,text/*"
                  />
                  <UploadCloud className="h-10 w-10 text-gray-500 mb-4 animate-bounce" />
                  <h4 className="text-sm font-semibold text-white">Drag and drop meeting file here</h4>
                  <p className="text-xs text-gray-500 mt-1.5">Supports Audio (MP3, WAV, M4A), Video (MP4, WebM, MOV), or Text (.txt, .md)</p>
                  <button
                    type="button"
                    className="mt-6 rounded-lg bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-xs font-semibold text-white px-3.5 py-2 transition-all"
                  >
                    Select File
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      {getFileIcon()}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-semibold text-white truncate max-w-[320px]">{file.name}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        <span className="capitalize font-semibold text-indigo-400">{fileType}</span> · {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Consent Notice */}
            <div className="p-3.5 rounded-xl border border-indigo-500/10 bg-indigo-500/[0.02] text-[11px] text-gray-500 leading-relaxed text-left flex gap-2">
              <span className="text-indigo-400 shrink-0">⚠️</span>
              <p>
                <strong>Participant Consent Notice</strong>: Please ensure all participants have been informed and appropriate consent has been obtained before recording or transcribing this meeting.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl py-3.5 transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center"
            >
              Analyze Meeting
            </button>
          </motion.form>
        ) : isProcessing && !successId ? (
          // Processing Loader State
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-2xl border border-white/5 bg-[#08080c]/50 p-10 text-center space-y-6"
          >
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin flex items-center justify-center relative">
                <div className="h-8 w-8 rounded-full bg-indigo-500/5 border border-indigo-500/10 animate-ping absolute" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white tracking-tight">AI Pipeline in Progress</h3>
              <p className="text-sm text-gray-400 font-medium">{statusMessage}</p>
            </div>

            {/* Custom progress tracker bar */}
            <div className="max-w-md mx-auto space-y-2">
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full bg-indigo-500 rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 font-bold">
                <span className={progress >= 10 ? "text-indigo-400" : ""}>INGESTION</span>
                <span className={progress >= 35 ? "text-indigo-400" : ""}>TRANSCRIPTION</span>
                <span className={progress >= 60 ? "text-indigo-400" : ""}>ANALYSIS</span>
                <span className={progress >= 80 ? "text-indigo-400" : ""}>GRAPH & RAG</span>
              </div>
            </div>
          </motion.div>
        ) : (
          // Success State
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-2xl border border-emerald-500/10 bg-emerald-500/[0.01] p-10 text-center space-y-6"
          >
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white tracking-tight">Meeting Intelligence Processed</h3>
              <p className="text-sm text-gray-400">
                Transcript, executive summary, action items, decision evolution, and knowledge graph relations generated successfully.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-sm mx-auto">
              <button
                onClick={() => navigate(`/app/meetings/${successId}`)}
                className="w-full sm:w-auto flex-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 text-xs font-semibold transition-all shadow-lg"
              >
                View Insights
              </button>
              <button
                onClick={() => {
                  setSuccessId(null);
                  setIsProcessing(false);
                  setFile(null);
                  setFileType(null);
                  setTitle("");
                }}
                className="w-full sm:w-auto border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] text-white rounded-xl py-2.5 text-xs font-semibold transition-all"
              >
                Upload Another
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadMeeting;
