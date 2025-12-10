import {
  AutomationRun,
  Contact,
  Conversation,
  Flow,
  Integration,
  Workspace,
} from "./types";

export const workspaces: Workspace[] = [
  {
    id: "ws_default",
    name: "Acme Growth",
    role: "admin",
    createdAt: "2024-04-12T10:00:00Z",
    memberCount: 12,
  },
  {
    id: "ws_partners",
    name: "Agency Partners",
    role: "member",
    createdAt: "2023-11-03T10:00:00Z",
    memberCount: 7,
  },
];

export const integrations: Integration[] = [
];

export const flows: Flow[] = [];

export const automationRuns: AutomationRun[] = [
  {
    id: "run_1",
    flowId: "flow_1",
    triggerSummary: "Comment from @phoebe on IG post",
    actionSummary: "Reply + DM sent",
    status: "success",
    executedAt: "2024-08-18T12:24:00Z",
  },
  {
    id: "run_2",
    flowId: "flow_1",
    triggerSummary: "Comment from @nathan",
    actionSummary: "Reply + DM sent",
    status: "success",
    executedAt: "2024-08-18T11:58:00Z",
  },
  {
    id: "run_3",
    flowId: "flow_2",
    triggerSummary: "DM keyword from @artisanbakes",
    actionSummary: "DM sent",
    status: "failed",
    executedAt: "2024-08-15T09:12:00Z",
  },
];

export const contacts: Contact[] = [
  {
    id: "contact_1",
    workspaceId: "ws_default",
    name: "Phoebe Ray",
    handle: "@phoebe.ray",
    platform: "instagram",
    email: "phoebe@example.com",
    firstSeen: "2024-07-01T08:00:00Z",
    lastSeen: "2024-08-18T12:24:00Z",
    tags: ["demo"],
  },
  {
    id: "contact_2",
    workspaceId: "ws_default",
    name: "Bakers Lab",
    handle: "Bakers Lab",
    platform: "facebook",
    firstSeen: "2024-07-10T10:00:00Z",
    lastSeen: "2024-08-17T13:00:00Z",
    tags: ["pricing"],
  },
];

export const conversations: Conversation[] = [
  {
    id: "conv_1",
    contactId: "contact_1",
    contactName: "Phoebe Ray",
    handle: "@phoebe.ray",
    platform: "instagram",
    lastMessageSnippet: "Sounds great, can you send more info?",
    updatedAt: "2024-08-18T12:26:00Z",
    messages: [
      {
        id: "msg_1",
        conversationId: "conv_1",
        platform: "instagram",
        body: "Can you send me the price list?",
        direction: "inbound",
        createdAt: "2024-08-18T12:24:00Z",
      },
      {
        id: "msg_2",
        conversationId: "conv_1",
        platform: "instagram",
        body: "Thanks for reaching out! Sending the pricing doc now.",
        direction: "outbound",
        createdAt: "2024-08-18T12:25:00Z",
      },
    ],
  },
  {
    id: "conv_2",
    contactId: "contact_2",
    contactName: "Bakers Lab",
    handle: "Bakers Lab",
    platform: "facebook",
    lastMessageSnippet: "Appreciate the quick response!",
    updatedAt: "2024-08-17T12:05:00Z",
    messages: [
      {
        id: "msg_3",
        conversationId: "conv_2",
        platform: "facebook",
        body: "Does the automation handle multiple stores?",
        direction: "inbound",
        createdAt: "2024-08-17T12:02:00Z",
      },
      {
        id: "msg_4",
        conversationId: "conv_2",
        platform: "facebook",
        body: "Yes, each store can map to a workspace and custom automation set.",
        direction: "outbound",
        createdAt: "2024-08-17T12:04:00Z",
      },
    ],
  },
];
