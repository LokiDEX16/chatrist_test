export type WorkspaceRole = "admin" | "member";

export type Workspace = {
  id: string;
  name: string;
  role: WorkspaceRole;
  createdAt: string;
  memberCount: number;
};

export type IntegrationStatus = "connected" | "disconnected" | "error";

export type Integration = {
  id: string;
  workspaceId: string;
  platform: "instagram" | "facebook";
  handle: string;
  status: IntegrationStatus;
  connectedAt: string;
};

export type FlowStatus = "active" | "paused";
export type TriggerType = "comment_keyword" | "dm_keyword";
export type MatchType = "exact" | "contains";

export type FlowActionType =
  | "send_dm"
  | "reply_comment"
  | "save_contact"
  | "notify_admin";

export type FlowAction = {
  id: string;
  flowId: string;
  type: FlowActionType;
  template?: string;
};

export type FlowTrigger = {
  id: string;
  flowId: string;
  type: TriggerType;
  keywords: string[];
  matchType: MatchType;
};

export type Flow = {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  targetPlatforms: Array<Integration["platform"]>;
  status: FlowStatus;
  triggers: FlowTrigger[];
  actions: FlowAction[];
  lastRunAt: string;
};

export type AutomationRunStatus = "success" | "failed" | "pending";

export type AutomationRun = {
  id: string;
  flowId: string;
  triggerSummary: string;
  actionSummary: string;
  status: AutomationRunStatus;
  executedAt: string;
};

export type Contact = {
  id: string;
  workspaceId: string;
  name: string;
  handle: string;
  platform: Integration["platform"];
  email?: string;
  city?: string;
  firstSeen: string;
  lastSeen: string;
  tags?: string[];
};

export type MessageDirection = "inbound" | "outbound";

export type Message = {
  id: string;
  conversationId: string;
  platform: Integration["platform"];
  body: string;
  direction: MessageDirection;
  createdAt: string;
  triggerId?: string;
  metadata?: Record<string, unknown>;
};

export type Conversation = {
  id: string;
  contactId: string;
  contactName: string;
  handle: string;
  platform: Integration["platform"];
  lastMessageSnippet: string;
  updatedAt: string;
  messages: Message[];
};

export type DashboardStat = {
  label: string;
  value: string;
  change: string;
};
