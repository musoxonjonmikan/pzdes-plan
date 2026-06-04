import React, { useState, useEffect } from "react";
import { 
  Bot, 
  Layers, 
  Activity, 
  Users, 
  Send, 
  ShieldCheck, 
  Terminal,
  Radio, 
  Cpu, 
  Zap,
  Globe,
  AlertTriangle,
  HelpCircle,
  RefreshCw,
  ExternalLink,
  LogOut
} from "lucide-react";

import { BotInfo, BotDetails, SystemAdminStats, TelegramChannel, BroadcastSession } from "./types";
import Dashboard from "./components/Dashboard";
import BotManager from "./components/BotManager";
import ReferralTree from "./components/ReferralTree";
import BroadcastHub from "./components/BroadcastHub";
import OwnerAdminPanel from "./components/OwnerAdminPanel";
import LoginPage from "./components/LoginPage";

export default function App() {
  const [activeTab, setActiveTab] = useState<"analytics" | "bots" | "subscribers" | "broadcast" | "owner">("analytics");
  
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem("authToken");
  });
  const [sessionUser, setSessionUser] = useState<string>(() => {
    return localStorage.getItem("sessionUser") || "admin";
  });

  // App state
  const [bots, setBots] = useState<BotInfo[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string>("");
  const [botDetails, setBotDetails] = useState<BotDetails | null>(null);
  const [systemStats, setSystemStats] = useState<SystemAdminStats | null>(null);
  
  // Status check state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Fetch all bots on load
  const fetchBotsList = async (selectFirst = false) => {
    try {
      const res = await fetch("/api/bots");
      const listData = await res.json();
      setBots(listData);
      
      if (listData.length > 0) {
        if (selectFirst || !selectedBotId) {
          setSelectedBotId(listData[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load bots directory list", err);
      setError("Failed to link with backend API node. Make sure the Server build is online.");
    }
  };

  // Fetch details of selected bot
  const fetchSelectedBotDetails = async (id: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/bots/${id}`);
      if (res.ok) {
        const data = await res.json();
        setBotDetails(data);
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to load bot specific metrics.");
      }
    } catch (err) {
      console.error("Error fetching bot details", err);
    }
  };

  // Fetch general multitenant global statistics
  const fetchSystemMetrics = async () => {
    try {
      const res = await fetch("/api/system-stats");
      if (res.ok) {
        const stats = await res.json();
        setSystemStats(stats);
      }
    } catch (err) {
      console.error("Failed loading overall metrics indicators", err);
    }
  };

  // Run periodic health logs puller
  useEffect(() => {
    const bootstrap = async () => {
      setLoading(true);
      await fetchBotsList(true);
      await fetchSystemMetrics();
      setLoading(false);
    };
    if (isAuthenticated) {
      bootstrap();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleLoginSuccess = (uname: string) => {
    localStorage.setItem("authToken", "true");
    localStorage.setItem("sessionUser", uname);
    setSessionUser(uname);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("sessionUser");
    setIsAuthenticated(false);
    setSelectedBotId("");
    setBotDetails(null);
  };

  // Fetch whenever active bot ID changes
  useEffect(() => {
    if (selectedBotId) {
      fetchSelectedBotDetails(selectedBotId);
      fetchSystemMetrics();
    }
  }, [selectedBotId]);

  // Handle connecting a brand new Bot 
  const handleConnectBot = async (
    token: string, 
    starterMsg?: string, 
    channels?: TelegramChannel[],
    referralsNeeded?: number,
    rewardAmount?: string,
    rewardChannel?: string
  ) => {
    setIsConnecting(true);
    setError(null);
    try {
      const res = await fetch("/api/bots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          token, 
          startMessage: starterMsg, 
          requiredChannels: channels,
          referralsNeeded,
          rewardAmount,
          rewardChannel
        })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Authentication verification check with @BotFather servers failed.");
      }

      const connectedBot = await res.json();
      setSelectedBotId(connectedBot.id);
      await fetchBotsList();
      await fetchSystemMetrics();
    } catch (err: any) {
      setError(err.message || "Failed to establish bot credentials connection.");
      throw err;
    } finally {
      setIsConnecting(false);
    }
  };

  // Handle updating config
  const handleUpdateBotConfig = async (
    id: string, 
    starterMsg: string, 
    channels: TelegramChannel[],
    referralsNeeded?: number,
    rewardAmount?: string,
    rewardChannel?: string
  ) => {
    setError(null);
    try {
      const res = await fetch(`/api/bots/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          startMessage: starterMsg, 
          requiredChannels: channels,
          referralsNeeded,
          rewardAmount,
          rewardChannel
        })
      });
      if (!res.ok) {
        const errorMsg = await res.json();
        throw new Error(errorMsg.error || "Failed to process config saving.");
      }
      
      // Reload details to sync immediately
      await fetchSelectedBotDetails(id);
      await fetchBotsList();
      await fetchSystemMetrics();
    } catch (err: any) {
      setError(err.message || "Failed updating parameters.");
      throw err;
    }
  };

  // Handle disconnecting a bot
  const handleDeleteBot = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/bots/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBotDetails(null);
        setSelectedBotId("");
        await fetchBotsList(true);
        await fetchSystemMetrics();
      } else {
        const errD = await res.json();
        throw new Error(errD.error || "Failed detaching selected channel.");
      }
    } catch (err: any) {
      setError(err.message || "Failed removing Node.");
    }
  };

  // Handle triggering broadcast to bot subscribers
  const handleTriggerBroadcast = async (message: string) => {
    if (!selectedBotId) return;
    try {
      const res = await fetch(`/api/bots/${selectedBotId}/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Broadcasting channel failed.");
      }

      // Re-trigger details check for status reporting logs
      await fetchSelectedBotDetails(selectedBotId);
      await fetchSystemMetrics();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  // Trigger simulation traffic increment 
  const handleSimulateUserJoin = async () => {
    if (!selectedBotId) return;
    setIsSimulating(true);
    try {
      const res = await fetch(`/api/bots/${selectedBotId}/sim-user`, { method: "POST" });
      if (res.ok) {
        // Slow refresh to ensure animations represent high fidelity
        setTimeout(async () => {
          await fetchSelectedBotDetails(selectedBotId);
          await fetchSystemMetrics();
          setIsSimulating(false);
        }, 300);
      }
    } catch (err) {
      console.error(err);
      setIsSimulating(false);
    }
  };

  // Owner Admin broadcast trigger
  const handleSendSystemBroadcast = async (message: string) => {
    try {
      const res = await fetch("/api/system/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "System broadcast issue.");
      }
      
      if (selectedBotId) {
        await fetchSelectedBotDetails(selectedBotId);
      }
      await fetchSystemMetrics();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col selection:bg-indigo-600/30 selection:text-white">
      
      {/* Sleek Top Navigation Banner */}
      <header className="border-b border-gray-800 bg-[#0d121c]/90 sticky top-0 z-50 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 border border-indigo-400/20">
            <Cpu className="h-5.5 w-5.5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-white text-base tracking-tight leading-none flex items-center gap-2">
              Telegram Bot Builder 
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-bold uppercase tracking-wider">Console</span>
            </h1>
            <p className="text-xs text-gray-400 mt-1">Configure starter templates, sponsor channels subscription checkpoints, and live analytical streams.</p>
          </div>
        </div>

        {/* Server & API stats tags */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Active Bot name */}
          {botDetails && (
            <div className="bg-[#121826] border border-gray-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Bot className="h-3.5 w-3.5 text-blue-400" />
              <span className="text-gray-300 font-semibold">Active Node:</span>
              <a 
                href={`https://t.me/${botDetails.info.username}`} 
                target="_blank" 
                rel="noreferrer" 
                className="text-blue-400 hover:underline inline-flex items-center gap-0.5 font-mono"
              >
                @{botDetails.info.username}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          )}

          <div className="bg-[#121826] border border-emerald-900/50 px-3 py-1.5 rounded-lg flex items-center gap-2 text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium">System Engine Online</span>
          </div>

          <button
            id="btn-logout"
            onClick={handleLogout}
            className="bg-red-950/10 hover:bg-red-950/30 text-red-400 border border-red-900/40 hover:border-red-500/40 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer font-mono font-medium"
            title="Terminate node session"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 space-y-6">

        {/* Dynamic global warning alert overlay */}
        {error && (
          <div className="p-4 bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl flex items-start gap-3 text-xs">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-red-500" />
            <div className="space-y-1.5 flex-1">
              <h5 className="font-bold text-red-300">Operations Notice</h5>
              <p className="leading-relaxed">{error}</p>
            </div>
            <button 
              onClick={() => setError(null)} 
              className="px-2.5 py-1 hover:bg-red-500/20 border border-red-500/20 rounded font-semibold transition"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Modular Navigation Tabs Row */}
        <div className="bg-[#0d121c] border border-gray-800/80 p-1.5 rounded-xl flex flex-wrap gap-1 items-center justify-start text-xs">
          
          <button
            id="tab-analytics"
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "analytics" 
                ? "bg-indigo-600/10 text-white border border-indigo-500/20" 
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Activity className="h-4 w-4" />
            Growth Analytics
          </button>

          <button
            id="tab-bots"
            onClick={() => setActiveTab("bots")}
            className={`px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "bots" 
                ? "bg-indigo-600/10 text-white border border-indigo-500/20" 
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Bot className="h-4 w-4" />
            Bots Registry
          </button>

          <button
            id="tab-subscribers"
            onClick={() => setActiveTab("subscribers")}
            className={`px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "subscribers" 
                ? "bg-indigo-600/10 text-white border border-indigo-500/20" 
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            Subscriber Tree
          </button>

          <button
            id="tab-broadcast"
            onClick={() => setActiveTab("broadcast")}
            className={`px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "broadcast" 
                ? "bg-indigo-600/10 text-white border border-indigo-500/20" 
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Send className="h-4 w-4" />
            Campaign Broadcast
          </button>

          <button
            id="tab-owner"
            onClick={() => setActiveTab("owner")}
            className={`px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "owner" 
                ? "bg-red-500/10 text-red-300 border border-red-500/20 font-bold" 
                : "text-gray-400 hover:text-red-400 font-semibold"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Owner Cockpit Panel
          </button>

        </div>

        {/* Tab display handler */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mx-auto" />
            <p className="text-xs text-gray-500">Establishing dynamic websocket handshake protocols...</p>
          </div>
        ) : botDetails ? (
          <div className="transition duration-150">
            {activeTab === "analytics" && (
              <Dashboard 
                botDetails={botDetails} 
                onSimulateUser={handleSimulateUserJoin}
                isSimulating={isSimulating}
              />
            )}
            
            {activeTab === "bots" && (
              <BotManager
                bots={bots}
                selectedBot={botDetails.info}
                onSelectBot={(id) => setSelectedBotId(id)}
                onConnectBot={handleConnectBot}
                onUpdateBotConfig={handleUpdateBotConfig}
                onDeleteBot={handleDeleteBot}
                isConnecting={isConnecting}
              />
            )}

            {activeTab === "subscribers" && (
              <ReferralTree 
                users={botDetails.users} 
              />
            )}

            {activeTab === "broadcast" && (
              <BroadcastHub
                broadcasts={botDetails.broadcasts}
                onTriggerBroadcast={handleTriggerBroadcast}
                totalAudience={botDetails.users.length}
              />
            )}

            {activeTab === "owner" && systemStats && (
              <OwnerAdminPanel
                systemStats={systemStats}
                onSendSystemBroadcast={handleSendSystemBroadcast}
              />
            )}
          </div>
        ) : (
          <div className="py-24 text-center border border-dashed border-gray-800 rounded-2xl max-w-md mx-auto space-y-4">
            <Bot className="h-10 w-10 text-gray-600 mx-auto" />
            <div className="space-y-1">
              <h4 className="font-semibold text-white text-sm">No connected bots detected.</h4>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">Create or link a custom telegram bot node to start parsing growth logs.</p>
            </div>
            
            <button
              onClick={() => setActiveTab("bots")}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-xs transition inline-block cursor-pointer"
            >
              Add Telegram Bot Token
            </button>
          </div>
        )}

      </main>

      {/* Slate Custom Footer panel for builder copyrights */}
      <footer className="mt-auto border-t border-gray-900 bg-[#060810] px-6 py-4 text-center text-xs text-gray-650 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-gray-500 font-mono">© 2026 Telegram Bot Builder console index nodes. Under MIT License.</p>
        <div className="flex gap-4 font-mono text-[11px] text-gray-600">
          <span>LATENCY: 54ms</span>
          <span>SUBSCRIBERS VERIFIER: ACTIVE</span>
        </div>
      </footer>

    </div>
  );
}
