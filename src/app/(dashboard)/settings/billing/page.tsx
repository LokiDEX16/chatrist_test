import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function BillingSettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Billing, subscriptions, and usage."
        actions={<SettingsNav />}
      />

      <Card>
        <CardContent className="space-y-4 p-6 text-sm text-slate-600">
          <p className="text-base font-semibold text-slate-900">
            Billing coming soon
          </p>
          <p>
            Stripe or LemonSqueezy can power subscriptions. Link out to the customer
            portal or embed the hosted page. Store plan metadata in Supabase to gate
            automation limits.
          </p>
          <Button variant="secondary">Open customer portal</Button>
        </CardContent>
      </Card>
    </div>
  );
}
