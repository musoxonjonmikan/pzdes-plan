import React, { useState } from "react";
import { 
  Key, 
  Plus, 
  Trash2, 
  Settings, 
  HelpCircle, 
  CheckCircle, 
  ExternalLink,
  Radio, 
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { BotInfo, TelegramChannel } from "../types";

interface BotManagerProps {
  bots: BotInfo[];
  selectedBot: BotInfo;
  onSelectBot: (id: string) => void;
  onConnectBot: (
    token: string, 
    starterMsg?: string, 
    channels?: TelegramChannel[],
    referralsNeeded?: number,
    rewardAmount?: string,
    rewardChannel?: string
  ) => Promise<void>;
  onUpdateBotConfig: (
    id: string, 
    starterMsg: string, 
    channels: TelegramChannel[],
    referralsNeeded?: number,
    rewardAmount?: string,
    rewardChannel?: string
  ) => Promise<void>;
  onDeleteBot: (id: string) => Promise<void>;
  isConnecting: boolean;
}

export default function BotManager({
  bots,
  selectedBot,
  onSelectBot,
  onConnectBot,
  onUpdateBotConfig,
  onDeleteBot,
  isConnecting
}: BotManagerProps) {
  const [newToken, setNewToken] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  // Local state for configuration edits
  const [currentStartMsg, setCurrentStartMsg] = useState(selectedBot?.startMessage || "");
  const [requiredChannels, setRequiredChannels] = useState<TelegramChannel[]>(selectedBot?.requiredChannels || []);
  
  // Custom UCfoydabot parameters state
  const [referralsNeeded, setReferralsNeeded] = useState<number>(selectedBot?.referralsNeeded || 5);
  const [rewardAmount, setRewardAmount] = useState<string>(selectedBot?.rewardAmount || "10,000 UC");
  const [rewardChannel, setRewardChannel] = useState<string>(selectedBot?.rewardChannel || "@UCfoydaRewardChannel");

  // States to add new required sponsor channel
  const [newChanName, setNewChanName] = useState("");
  const [newChanUser, setNewChanUser] = useState("");
  const [newChanId, setNewChanId] = useState("");

  // Re-sync states when selected bot changes
  React.useEffect(() => {
    if (selectedBot) {
      setCurrentStartMsg(selectedBot.startMessage);
      setRequiredChannels(selectedBot.requiredChannels || []);
      setReferralsNeeded(selectedBot.referralsNeeded || 5);
      setRewardAmount(selectedBot.rewardAmount || "10,000 UC");
      setRewardChannel(selectedBot.rewardChannel || "@UCfoydaRewardChannel");
    }
  }, [selectedBot]);

  const handleAddChannel = () => {
    if (!newChanName || !newChanUser) return;
    
    const formattedUser = newChanUser.startsWith("@") ? newChanUser : `@${newChanUser}`;
    const newChan: TelegramChannel = {
      id: newChanId || formattedUser, // use id fallback to username
      username: formattedUser,
      name: newChanName
    };

    setRequiredChannels([...requiredChannels, newChan]);
    setNewChanName("");
    setNewChanUser("");
    setNewChanId("");
  };

  const handleRemoveChannel = (index: number) => {
    setRequiredChannels(requiredChannels.filter((_, i) => i !== index));
  };

  const handleSaveChanges = async () => {
    setSaveStatus("saving");
    try {
      await onUpdateBotConfig(
        selectedBot.id, 
        currentStartMsg, 
        requiredChannels,
        referralsNeeded,
        rewardAmount,
        rewardChannel
      );
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2500);
    } catch (err) {
      setSaveStatus("idle");
    }
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToken.trim()) return;
    try {
      await onConnectBot(newToken.trim(), currentStartMsg, requiredChannels);
      setNewToken("");
      setIsAdding(false);
    } catch (error) {
      // Handled in parents
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Bot Selector Panel & Creation Wizard */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-white text-sm">Your Connected Bots</h4>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Connect
            </button>
          </div>

          {isAdding && (
            <form onSubmit={handleConnectSubmit} className="bg-gray-950 border border-gray-800 rounded-lg p-3 space-y-3">
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Enter HTTP API Bot Token</label>
                <div className="relative">
                  <Key className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <input
                    id="input-token"
                    type="password"
                    placeholder="e.g. 5482319042:AAHGf_31_..."
                    value={newToken}
                    onChange={(e) => setNewToken(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 focus:border-blue-500 text-white rounded-md text-xs pl-9 pr-3 py-2 outline-none"
                  />
                </div>
              </div>
              
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-2.5 py-1.5 border border-gray-800 hover:bg-gray-900 rounded-md text-[11px] text-gray-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isConnecting}
                  className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-md text-[11px] disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                >
                  {isConnecting ? (
                    <RefreshCw className="h-3 w-3 animate-spin" />
                  ) : "Register"}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {bots.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-gray-800 rounded-lg text-xs text-gray-500">
                No active telegram bots. Add one above.
              </div>
            ) : (
              bots.map((bot) => {
                const isSelected = selectedBot?.id === bot.id;
                return (
                  <button
                    key={bot.id}
                    onClick={() => onSelectBot(bot.id)}
                    className={`w-full text-left p-3.5 rounded-lg flex items-center justify-between border transition duration-150 cursor-pointer ${
                      isSelected 
                        ? "bg-blue-900/10 border-blue-500 text-white" 
                        : "bg-gray-950 border-gray-800 hover:border-gray-700 text-gray-300"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="font-semibold text-xs truncate">{bot.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono truncate">@{bot.username}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-gray-900 border border-gray-800 px-2 py-0.5 rounded-md font-mono text-gray-400">
                        {bot.usersCount} users
                      </span>
                      {bot.isActive ? (
                        <div className="h-2 w-2 rounded-full bg-emerald-500" title="Active polling / Webhook" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-gray-600" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* How To Setup Help Section */}
        <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-white">
            <HelpCircle className="h-4.5 w-4.5 text-blue-400" />
            <h5 className="font-semibold text-xs uppercase tracking-wider">How to create a Bot Token?</h5>
          </div>
          <ol className="list-decimal pl-4 text-xs text-gray-400 space-y-2.5">
            <li>
              Search for <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-0.5 font-semibold">@BotFather<ExternalLink className="h-2.5 w-2.5" /></a> on Telegram.
            </li>
            <li>Send the command <code className="bg-gray-950 font-mono px-1 py-0.2 rounded text-red-400">/newbot</code> and configure your bot name + username.</li>
            <li>Copy the generated HTTP API Token (e.g. <code className="bg-gray-950 font-mono text-[10px] text-gray-500">54823190:AAH...</code>) and register it in this builder.</li>
            <li>Make sure your bot is an <b>administrator</b> in any force-join Sponsor Channels!</li>
          </ol>
        </div>
      </div>

      {/* Configuration Edit Panel */}
      <div className="lg:col-span-2 space-y-6">
        {selectedBot ? (
          <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-xl">
                  <Settings className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-base">Configure {selectedBot.name}</h4>
                  <p className="text-xs text-gray-400 font-mono">@{selectedBot.username}</p>
                </div>
              </div>

              {selectedBot.id !== "default-demo-bot" && (
                <button
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to disconnect ${selectedBot.name}? This removes historical broadcasts & user files from logs.`)) {
                      onDeleteBot(selectedBot.id);
                    }
                  }}
                  className="px-3 py-1.5 hover:bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Disconnect Bot
                </button>
              )}
            </div>

            {/* Custom /start greeting text */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Start Greeting Template (/start)</label>
                <div className="text-[10px] text-gray-400 space-x-1 font-mono">
                  <span>Variables:</span>
                  <code className="text-blue-400 bg-gray-950 px-1 py-0.5 rounded">&#123;username&#125;</code>
                  <code className="text-blue-400 bg-gray-950 px-1 py-0.5 rounded">&#123;id&#125;</code>
                  <code className="text-blue-400 bg-gray-950 px-1 py-0.5 rounded">&#123;referral_link&#125;</code>
                </div>
              </div>
              <textarea
                id="textarea-start-message"
                rows={4}
                value={currentStartMsg}
                onChange={(e) => setCurrentStartMsg(e.target.value)}
                className="w-full bg-[#0d121c] border border-gray-800 focus:border-indigo-500 text-white rounded-lg p-3 text-xs font-sans outline-none leading-relaxed"
                placeholder="Write message greeting here. Support HTML elements like <b>Bold</b> or <i>Italics</i>."
              />
            </div>

            {/* Force Sponsor Channels Config */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">Required Forces-Join Sponsor Channels</label>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Subscribers are blocked with a membership verification gate until they subscribe to these sponsor channels. Make sure your bot is added as an <b>Admin</b> in these channels!
                </p>
              </div>

              <div className="bg-[#0b0f19] border border-gray-800 rounded-lg p-4 space-y-4">
                {/* Channel List */}
                <div className="space-y-2.5">
                  {requiredChannels.length === 0 ? (
                    <div className="text-center py-4 text-xs text-gray-500">
                      No sponsor subscriptions enforced yet. Users can access bot commands directly.
                    </div>
                  ) : (
                    requiredChannels.map((chan, index) => (
                      <div key={index} className="flex items-center justify-between text-xs bg-gray-950 border border-gray-800 px-3.5 py-2.5 rounded-lg">
                        <div className="space-y-0.5">
                          <p className="text-white font-semibold">{chan.name}</p>
                          <div className="flex gap-2 items-center text-[10px] text-gray-500 font-mono">
                            <span>{chan.username}</span>
                            {chan.id && <span>• ID: {chan.id}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveChannel(index)}
                          className="hover:bg-red-500/10 p-1.5 text-red-400 rounded-md border border-transparent hover:border-red-500/20 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Input forms to add Sponsor channel */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-gray-800/60">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 uppercase font-semibold">Channel Title</span>
                    <input
                      id="input-chan-name"
                      type="text"
                      placeholder="e.g. Official Announcements"
                      value={newChanName}
                      onChange={(e) => setNewChanName(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 text-white rounded p-1.5 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 uppercase font-semibold">Username</span>
                    <input
                      id="input-chan-user"
                      type="text"
                      placeholder="e.g. @ChannelHQ"
                      value={newChanUser}
                      onChange={(e) => setNewChanUser(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 text-white rounded p-1.5 text-xs outline-none"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      id="btn-add-chan"
                      onClick={handleAddChannel}
                      className="w-full bg-[#1e293b] hover:bg-gray-800 text-indigo-400 font-semibold text-xs p-2 rounded border border-gray-800 transition cursor-pointer"
                    >
                      Enforce Sponsorship
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* UCfoydabot Referral Core Configuration Section */}
            <div className="space-y-4 pt-4 border-t border-gray-800">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">UCFOYDABOT Referral Core Configuration</label>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Configure target metrics for referral campaign bots. Users must invite the specified target quantity of unique friends to unlock rewards.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Referrals Needed Threshold</span>
                  <input
                    id="input-referrals-needed"
                    type="number"
                    min={1}
                    max={100}
                    value={referralsNeeded}
                    onChange={(e) => setReferralsNeeded(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-[#0d121c] border border-gray-800 text-white rounded p-2 text-xs outline-none focus:border-indigo-500 font-mono"
                  />
                  <span className="text-[9px] text-gray-500 block">Number of friends required (e.g., 5)</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Reward Value / Prize Amount</span>
                  <input
                    id="input-reward-amount"
                    type="text"
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(e.target.value)}
                    placeholder="e.g. 10,000 UC"
                    className="w-full bg-[#0d121c] border border-gray-800 text-white rounded p-2 text-xs outline-none focus:border-indigo-500 font-mono"
                  />
                  <span className="text-[9px] text-gray-500 block">Prizes details presented to users</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Reward Post Channel</span>
                  <input
                    id="input-reward-channel"
                    type="text"
                    value={rewardChannel}
                    onChange={(e) => setRewardChannel(e.target.value)}
                    placeholder="e.g. @UCfoydaRewardChannel"
                    className="w-full bg-[#0d121c] border border-gray-800 text-white rounded p-2 text-xs outline-none focus:border-indigo-500 font-mono"
                  />
                  <span className="text-[9px] text-gray-500 block">Verification and award updates log</span>
                </div>
              </div>
            </div>

            {/* Controls Button Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-800">
              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500/80" />
                Updating updates settings in real-time.
              </span>
              
              <button
                id="btn-save-bot-details"
                onClick={handleSaveChanges}
                disabled={saveStatus === "saving"}
                className={`px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg transition duration-200 cursor-pointer ${
                  saveStatus === "saved" 
                    ? "bg-emerald-600 text-white" 
                    : "bg-indigo-600 hover:bg-indigo-500 text-white"
                }`}
              >
                {saveStatus === "saving" ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Deploying...
                  </>
                ) : saveStatus === "saved" ? (
                  <>
                    <CheckCircle className="h-3.5 w-3.5" />
                    Applied Perfectly!
                  </>
                ) : (
                  "Save Bot Details"
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[#121826]/90 border border-gray-800 rounded-xl p-10 text-center text-gray-400">
            Please register a new telegram bot token on the left panel or click our preloaded Demo Bot to load stats.
          </div>
        )}
      </div>

    </div>
  );
}
