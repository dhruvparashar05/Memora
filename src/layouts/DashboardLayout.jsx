import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Video,
  UploadCloud,
  Search,
  Network,
  Settings as SettingsIcon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  BrainCircuit,
  Calendar,
  History,
  AlertTriangle,
  BarChart3
} from "lucide-react";

const sidebarItems = [
  { path: "/app", name: "Dashboard", icon: LayoutDashboard },
  { path: "/app/meetings", name: "Meetings", icon: Video },
  { path: "/app/calendar", name: "Calendar", icon: Calendar },
  { path: "/app/upload", name: "Upload Meeting", icon: UploadCloud },
  { path: "/app/search", name: "AI Search", icon: Search },
  { path: "/app/timeline", name: "Decision Timeline", icon: History },
  { path: "/app/conflicts", name: "Conflicts", icon: AlertTriangle },
  { path: "/app/graph", name: "Knowledge Graph", icon: Network },
  { path: "/app/analytics", name: "Analytics", icon: BarChart3 },
  { path: "/app/settings", name: "Settings", icon: SettingsIcon }
];

const DashboardLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const activeItem = sidebarItems.find(item => item.path === location.pathname) || sidebarItems[0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#030303]">
      {/* Mobile Header */}
      <div className="flex w-full items-center justify-between border-b border-white/5 bg-black/40 px-6 py-4 md:hidden absolute top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="Memora Logo" className="h-8 w-8 object-contain rounded-lg" />
          <span className="font-sans font-bold tracking-tight text-white text-lg">Memora</span>
        </div>
        <button
          onClick={() => setIsMobileOpen(true)}
          className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 76 : 260 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="hidden md:flex flex-col h-full border-r border-white/5 bg-black/40 backdrop-blur-xl relative z-30 shrink-0 select-none"
      >
        {/* Logo Section */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-white/5 overflow-hidden">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Memora Logo" className="h-12 w-12 shrink-0 object-contain rounded-xl shadow-lg shadow-indigo-500/20" />
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-sans font-bold tracking-tight text-white bg-clip-text"
              >
                Memora
              </motion.span>
            )}
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-24 flex h-6 w-6 items-center justify-center rounded-full border border-white/5 bg-neutral-900 text-gray-400 hover:bg-neutral-800 hover:text-white z-50 shadow-md"
        >
          {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-3 py-6 overflow-y-auto">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link key={item.path} to={item.path} className="relative block">
                <div
                  className={`flex h-11 items-center gap-3 px-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? "text-white"
                      : "text-gray-400 hover:bg-white/[0.03] hover:text-gray-200"
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 transition-transform ${isActive ? "text-indigo-400" : "group-hover:scale-105"}`} />
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-medium text-sm"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </div>
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute inset-0 border border-indigo-500/20 bg-indigo-500/[0.04] rounded-xl -z-10"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-3 border-t border-white/5">
          {!isCollapsed ? (
            <div className="flex flex-col gap-2 rounded-xl bg-white/[0.02] p-3 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 font-bold text-indigo-400">
                  {user?.user_metadata?.name?.[0] || user?.email?.[0]?.toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <h4 className="text-xs font-semibold text-white truncate">
                    {user?.user_metadata?.name || "Account User"}
                  </h4>
                  <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-lg bg-neutral-900 border border-white/5 py-1.5 text-xs font-medium text-gray-400 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400 transition-all"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all mx-auto"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col h-full w-[280px] border-r border-white/5 bg-[#08080c] p-6 text-white"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="Memora Logo" className="h-8 w-8 object-contain rounded-lg" />
                  <span className="font-bold text-white text-xl">Memora</span>
                </div>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 py-8 space-y-2">
                {sidebarItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileOpen(false)}
                      className={`flex h-12 items-center gap-3 px-4 rounded-xl transition-all ${
                        isActive
                          ? "bg-indigo-600/10 border border-indigo-500/20 text-white"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span className="text-sm font-semibold">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-white/5 pt-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 font-bold text-indigo-400">
                    {user?.user_metadata?.name?.[0] || user?.email?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {user?.user_metadata?.name || "Account User"}
                    </h4>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 py-2.5 text-sm font-medium text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace Area */}
      <div className="flex flex-col flex-1 h-full min-w-0 relative">
        <main className="flex-1 overflow-y-auto px-6 py-8 md:p-8 pt-24 md:pt-8 relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
