import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FlowBuilderForm } from "@/components/automations/flow-form";
import { FlowStatusToggle } from "@/components/automations/flow-status-toggle";
import { fetchFlowById, formatDateTime } from "@/lib/data-service";

export default async function AutomationDetailPage({
  params,
}: {
  params: { flowId: string };
}) {
  const { flowId } = params;
  if (!flowId) {
    notFound();
  }

  const data = await fetchFlowById(flowId);

  return (
    <div className="space-y-8">
      <PageHeader
        title={data.flow.name}
        description={`${data.flow.triggers[0]?.type.replace("_", " ")} • ${data.flow.targetPlatforms.join(", ")}`}
        actions={<FlowStatusToggle initialStatus={data.flow.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <FlowBuilderForm initialValue={data.flow} mode="edit" />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent runs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.recentRuns.map((run) => (
                <div key={run.id} className="rounded-2xl border border-slate-100 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900">
                    {run.triggerSummary}
                  </p>
                  <p className="text-xs text-slate-500">{run.actionSummary}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {formatDateTime(run.executedAt)}
                  </p>
                </div>
              ))}
              {!data.recentRuns.length ? (
                <p className="text-sm text-slate-500">
                  No execution history for this flow yet.
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Execution pipeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <p>
                Triggers from Meta webhooks land in the{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5">messages</code> table.
                We fan out to the{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5">
                  /functions/v1/execute-flow
                </code>{" "}
                Edge Function to run actions, log automation runs, and send outbound
                DMs via stored tokens.
              </p>
              <p>
                Route handlers inside <code>app/api/</code> should only proxy requests to Supabase
                Edge Functions when a server-side secret is required.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
