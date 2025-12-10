import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchWorkspaces } from "@/lib/data-service";

export default async function WorkspacesPage() {
  const items = await fetchWorkspaces();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Workspaces"
        description="Each workspace represents a brand or storefront with its own automations."
        actions={
          <Button asChild>
            <Link href="/workspaces/new">Create workspace</Link>
          </Button>
        }
      />

      <Table aria-label="Workspaces list">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Role</TableHeaderCell>
            <TableHeaderCell className="text-right">Created</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((workspace) => (
            <TableRow key={workspace.id} className="hover:bg-slate-50">
              <TableCell>
                <div className="font-semibold text-slate-900">
                  <Link
                    href={`/workspaces/${workspace.id}`}
                    className="transition hover:text-slate-600"
                  >
                    {workspace.name}
                  </Link>
                </div>
                <p className="text-xs text-slate-500">
                  {workspace.memberCount} members
                </p>
              </TableCell>
              <TableCell className="capitalize text-slate-600">
                {workspace.role}
              </TableCell>
              <TableCell className="text-right text-xs text-slate-500">
                {new Date(workspace.createdAt).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Card>
        <CardHeader>
          <CardTitle>API references</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600">
          <p>
            Workspaces live inside the <code className="rounded bg-slate-100 px-1 py-0.5">workspaces</code>{" "}
            table with memberships joined from <code className="rounded bg-slate-100 px-1 py-0.5">workspace_members</code>.
          </p>
          <p>
            Use Supabase Row Level Security (RLS) policies to ensure users can only see
            the workspaces they belong to.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
