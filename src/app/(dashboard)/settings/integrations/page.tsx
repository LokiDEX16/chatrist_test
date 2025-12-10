import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SettingsNav } from "@/components/settings/settings-nav";
import { fetchIntegrations, formatDateTime } from "@/lib/data-service";

async function disconnectIntegration(formData: FormData) {
  "use server";
  console.log("Disconnecting integration", formData.get("integrationId"));
}

export default async function IntegrationsPage() {
  const integrations = await fetchIntegrations();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Manage connected Instagram and Facebook pages."
        actions={<SettingsNav />}
      />

      <Card>
        <CardHeader>
          <CardTitle>Connected accounts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {integrations.map((integration) => (
            <div
              key={integration.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {integration.handle}
                </p>
                <p className="text-xs text-slate-500">
                  {integration.platform} • Connected{" "}
                  {formatDateTime(integration.connectedAt)}
                </p>
              </div>
              <form action={disconnectIntegration}>
                <input type="hidden" name="integrationId" value={integration.id} />
                <Button type="submit" variant="ghost">
                  Disconnect
                </Button>
              </form>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Connect another Instagram or Facebook account
            </p>
            <p className="text-sm text-slate-500">
              Uses the Supabase Edge Function <code>/functions/v1/start-meta-oauth</code>.
            </p>
          </div>
          <Button asChild>
            <Link href="/onboarding/connect">Connect account</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
