export interface TelegramChannel {
  id: string; // e.g. -10012345678 or @mychannel
  username: string; // e.g. @channelusername
  name: string; // display name e.g. "Official News Channel"
  inviteLink?: string;
}

export interface BotInfo {
  id: string;
  token: string;
  name: string;
  username: string;
  startMessage: string;
  requiredChannels: TelegramChannel[];
  usersCount: number;
  isActive: boolean;
  createdAt: string;
  referralsCount?: number;
  referralsNeeded?: number;
  rewardAmount?: string;
  rewardChannel?: string;
}

export interface BotUser {
  id: string;
  username: string;
  firstName: string;
  referredBy?: string;
  referralsCount: number;
  joinedAt: string;
  lastActive: string;
  isRealUser: boolean; // true if real Telegram interaction, false if simulated console user
}

export interface BroadcastSession {
  id: string;
  message: string;
  sentCount: number;
  failedCount: number;
  timestamp: string;
  status: 'completed' | 'sending' | 'failed';
}

export interface ChartDataPoint {
  date: string;
  Subscribers: number;
  Interactions: number;
  Referrals: number;
}

export interface BotDetails {
  id: string;
  info: BotInfo;
  users: BotUser[];
  broadcasts: BroadcastSession[];
  analytics: ChartDataPoint[];
}

export interface SystemAdminStats {
  totalBots: number;
  totalUniqueUsers: number;
  totalBroadcastsSent: number;
  connectedBots: {
    id: string;
    name: string;
    username: string;
    token: string;
    usersCount: number;
    createdAt: string;
    isActive: boolean;
    referralsNeeded?: number;
    rewardAmount?: string;
    rewardChannel?: string;
    usersList?: BotUser[];
  }[];
}
