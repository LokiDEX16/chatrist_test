import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SettingsNav } from "@/components/settings/settings-nav";

async function updateProfile(formData: FormData) {
  "use server";
  console.log("Profile payload:", Object.fromEntries(formData));
}

export default function ProfileSettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Manage your profile, integrations, and billing."
        actions={<SettingsNav />}
      />

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" action={updateProfile}>
            <label className="block text-sm font-medium text-slate-600">
              Name
              <input
                name="name"
                defaultValue="Product Ops"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              />
            </label>
            <label className="block text-sm font-medium text-slate-600">
              Email
              <input
                name="email"
                defaultValue="admin@acme.io"
                readOnly
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-400"
              />
            </label>
            <label className="block text-sm font-medium text-slate-600">
              Timezone
              <select
                name="timezone"
                defaultValue="UTC"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">New York</option>
                <option value="Europe/London">London</option>
              </select>
            </label>
            <Button type="submit">Save profile</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
