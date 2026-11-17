import React, { useState } from "react";
import { useMeetings } from "../context/MeetingContext";
import { useAuth } from "../context/AuthContext";
import {
  Settings as SettingsIcon,
  Palette,
  BrainCircuit,
  Building2,
  Bell,
  Lock,
  Trash2,
  Save,
  CheckCircle,
  AlertTriangle,
  Mail,
  ShieldCheck,
  Moon,
  Sun,
  Monitor,
  X,
  UserPlus
} from "lucide-react";

const Settings = () => {
  const { settings, saveSettings } = useMeetings();
  const { user, deleteAccount } = useAuth();

  // Local Form States mapped to SaaS schema
  const [appearance, setAppearance] = useState(settings.appearance || "dark");
  const [summaryLength, setSummaryLength] = useState(settings.aiPreferences?.summaryLength || "medium");
  const [autoGenerateActionItems, setAutoGenerateActionItems] = useState(
    settings.aiPreferences?.autoGenerateActionItems !== undefined 
      ? settings.aiPreferences.autoGenerateActionItems 
      : true
  );
  const [defaultLanguage, setDefaultLanguage] = useState(settings.aiPreferences?.defaultLanguage || "en");

  const [teamName, setTeamName] = useState(settings.workspace?.teamName || "My Workspace");
  const [members, setMembers] = useState(() => {
    if (settings.workspace?.members && settings.workspace.members.length > 0) {
      return settings.workspace.members;
    }
    if (user) {
      return [
        {
          name: user.user_metadata?.name || user.email.split("@")[0],
          email: user.email,
          role: "Owner"
        }
      ];
    }
    return [];
  });
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("Member");

  const [emailNotifications, setEmailNotifications] = useState(
    settings.notifications?.emailNotifications !== undefined ? settings.notifications.emailNotifications : true
  );
  const [meetingCompletionAlerts, setMeetingCompletionAlerts] = useState(
    settings.notifications?.meetingCompletionAlerts !== undefined ? settings.notifications.meetingCompletionAlerts : true
  );
  const [weeklyReports, setWeeklyReports] = useState(
    settings.notifications?.weeklyReports !== undefined ? settings.notifications.weeklyReports : false
  );

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    settings.security?.twoFactorEnabled !== undefined ? settings.security.twoFactorEnabled : false
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isSaved, setIsSaved] = useState(false);
  const [activeSection, setActiveSection] = useState("appearance");

  const handleSave = (e) => {
    e.preventDefault();
    saveSettings({
      appearance,
      aiPreferences: {
        summaryLength,
        autoGenerateActionItems,
        defaultLanguage
      },
      workspace: {
        teamName,
        members
      },
      notifications: {
        emailNotifications,
        meetingCompletionAlerts,
        weeklyReports
      },
      security: {
        twoFactorEnabled
      }
    });
    
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2500);
  };

  const handleDeleteAccount = async () => {
    const confirm = window.confirm("Are you absolutely sure you want to delete your account? All meeting transcripts, audio recordings, tasks, decisions, and calendar syncs will be permanently purged. This action cannot be undone.");
    if (confirm) {
      try {
        await deleteAccount();
      } catch (e) {
        alert("An error occurred during account deletion.");
      }
    }
  };

  const handleInviteMember = (e) => {
    e.preventDefault();
    if (!newMemberEmail || !newMemberEmail.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }
    if (members.some((m) => m.email.toLowerCase() === newMemberEmail.toLowerCase())) {
      alert("Member is already in the workspace.");
      return;
    }
    
    const newMember = {
      name: newMemberEmail.split("@")[0].replace(/\b\w/g, (c) => c.toUpperCase()),
      email: newMemberEmail,
      role: newMemberRole
    };
    setMembers([...members, newMember]);
    setNewMemberEmail("");
  };

  const handleRemoveMember = (email) => {
    const target = members.find((m) => m.email === email);
    if (target?.role === "Owner") {
      alert("The workspace owner cannot be removed.");
      return;
    }
    setMembers(members.filter((m) => m.email !== email));
  };

  const menuItems = [
    { id: "appearance", name: "Appearance Settings", icon: Palette },
    { id: "ai", name: "AI Preferences", icon: BrainCircuit },
    { id: "workspace", name: "Workspace Settings", icon: Building2 },
    { id: "notifications", name: "Notification Settings", icon: Bell },
    { id: "security", name: "Security & Account", icon: Lock }
  ];

  return (
    <div className="max-w-4xl mx-auto pb-10 select-none">
      
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <SettingsIcon className="h-7 w-7 text-indigo-500" /> Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">Configure appearance preferences, workspace teams, and AI settings.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Navigation Sidebar */}
        <nav className="w-full md:w-64 space-y-1.5 shrink-0">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-xs font-semibold ${
                  isActive
                    ? "bg-indigo-600/10 border border-indigo-500/20 text-white"
                    : "text-gray-400 border border-transparent hover:bg-white/[0.02] hover:text-white"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? "text-indigo-400" : "text-gray-500"}`} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Content Pane */}
        <div className="flex-1 w-full rounded-2xl border border-white/5 bg-[#08080c]/30 p-6 md:p-8">
          <form onSubmit={handleSave} className="space-y-6">
            
            {isSaved && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-400 flex items-center gap-2">
                <CheckCircle className="h-4.5 w-4.5" />
                <span>Settings configuration saved successfully.</span>
              </div>
            )}

            {/* 1. APPEARANCE SETTINGS */}
            {activeSection === "appearance" && (
              <div className="space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Appearance Settings</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Customize how Memora looks on your screen.</p>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { id: "dark", name: "Dark Mode", desc: "Deep dark tones for low-light environments", icon: Moon },
                    { id: "light", name: "Light Mode", desc: "Clean and bright high contrast style", icon: Sun },
                    { id: "system", name: "System Theme", desc: "Sync with your system color theme settings", icon: Monitor }
                  ].map((theme) => {
                    const ThemeIcon = theme.icon;
                    const isSelected = appearance === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setAppearance(theme.id)}
                        className={`text-left w-full rounded-2xl border p-4 transition-all relative overflow-hidden flex flex-col justify-between h-32 select-none group ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-500/[0.03] shadow-[0_0_20px_rgba(99,102,241,0.1)]"
                            : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02]"
                        }`}
                      >
                        <div className="flex justify-between items-start w-full">
                          <div className={`p-2 rounded-xl border ${
                            isSelected 
                              ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" 
                              : "bg-white/[0.02] border-white/5 text-gray-500 group-hover:text-gray-400"
                          }`}>
                            <ThemeIcon className="h-5 w-5" />
                          </div>
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                            isSelected ? "border-indigo-500" : "border-gray-600"
                          }`}>
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                          </div>
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">{theme.name}</span>
                          <span className="text-[10px] text-gray-500 block leading-tight mt-0.5">{theme.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. AI PREFERENCES */}
            {activeSection === "ai" && (
              <div className="space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Preferences</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Customize intelligence processing parameters and default behaviors.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Default Summary Length</label>
                    <div className="grid grid-cols-3 bg-white/[0.01] border border-white/5 p-1 rounded-xl">
                      {[
                        { id: "short", name: "Short / Executive", desc: "Quick bullet-point brief" },
                        { id: "medium", name: "Medium / Standard", desc: "Detailed topics & decisions" },
                        { id: "long", name: "Long / Comprehensive", desc: "In-depth review of sections" }
                      ].map((opt) => {
                        const isActive = summaryLength === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSummaryLength(opt.id)}
                            className={`rounded-lg py-2.5 px-3 text-xs font-semibold transition-all text-center ${
                              isActive 
                                ? "bg-indigo-600 text-white shadow" 
                                : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
                            }`}
                          >
                            {opt.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3.5 rounded-xl border border-white/5 bg-white/[0.01]">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white block">Auto-extract Task Items</span>
                      <span className="text-[10px] text-gray-500 block leading-tight">Extract speaker action items automatically after processing.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutoGenerateActionItems(!autoGenerateActionItems)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-all shrink-0 ${
                        autoGenerateActionItems ? "bg-indigo-600" : "bg-neutral-800"
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white transition-all transform ${
                          autoGenerateActionItems ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Default Transcription Language</label>
                    <select
                      value={defaultLanguage}
                      onChange={(e) => setDefaultLanguage(e.target.value)}
                      className="w-full bg-[#08080c] border border-white/5 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-indigo-500/30"
                    >
                      <option value="en">English (US/UK)</option>
                      <option value="es">Spanish (Español)</option>
                      <option value="fr">French (Français)</option>
                      <option value="de">German (Deutsch)</option>
                      <option value="ja">Japanese (日本語)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* 3. WORKSPACE SETTINGS */}
            {activeSection === "workspace" && (
              <div className="space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Workspace Settings</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Configure company workspace parameters, invite collaborators, and assign roles.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Team Workspace Name</label>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full bg-white/[0.01] border border-white/5 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-indigo-500/30"
                    />
                  </div>

                  <div className="space-y-3 p-4 rounded-xl border border-white/5 bg-white/[0.01]">
                    <span className="text-xs font-semibold text-white block">Invite Workspace Members</span>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Mail className="absolute left-3.5 top-3 h-4 w-4 text-gray-500" />
                        <input
                          type="email"
                          placeholder="collaborator@company.com"
                          value={newMemberEmail}
                          onChange={(e) => setNewMemberEmail(e.target.value)}
                          className="w-full bg-[#08080c] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-indigo-500/30 placeholder-gray-600"
                        />
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={newMemberRole}
                          onChange={(e) => setNewMemberRole(e.target.value)}
                          className="bg-[#08080c] border border-white/5 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500/30 w-28"
                        >
                          <option value="Member">Member</option>
                          <option value="Admin">Admin</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleInviteMember}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 px-4 text-xs font-semibold transition-all flex items-center gap-1 shrink-0"
                        >
                          <UserPlus className="h-4 w-4" /> Invite
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Workspace Members ({members.length})</label>
                    <div className="rounded-xl border border-white/5 bg-black/20 overflow-hidden divide-y divide-white/5">
                      {members.map((member, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 px-4 text-xs hover:bg-white/[0.01] transition-all">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white border border-white/10 uppercase shadow-inner">
                              {member.name.substring(0, 2)}
                            </div>
                            <div>
                              <span className="text-white font-semibold block leading-tight">{member.name}</span>
                              <span className="text-gray-500 text-[10px] block leading-tight mt-0.5">{member.email}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                              member.role === "Owner" 
                                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" 
                                : member.role === "Admin"
                                ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                                : "bg-neutral-500/10 text-gray-400 border-white/5"
                            }`}>
                              {member.role}
                            </span>
                            {member.role !== "Owner" && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMember(member.email)}
                                className="p-1 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded transition-all"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. NOTIFICATION SETTINGS */}
            {activeSection === "notifications" && (
              <div className="space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Notification Settings</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Control how and when you receive workspace alerts and emails.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { title: "Email Notifications", desc: "Receive transcripts and summaries by mail right after meeting analysis.", state: emailNotifications, setter: setEmailNotifications },
                    { title: "Meeting Completion Alerts", desc: "Get visual desktop browser notifications when a process finishes.", state: meetingCompletionAlerts, setter: setMeetingCompletionAlerts },
                    { title: "Weekly Workspace Reports", desc: "A consolidated digest of weekly team activity, statistics, and pending action items.", state: weeklyReports, setter: setWeeklyReports }
                  ].map((notif, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3.5 rounded-xl border border-white/5 bg-white/[0.01]">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-white block">{notif.title}</span>
                        <span className="text-[10px] text-gray-500 block leading-tight">{notif.desc}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => notif.setter(!notif.state)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-all shrink-0 ${
                          notif.state ? "bg-indigo-600" : "bg-neutral-800"
                        }`}
                      >
                        <div
                          className={`h-4 w-4 rounded-full bg-white transition-all transform ${
                            notif.state ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. SECURITY & ACCOUNT */}
            {activeSection === "security" && (
              <div className="space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Security & Account</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Manage authentication settings, credentials, and data removal tools.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-3 p-4 rounded-xl border border-white/5 bg-white/[0.01]">
                    <span className="text-xs font-semibold text-white block">Change Password</span>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        type="password"
                        placeholder="Current Password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="bg-[#08080c] border border-white/5 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/30"
                      />
                      <input
                        type="password"
                        placeholder="New Password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="bg-[#08080c] border border-white/5 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/30"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3.5 rounded-xl border border-white/5 bg-white/[0.01]">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" /> Two-Factor Authentication (2FA)
                      </span>
                      <span className="text-[10px] text-gray-500 block leading-tight">Secure your account with a secondary mobile TOTP authenticator device.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-all shrink-0 ${
                        twoFactorEnabled ? "bg-indigo-600" : "bg-neutral-800"
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white transition-all transform ${
                          twoFactorEnabled ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="rounded-xl border border-red-500/10 bg-red-500/[0.01] p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5"><AlertTriangle className="h-4.5 w-4.5 text-red-500" /> Delete Workspace Account</span>
                      <span className="text-[10px] text-gray-500 block leading-relaxed">
                        Permanently purge your account details and clear all meetings data history. This action is irreversible.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="inline-flex items-center gap-1 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/20 hover:border-red-600 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all shrink-0"
                    >
                      <Trash2 className="h-4 w-4" /> Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions Form Footer */}
            <div className="border-t border-white/5 pt-6 flex justify-end gap-3">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 px-5 font-semibold text-xs transition-all shadow-md flex items-center gap-1.5"
              >
                <Save className="h-4 w-4" /> Save Changes
              </button>
            </div>

          </form>
        </div>
      </div>

    </div>
  );
};

export default Settings;
