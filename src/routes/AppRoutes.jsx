import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../layouts/DashboardLayout";

// Import Pages
import LandingPage from "../pages/LandingPage";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Dashboard from "../pages/Dashboard";
import MeetingsList from "../pages/MeetingsList";
import UploadMeeting from "../pages/UploadMeeting";
import MeetingDetails from "../pages/MeetingDetails";
import AISearch from "../pages/AISearch";
import KnowledgeGraph from "../pages/KnowledgeGraph";
import Settings from "../pages/Settings";
import CalendarPage from "../pages/CalendarPage";
import DecisionTimeline from "../pages/DecisionTimeline";
import Conflicts from "../pages/Conflicts";
import Analytics from "../pages/Analytics";

// Protect dashboard pages from guest access
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#030303] text-indigo-500">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        <p className="mt-4 font-medium text-sm text-gray-400">Restoring session...</p>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <DashboardLayout>{children}</DashboardLayout>;
};

// Prevent logged in users from returning to login/signup screen
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Silent load
  }

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      
      {/* Guest Authentication Routes */}
      <Route 
        path="/login" 
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        } 
      />
      <Route 
        path="/signup" 
        element={
          <GuestRoute>
            <Signup />
          </GuestRoute>
        } 
      />

      {/* Protected Dashboard Routes */}
      <Route 
        path="/app" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/meetings" 
        element={
          <ProtectedRoute>
            <MeetingsList />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/meetings/:id" 
        element={
          <ProtectedRoute>
            <MeetingDetails />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/upload" 
        element={
          <ProtectedRoute>
            <UploadMeeting />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/search" 
        element={
          <ProtectedRoute>
            <AISearch />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/graph" 
        element={
          <ProtectedRoute>
            <KnowledgeGraph />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/calendar" 
        element={
          <ProtectedRoute>
            <CalendarPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/timeline" 
        element={
          <ProtectedRoute>
            <DecisionTimeline />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/conflicts" 
        element={
          <ProtectedRoute>
            <Conflicts />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/analytics" 
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/app/settings" 
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } 
      />

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
