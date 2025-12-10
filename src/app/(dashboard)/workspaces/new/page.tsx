import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

async function createWorkspace(formData: FormData) {
  "use server";
  console.log("Creating workspace", Object.fromEntries(formData));
}

export default function NewWorkspacePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Create workspace"
        description="Spin up an isolated environment for a brand or storefront. Each workspace has its own integrations, contacts, and automations."
      />

      <Card>
        <CardContent className="p-8 space-y-6 text-white/80">
          <p className="text-sm text-white/60">
            Workspace owners can connect Meta accounts, invite teammates, and manage billing independently. You can always edit these settings later.
          </p>
          <form className="space-y-5" action={createWorkspace}>
            <label className="block text-sm font-medium uppercase tracking-[0.3em] text-white/50">
              Name
              <input
                name="name"
                required
                placeholder="Acme EMEA"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-cyan-300/70 focus:bg-white/10"
              />
            </label>
            <label className="block text-sm font-medium uppercase tracking-[0.3em] text-white/50">
              Default role
              <select
                name="role"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/70 focus:bg-white/10"
              >
                <option value="admin">Admin</option>
                <option value="member">Member</option>
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">Create workspace</Button>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
