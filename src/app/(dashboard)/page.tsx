import Link from "next/link";
import {
  Cpu,
  GitBranch,
  Headphones,
  Inbox,
  MessageSquare,
  Sparkles,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  fetchDashboardData,
  fetchWorkspaces,
  formatDateTime,
} from "@/lib/data-service";

export default async function DashboardPage() {
  const [dashboard, workspaces] = await Promise.all([
    fetchDashboardData(),
    fetchWorkspaces(),
  ]);
  const hasConnections = dashboard.connectedAccounts.length > 0;
  const workspaceCount = workspaces.length;
  const experiencePillars = [
    {
      title: "Visual Flow Builder",
      description:
        "Drag-and-drop welcome flows, FAQs, branching logic, and drip sequences—all without touching code.",
      icon: GitBranch,
    },
    {
      title: "Omnichannel Messaging",
      description:
        "Run Messenger, Instagram, WhatsApp, SMS, and email conversations from a single command center.",
      icon: Inbox,
    },
    {
      title: "Automated Campaigns",
      description:
        "Trigger replies, follow-ups, broadcasts, and multi-step sequences whenever users comment or DM.",
      icon: MessageSquare,
    },
    {
      title: "Lead Capture & Segmentation",
      description:
        "Collect emails, phone numbers, custom fields, and auto-tag contacts for hyper-personalized nurturing.",
      icon: Users,
    },
    {
      title: "Live Chat Handoff",
      description:
        "Let bots cover FAQs 24/7, then route conversations to a human agent when it’s time to take over.",
      icon: Headphones,
    },
    {
      title: "Templates & Growth Tools",
      description:
        "Spin up accelerators like comment-to-DM, landing page widgets, and prebuilt playbooks in minutes.",
      icon: Sparkles,
    },
    {
      title: "Analytics & Reporting",
      description:
        "Track opens, clicks, conversions, and flow health so you can iterate with confidence.",
      icon: Cpu,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Live visibility into engagement automations, workspace health, and conversations."
        actions={
          <>
            <Button variant="glass" asChild>
              <Link href="/onboarding/connect">Connect Meta Account</Link>
            </Button>
            <Button asChild>
              <Link href="/automations/new">New Automation</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Workspaces"
          value={String(workspaceCount)}
          change={workspaceCount ? "Active organizations" : undefined}
        />
        <StatCard
          label="Connected Accounts"
          value={String(dashboard.connectedAccounts.length)}
          change={
            dashboard.connectedAccounts.length
              ? "Meta verified"
              : undefined
          }
        />
        <StatCard label="DMs sent (7d)" value={String(dashboard.stats.totalDMs)} />
        <StatCard
          label="Comment replies (7d)"
          value={String(dashboard.stats.totalComments)}
        />
      </div>

      {!hasConnections ? (
        <Card>
          <CardHeader>
            <CardTitle>Connect Instagram or Facebook</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-white/70">
            <p>
              Automations require at least one connected Meta account. Use the
              button below to launch the OAuth flow directly from your browser.
            </p>
            <Button asChild>
              <Link href="/onboarding/connect">Connect Meta account</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasConnections ? (
              dashboard.connectedAccounts.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {account.handle}
                    </p>
                    <p className="text-xs uppercase tracking-widest text-white/50">
                      {account.platform}
                    </p>
                  </div>
                  <Badge variant="success" className="capitalize">
                    {account.status}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-white/60">
                No accounts connected yet. Start by linking Instagram or Facebook.
              </p>
            )}
            <Button variant="ghost" className="w-full justify-center" asChild>
              <Link href="/settings/integrations">Manage integrations</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Automations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboard.recentFlows.map((flow) => (
              <Link
                key={flow.id}
                href={`/automations/${flow.id}`}
                className="block rounded-2xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/30"
              >
                <p className="text-sm font-semibold text-white">{flow.name}</p>
                <p className="text-xs text-white/70">{flow.description}</p>
                <p className="mt-2 text-xs text-white/50">
                  Last run {formatDateTime(flow.lastRunAt)}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboard.activity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    {activity.triggerSummary}
                  </p>
                  <p className="text-xs text-white/70">{activity.actionSummary}</p>
                </div>
                <div className="text-right text-xs text-white/50">
                  {formatDateTime(activity.executedAt)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Last 7 days</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-white/70">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 px-3 py-3">
              <span>Total DMs sent</span>
              <span className="font-semibold text-white">
                {dashboard.stats.totalDMs}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 px-3 py-3">
              <span>Total comment replies</span>
              <span className="font-semibold text-white">
                {dashboard.stats.totalComments}
              </span>
            </div>
            <p className="text-xs text-white/50">
              Stats are pulled from Supabase automation_runs aggregates.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What you can build with Chatrist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {experiencePillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-400 text-white">
                  <pillar.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-white/70">{pillar.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
