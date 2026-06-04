import React from "react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { 
  Users, 
  TrendingUp, 
  Share2, 
  Zap, 
  UserCheck, 
  Play, 
  RefreshCw 
} from "lucide-react";
import { BotDetails } from "../types";

interface DashboardProps {
  botDetails: BotDetails;
  onSimulateUser: () => void;
  isSimulating: boolean;
}

export default function Dashboard({ botDetails, onSimulateUser, isSimulating }: DashboardProps) {
  const { info, analytics, users } = botDetails;

  // Calculate high-fidelity real-time insights
  const totalUsers = users.length;
  
  // Real active users (last active within 24h/same day)
  const activeUsersCount = users.filter(u => {
    const elapsed = Date.now() - new Date(u.lastActive).getTime();
    return elapsed < 24 * 60 * 60 * 1000;
  }).length;

  const referralUsersCount = users.filter(u => u.referredBy).length;
  const referralRatio = totalUsers > 0 ? ((referralUsersCount / totalUsers) * 100).toFixed(1) : "0.0";

  // Calculate highest individual referrer count
  const topReferrerCount = users.length > 0 ? Math.max(...users.map(u => u.referralsCount)) : 0;

  return (
    <div className="space-y-6">
      {/* Simulation Helper Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
            <h4 className="font-semibold text-blue-200 text-sm">Interactive Sandbox Active</h4>
          </div>
          <p className="text-xs text-blue-300">
            Click is to simulate live traffic! Users will join, refer friends, and subscribe to your force-join channels.
          </p>
        </div>
        <button
          id="btn-simulate-join"
          onClick={onSimulateUser}
          disabled={isSimulating}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-lg flex items-center gap-2 transition duration-250 cursor-pointer"
        >
          {isSimulating ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          Simulate User Join
        </button>
      </div>

      {/* Numerical Performance KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition duration-200">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">Total Audience</span>
              <h3 className="text-3xl font-bold text-white tracking-tight">
                {totalUsers.toLocaleString()}
              </h3>
            </div>
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/10">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> +12.4%
            </span>
            <span className="text-gray-500">vs historical baseline</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition duration-200">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">Viral Growth Ratio</span>
              <h3 className="text-3xl font-bold text-white tracking-tight">
                {referralRatio}%
              </h3>
            </div>
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/10">
              <Share2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <span className="text-emerald-400 font-semibold">
              {referralUsersCount} members
            </span>
            <span className="text-gray-500">joined via invite links</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition duration-200">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">Daily Interactors</span>
              <h3 className="text-3xl font-bold text-white tracking-tight">
                {activeUsersCount}
              </h3>
            </div>
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/10">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <span className="text-emerald-400 font-medium">98.2% healthy</span>
            <span className="text-gray-500">webhook latency &lt;80ms</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition duration-200">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">Peak Referral Cap</span>
              <h3 className="text-3xl font-bold text-white tracking-tight">
                {topReferrerCount}
              </h3>
            </div>
            <div className="p-2.5 bg-violet-500/10 text-violet-400 rounded-lg border border-violet-500/10">
              <Zap className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <span className="text-violet-400 font-semibold">Top Influencer</span>
            <span className="text-gray-500">earned referral bonuses</span>
          </div>
        </div>
      </div>

      {/* Main Analytics Graphs Area */}
      <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="space-y-1">
            <h4 className="font-semibold text-white text-base">Subscriber Engagement Metrics</h4>
            <p className="text-xs text-gray-400">Chronological summary tracking audience size, server updates, and referrals.</p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-blue-500" />
              <span className="text-gray-300">Total Subscribers</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-emerald-500" />
              <span className="text-gray-300">Message Interactions</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-indigo-500" />
              <span className="text-gray-300">Viral Referrals</span>
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={analytics}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorSubscribers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorInteractions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorReferrals" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#6b7280" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f2937",
                  border: "1px solid #374151",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#f3f4f6"
                }}
              />
              <Area 
                type="monotone" 
                dataKey="Subscribers" 
                stroke="#3b82f6" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorSubscribers)" 
              />
              <Area 
                type="monotone" 
                dataKey="Interactions" 
                stroke="#10b981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorInteractions)" 
              />
              <Area 
                type="monotone" 
                dataKey="Referrals" 
                stroke="#6366f1" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorReferrals)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
