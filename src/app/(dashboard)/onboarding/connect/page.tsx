import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetaConnectButtons } from "@/components/onboarding/meta-connect-buttons";

export default function ConnectAccountsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Connect Meta Accounts"
        description="Link Instagram or Facebook pages so automations can listen to webhooks and send DMs/comments."
      />

      <Card>
        <CardHeader>
          <CardTitle>Why connect?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-white/70">
          <p>
            We use Supabase Edge Functions to start the OAuth flow with Meta. Once
            completed, a long-lived access token plus the page/account IDs are stored
            inside the <code className="rounded bg-white/10 px-1 py-0.5">integrations</code>{" "}
            table. Automations can then send DMs or replies with those credentials.
          </p>
          <p>
            Connections require <code>META_APP_ID</code>, <code>META_APP_SECRET</code>, and{" "}
            <code>APP_BASE_URL</code>. For this MVP we surface them via{" "}
            <code>NEXT_PUBLIC_*</code> variables so the onboarding UI can build the OAuth URL directly in the browser.
            Be sure to rotate credentials often if you keep this setup.
          </p>
        </CardContent>
      </Card>

      <MetaConnectButtons />
    </div>
  );
}
