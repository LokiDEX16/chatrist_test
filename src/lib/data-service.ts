/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from "next/navigation";
import { formatRelative } from "date-fns";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  AutomationRun,
  Flow,
  FlowAction,
  FlowTrigger,
  Integration,
  Workspace,
  Contact,
  Conversation,
  Message,
} from "./types";

export type DashboardData = {
  connectedAccounts: Integration[];
  recentFlows: Flow[];
  stats: {
    totalDMs: number;
    totalComments: number;
  };
  activity: AutomationRun[];
};

async function getSupabase() {
  return await createSupabaseServerClient();
}

async function resolveWorkspaceId(
  supabase: Awaited<ReturnType<typeof getSupabase>>,
  preferredId?: string,
) {
  if (preferredId) return preferredId;
  const { data, error } = await supabase
    .from("workspaces")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("Failed to resolve workspace", error);
    return null;
  }
  return data?.id ?? null;
}

const nowIso = () => new Date().toISOString();

const describeTrigger = (payload?: Record<string, unknown> | null) => {
  if (!payload || Object.keys(payload).length === 0) {
    return "Automation triggered";
  }
  if (typeof payload.comment === "string") {
    return `Comment keyword: ${payload.comment}`;
  }
  if (typeof payload.dm === "string") {
    return `DM keyword: ${payload.dm}`;
  }
  if (typeof payload.story === "string") {
    return `Story reply: ${payload.story}`;
  }
  return `Trigger: ${JSON.stringify(payload)}`;
};

const describeAction = (result?: Record<string, unknown> | null) => {
  if (!result || Object.keys(result).length === 0) {
    return "Action processed";
  }
  if (typeof result.reply === "string") {
    return result.reply;
  }
  if (typeof result.message_id === "string") {
    return `Message sent (${result.message_id})`;
  }
  if (typeof result.status === "string") {
    return result.status;
  }
  return `Action: ${JSON.stringify(result)}`;
};

const mapAutomationRunRow = (row: Record<string, any>): AutomationRun => ({
  id: row.id,
  flowId: row.flow_id,
  triggerSummary: describeTrigger(row.trigger_payload),
  actionSummary: describeAction(row.action_result),
  status: row.status ?? "pending",
  executedAt: row.executed_at ?? row.created_at ?? nowIso(),
});

const mapIntegrationRow = (row: Record<string, any>): Integration => ({
  id: row.id,
  workspaceId: row.workspace_id,
  platform: row.platform,
  handle: row.handle ?? "",
  status: row.status ?? "connected",
  connectedAt: row.created_at ?? row.updated_at ?? nowIso(),
});

const mapFlowTriggerRow = (row: Record<string, any>): FlowTrigger => ({
  id: row.id,
  flowId: row.flow_id,
  type: row.type,
  keywords: row.keywords ?? [],
  matchType: row.match_type ?? "contains",
});

const mapFlowActionRow = (row: Record<string, any>): FlowAction => ({
  id: row.id,
  flowId: row.flow_id,
  type: row.type,
  template: row.template ?? undefined,
});

const mapFlowRow = (
  row: Record<string, any>,
  options?: { triggers?: Record<string, any>[]; actions?: Record<string, any>[]; lastRunAt?: string | null },
): Flow => ({
  id: row.id,
  workspaceId: row.workspace_id,
  name: row.name,
  description: row.description ?? "",
  targetPlatforms: row.target_platforms ?? [],
  status: row.status ?? "active",
  triggers: (options?.triggers ?? row.triggers ?? []).map(mapFlowTriggerRow),
  actions: (options?.actions ?? row.actions ?? []).map(mapFlowActionRow),
  lastRunAt: options?.lastRunAt ?? row.updated_at ?? row.created_at ?? nowIso(),
});

const mapContactRow = (row: Record<string, any>): Contact => ({
  id: row.id,
  workspaceId: row.workspace_id,
  name: row.display_name ?? row.handle ?? "Contact",
  handle: row.handle ?? "",
  platform: row.platform,
  email: row.email ?? undefined,
  city: row.city ?? undefined,
  firstSeen: row.first_seen_at ?? nowIso(),
  lastSeen: row.last_seen_at ?? nowIso(),
  tags: row.tags ?? [],
});

const mapMessageRow = (
  row: Record<string, any>,
  platform: Integration["platform"],
): Message => ({
  id: row.id,
  conversationId: row.conversation_id,
  platform,
  body: row.body ?? "",
  direction: row.direction,
  createdAt: row.created_at ?? nowIso(),
  triggerId: row.trigger_id ?? undefined,
  metadata: row.metadata ?? undefined,
});

const mapConversationRow = (row: Record<string, any>): Conversation => {
  const contact = row.contacts ?? {};
  const platform = row.platform ?? "instagram";
  const sortedMessages = [...(row.messages ?? [])].sort(
    (a, b) =>
      new Date(a.created_at ?? "").getTime() -
      new Date(b.created_at ?? "").getTime(),
  );
  return {
    id: row.id,
    contactId: row.contact_id,
    contactName: contact.display_name ?? contact.handle ?? "Unknown contact",
    handle: contact.handle ?? "",
    platform,
    lastMessageSnippet: row.last_message ?? "",
    updatedAt: row.last_message_at ?? row.created_at ?? nowIso(),
    messages: sortedMessages.map((message: Record<string, any>) =>
      mapMessageRow(message, platform),
    ),
  };
};

export async function fetchDashboardData(
  workspaceId?: string,
): Promise<DashboardData> {
  const supabase = await getSupabase();
  const resolvedWorkspaceId = await resolveWorkspaceId(supabase, workspaceId);

  if (!resolvedWorkspaceId) {
    return {
      connectedAccounts: [],
      recentFlows: [],
      stats: { totalDMs: 0, totalComments: 0 },
      activity: [],
    };
  }

  const [{ data: integrations }, { data: flows }, { data: runs }] =
    await Promise.all([
      supabase
        .from("integrations")
        .select("*")
        .eq("workspace_id", resolvedWorkspaceId)
        .order("created_at", { ascending: false }),
      supabase
        .from("flows")
        .select("*")
        .eq("workspace_id", resolvedWorkspaceId)
        .order("updated_at", { ascending: false })
        .limit(5),
      supabase
        .from("automation_runs")
        .select("*")
        .eq("workspace_id", resolvedWorkspaceId)
        .order("executed_at", { ascending: false })
        .limit(5),
    ]);

  const automationRuns = (runs ?? []).map(mapAutomationRunRow);
  const flowLastRun = new Map<string, string>();
  automationRuns.forEach((run) => {
    if (!flowLastRun.has(run.flowId)) {
      flowLastRun.set(run.flowId, run.executedAt);
    }
  });
  const recentFlows = (flows ?? []).map((flow) =>
    mapFlowRow(flow, { lastRunAt: flowLastRun.get(flow.id) }),
  );

  return {
    connectedAccounts: (integrations ?? []).map(mapIntegrationRow),
    recentFlows,
    stats: {
      totalDMs: automationRuns.filter((run) => run.status === "success").length,
      totalComments: automationRuns.length,
    },
    activity: automationRuns,
  };
}

export async function fetchWorkspaces(): Promise<Workspace[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) {
    console.error("fetchWorkspaces error", error);
    return [];
  }
  const workspaceRows = data ?? [];
  const workspaceIds = workspaceRows.map((workspace) => workspace.id);
  const [{ data: memberships }, { data: userData }] = await Promise.all([
    workspaceIds.length
      ? supabase
          .from("workspace_members")
          .select("workspace_id, user_id, role")
          .in("workspace_id", workspaceIds)
      : Promise.resolve({ data: [] }),
    supabase.auth.getUser(),
  ]);
  const currentUserId = userData?.user?.id;
  const membershipMap = new Map<
    string,
    { count: number; role: Workspace["role"] }
  >();
  (memberships ?? []).forEach((member) => {
    const entry =
      membershipMap.get(member.workspace_id) ?? {
        count: 0,
        role: "member" as Workspace["role"],
      };
    entry.count += 1;
    if (member.user_id === currentUserId) {
      entry.role = member.role ?? "member";
    }
    membershipMap.set(member.workspace_id, entry);
  });

  return workspaceRows.map((workspace) => {
    const membership = membershipMap.get(workspace.id);
    return {
      id: workspace.id,
      name: workspace.name,
      role: membership?.role ?? "member",
      createdAt: workspace.created_at,
      memberCount: membership?.count ?? 0,
    };
  });
}

export async function fetchWorkspaceById(id: string) {
  const supabase = await getSupabase();

  const [
    { data: workspace },
    { data: integrations },
    { data: flowData },
    { data: runs },
    { data: memberships },
    { data: userData },
  ] = await Promise.all([
    supabase.from("workspaces").select("*").eq("id", id).maybeSingle(),
    supabase.from("integrations").select("*").eq("workspace_id", id),
    supabase
      .from("flows")
      .select("*, triggers(*), actions(*)")
      .eq("workspace_id", id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("automation_runs")
      .select("*")
      .eq("workspace_id", id)
      .order("executed_at", { ascending: false })
      .limit(10),
    supabase
      .from("workspace_members")
      .select("workspace_id, user_id, role")
      .eq("workspace_id", id),
    supabase.auth.getUser(),
  ]);

  if (!workspace) {
    notFound();
  }

  const currentUserId = userData?.user?.id;
  const memberCount = memberships?.length ?? 0;
  const memberRole =
    memberships?.find((member) => member.user_id === currentUserId)?.role ??
    "member";

  const runList = (runs ?? []).map(mapAutomationRunRow);
  const lastRunMap = new Map<string, string>();
  runList.forEach((run) => {
    if (!lastRunMap.has(run.flowId)) {
      lastRunMap.set(run.flowId, run.executedAt);
    }
  });
  const flowList = (flowData ?? []).map((flow) =>
    mapFlowRow(flow, {
      lastRunAt: lastRunMap.get(flow.id),
      triggers: flow.triggers,
      actions: flow.actions,
    }),
  );

  return {
    workspace: {
      id: workspace.id,
      name: workspace.name,
      role: memberRole,
      createdAt: workspace.created_at,
      memberCount,
    },
    integrations: (integrations ?? []).map(mapIntegrationRow),
    flows: flowList,
    automationRuns: runList,
  };
}

export async function fetchFlows(workspaceId?: string) {
  const supabase = await getSupabase();
  const resolvedWorkspaceId = await resolveWorkspaceId(supabase, workspaceId);
  if (!resolvedWorkspaceId) return [];

  const { data, error } = await supabase
    .from("flows")
    .select("*, triggers(*), actions(*)")
    .eq("workspace_id", resolvedWorkspaceId)
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("fetchFlows error", error);
    return [];
  }
  const flowRows = data ?? [];
  const flowIds = flowRows.map((flow) => flow.id);
  const { data: runRows } = await supabase
    .from("automation_runs")
    .select("flow_id, executed_at")
    .in("flow_id", flowIds);
  const lastRunMap = new Map<string, string>();
  (runRows ?? [])
    .sort((a, b) => new Date(b.executed_at ?? "").getTime() - new Date(a.executed_at ?? "").getTime())
    .forEach((run) => {
      if (!lastRunMap.has(run.flow_id)) {
        lastRunMap.set(run.flow_id, run.executed_at);
      }
    });

  return flowRows.map((flow) =>
    mapFlowRow(flow, {
      lastRunAt: lastRunMap.get(flow.id),
      triggers: flow.triggers,
      actions: flow.actions,
    }),
  );
}

export async function fetchFlowById(id: string) {
  const supabase = await getSupabase();
  const { data: flow, error } = await supabase
    .from("flows")
    .select("*, triggers(*), actions(*)")
    .eq("id", id)
    .maybeSingle();
  if (error || !flow) {
    notFound();
  }

  const { data: runs } = await supabase
    .from("automation_runs")
    .select("*")
    .eq("flow_id", id)
    .order("executed_at", { ascending: false })
    .limit(5);

  return {
    flow: mapFlowRow(flow, {
      lastRunAt: runs?.[0]?.executed_at ?? flow.updated_at ?? flow.created_at,
      triggers: flow.triggers,
      actions: flow.actions,
    }),
    recentRuns: (runs ?? []).map(mapAutomationRunRow),
  };
}

export async function fetchContacts(workspaceId?: string): Promise<Contact[]> {
  const supabase = await getSupabase();
  const resolvedWorkspaceId = await resolveWorkspaceId(supabase, workspaceId);
  if (!resolvedWorkspaceId) return [];

  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("workspace_id", resolvedWorkspaceId)
    .order("last_seen_at", { ascending: false });
  if (error) {
    console.error("fetchContacts error", error);
    return [];
  }
  return (data ?? []).map(mapContactRow);
}

export async function fetchConversations(
  workspaceId?: string,
): Promise<Conversation[]> {
  const supabase = await getSupabase();
  const resolvedWorkspaceId = await resolveWorkspaceId(supabase, workspaceId);
  if (!resolvedWorkspaceId) return [];

  const { data, error } = await supabase
    .from("conversations")
    .select("*, contacts(display_name, handle), messages(*)")
    .eq("workspace_id", resolvedWorkspaceId)
    .order("last_message_at", { ascending: false });

  if (error) {
    console.error("fetchConversations error", error);
    return [];
  }

  return (data ?? []).map(mapConversationRow);
}

export async function fetchAutomationRunsByFlow(
  flowId: string,
): Promise<AutomationRun[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("automation_runs")
    .select("*")
    .eq("flow_id", flowId)
    .order("executed_at", { ascending: false })
    .limit(10);
  if (error) {
    console.error("fetchAutomationRunsByFlow error", error);
    return [];
  }
  return (data ?? []).map(mapAutomationRunRow);
}

export async function fetchIntegrations(workspaceId?: string) {
  const supabase = await getSupabase();
  const resolvedWorkspaceId = await resolveWorkspaceId(supabase, workspaceId);
  if (!resolvedWorkspaceId) return [];

  const { data, error } = await supabase
    .from("integrations")
    .select("*")
    .eq("workspace_id", resolvedWorkspaceId)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("fetchIntegrations error", error);
    return [];
  }
  return (data ?? []).map(mapIntegrationRow);
}

export function formatDateTime(value: string) {
  return formatRelative(new Date(value), new Date());
}

type TrendPoint = { label: string; value: number; date?: string };
type HourPoint = { hour: number; count: number };
type HeatmapRow = { label: string; date: string; buckets: number[] };

export type AnalyticsData = {
  last24h: {
    outbound: number;
    inbound: number;
    linkOpens: number;
    newContacts: number;
  };
  last7d: {
    outbound: number;
    inbound: number;
    linkOpens: number;
    newContacts: number;
  };
  recentAutomations: AutomationRun[];
  userResponses: Array<{
    id: string;
    user: string;
    status: string;
    respondedAt: string;
    reason: string;
    action: string;
  }>;
  topCities: TrendPoint[];
  dmHourlyTrend: HourPoint[];
  linkOpenTrend: HourPoint[];
  dmHeatmap: TrendPoint[];
  dm7DayTrend: TrendPoint[];
  dmHeatmapMatrix: HeatmapRow[];
};

const isLinkOpenEvent = (metadata?: Record<string, unknown>) => {
  if (!metadata) return false;
  if (metadata.link_open || metadata.link_opened) return true;
  if (typeof metadata.event === "string" && metadata.event.toLowerCase().includes("link")) {
    return true;
  }
  return false;
};

function initializeHours() {
  return Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0 }));
}

function initializeDays() {
  const formatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return { label: formatter.format(date), value: 0, date };
  });
}

export async function fetchAnalyticsData(
  workspaceId?: string,
): Promise<AnalyticsData> {
  const supabase = await getSupabase();
  const resolvedWorkspaceId = await resolveWorkspaceId(supabase, workspaceId);
  if (!resolvedWorkspaceId) {
    return {
      last24h: { outbound: 0, inbound: 0, linkOpens: 0, newContacts: 0 },
      last7d: { outbound: 0, inbound: 0, linkOpens: 0, newContacts: 0 },
      recentAutomations: [],
      userResponses: [],
      topCities: [],
      dmHourlyTrend: initializeHours(),
      linkOpenTrend: initializeHours(),
      dmHeatmap: [],
      dm7DayTrend: [],
      dmHeatmapMatrix: [],
    };
  }

  const now = new Date();
  const since24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const since7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: messages }, { data: automationRuns }, { data: contactRows }] =
    await Promise.all([
      supabase
        .from("messages")
        .select("id, conversation_id, direction, created_at, metadata")
        .eq("workspace_id", resolvedWorkspaceId)
        .gte("created_at", since7Days),
      supabase
        .from("automation_runs")
        .select("*")
        .eq("workspace_id", resolvedWorkspaceId)
        .order("executed_at", { ascending: false })
        .limit(50),
      supabase
        .from("contacts")
        .select("id, display_name, handle, city, first_seen_at, last_seen_at")
        .eq("workspace_id", resolvedWorkspaceId),
    ]);

  const messageList =
    messages?.map((message) => ({
      id: message.id,
      direction: message.direction as Message["direction"],
      createdAt: message.created_at,
      metadata: message.metadata ?? undefined,
      conversationId: message.conversation_id,
    })) ?? [];

  const contactsList =
    contactRows?.map((contact) => ({
      id: contact.id,
      name: contact.display_name ?? contact.handle ?? "Unknown",
      city: contact.city ?? "Unknown",
      firstSeen: contact.first_seen_at ?? contact.last_seen_at ?? new Date().toISOString(),
    })) ?? [];

  const messages24 = messageList.filter(
    (message) => new Date(message.createdAt) >= new Date(since24Hours),
  );
  const messages7 = messageList;

  const countMessages = (
    list: typeof messageList,
    direction: Message["direction"],
  ) => list.filter((message) => message.direction === direction).length;

  const linkOpens24 = messages24.filter((message) =>
    isLinkOpenEvent(message.metadata),
  ).length;
  const linkOpens7 = messages7.filter((message) =>
    isLinkOpenEvent(message.metadata),
  ).length;

  const newContacts24 = contactsList.filter(
    (contact) => new Date(contact.firstSeen) >= new Date(since24Hours),
  ).length;
  const newContacts7 = contactsList.filter(
    (contact) => new Date(contact.firstSeen) >= new Date(since7Days),
  ).length;

  const dmHourlyTrend = initializeHours();
  messages24.forEach((message) => {
    const hour = new Date(message.createdAt).getHours();
    if (dmHourlyTrend[hour]) {
      dmHourlyTrend[hour].count += 1;
    }
  });

  const linkOpenTrend = initializeHours();
  messages24.forEach((message) => {
    if (isLinkOpenEvent(message.metadata)) {
      const hour = new Date(message.createdAt).getHours();
      linkOpenTrend[hour].count += 1;
    }
  });

  const heatmapDays = initializeDays();
  const dm7DayTrend = initializeDays();
  const dmHeatmapMatrix: HeatmapRow[] = heatmapDays.map((day) => ({
    label: day.label,
    date: day.date.toISOString(),
    buckets: Array(24).fill(0),
  }));
  messages7.forEach((message) => {
    const created = new Date(message.createdAt);
    heatmapDays.forEach((day, index) => {
      const sameDay = day.date.toDateString() === created.toDateString();
      if (!sameDay) return;
      const hour = created.getHours();
      if (message.direction === "outbound") {
        dmHeatmapMatrix[index].buckets[hour] += 1;
        day.value += 1;
        dm7DayTrend[index].value += 1;
      }
    });
  });

  const topCitiesMap = new Map<string, number>();
  contactsList.forEach((contact) => {
    const city = contact.city || "Unknown";
    topCitiesMap.set(city, (topCitiesMap.get(city) ?? 0) + 1);
  });
  const topCities = Array.from(topCitiesMap.entries())
    .map(([city, count]) => ({ label: city, value: count }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const userResponses = messages24
    .filter((message) => message.direction === "inbound")
    .slice(0, 50)
    .map((message) => ({
      id: message.id,
      user: (message.metadata?.sender as string) ?? message.conversationId,
      status: (message.metadata?.status as string) ?? "Awaiting",
      respondedAt: message.createdAt,
      reason:
        (message.metadata?.reason as string) ??
        (message.metadata?.intent as string) ??
        "Inbound message",
      action: (message.metadata?.next_action as string) ?? "Review",
    }));

  return {
    last24h: {
      outbound: countMessages(messages24, "outbound"),
      inbound: countMessages(messages24, "inbound"),
      linkOpens: linkOpens24,
      newContacts: newContacts24,
    },
    last7d: {
      outbound: countMessages(messages7, "outbound"),
      inbound: countMessages(messages7, "inbound"),
      linkOpens: linkOpens7,
      newContacts: newContacts7,
    },
    recentAutomations: automationRuns ?? [],
    userResponses,
    topCities,
    dmHourlyTrend,
    linkOpenTrend,
    dmHeatmap: heatmapDays.map(({ label, value, date }) => ({
      label,
      value,
      date: date.toISOString(),
    })),
    dm7DayTrend: dm7DayTrend.map(({ label, value, date }) => ({
      label,
      value,
      date: date.toISOString(),
    })),
    dmHeatmapMatrix,
  };
}
