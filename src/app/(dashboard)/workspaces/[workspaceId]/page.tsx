import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchWorkspaceById, formatDateTime } from "@/lib/data-service";
import type { Flow } from "@/lib/types";

export default async function WorkspaceDetailPage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { workspaceId } = params;
  if (!workspaceId) {
    notFound();
  }

  const data = await fetchWorkspaceById(workspaceId);
  const topFlow = data.flows[0];

  return (
    <div className="space-y-8">
      <PageHeader
        title={data.workspace.name}
        description={`${data.workspace.memberCount} members • ${data.integrations.length} integrations`}
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/workspaces">All workspaces</Link>
            </Button>
            <Button asChild>
              <Link href="/automations/new">New automation</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.integrations.map((integration) => (
              <div
                key={integration.id}
                className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {integration.handle}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {integration.platform}
                  </p>
                </div>
                <Badge variant="success" className="capitalize">
                  {integration.status}
                </Badge>
              </div>
            ))}
            {!data.integrations.length ? (
              <p className="text-sm text-slate-500">
                No accounts connected yet. Visit the onboarding screen to connect Meta.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top performing automation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topFlow ? (
              <>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {topFlow.name}
                  </p>
                  <p className="text-sm text-slate-500">{topFlow.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                  {topFlow.targetPlatforms.map(
                    (platform: Flow["targetPlatforms"][number]) => (
                    <span
                      key={platform}
                      className="rounded-full border border-slate-200 px-3 py-1"
                    >
                      {platform}
                    </span>
                  ),
                  )}
                </div>
                <Button variant="secondary" asChild className="w-full">
                  <Link href={`/automations/${topFlow.id}`}>View flow detail</Link>
                </Button>
              </>
            ) : (
              <p className="text-sm text-slate-500">
                No automations yet. Create one to start engaging with leads instantly.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent automation runs</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 p-0">
          {data.automationRuns.map((run) => (
            <div
              key={run.id}
              className="flex items-center justify-between px-6 py-4 text-sm"
            >
              <div>
                <p className="font-semibold text-slate-900">{run.triggerSummary}</p>
                <p className="text-xs text-slate-500">{run.actionSummary}</p>
              </div>
              <span className="text-xs text-slate-400">
                {formatDateTime(run.executedAt)}
              </span>
            </div>
          ))}
          {!data.automationRuns.length ? (
            <p className="px-6 py-4 text-sm text-slate-500">
              No execution history yet.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
