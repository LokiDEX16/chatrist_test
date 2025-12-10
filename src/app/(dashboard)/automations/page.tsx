import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { fetchFlows, formatDateTime } from "@/lib/data-service";

export default async function AutomationsPage() {
  const flowItems = await fetchFlows();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Automations"
        description="Rule-based flows for DM and comment engagement."
        actions={
          <Button asChild>
            <Link href="/automations/new">New automation</Link>
          </Button>
        }
      />

      {!flowItems.length ? (
        <Card>
          <CardContent className="space-y-3 text-white/70">
            <p>No automations yet. Connect Instagram or Facebook to start building flows.</p>
            <Button asChild>
              <Link href="/automations/new">Create your first automation</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Table aria-label="Automations table">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Trigger</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell className="text-right">Last run</TableHeaderCell>
          </TableRow>
        </TableHead>
      <TableBody>
        {flowItems.map((flow) => (
          <TableRow key={flow.id}>
            <TableCell>
              <Link
                href={`/automations/${flow.id}`}
                className="font-semibold text-white transition hover:text-cyan-200"
              >
                {flow.name}
              </Link>
              <p className="text-xs text-white/60">{flow.description}</p>
            </TableCell>
              <TableCell className="capitalize text-white/70">
                {flow.triggers[0]?.type.replace("_", " ")}
              </TableCell>
              <TableCell>
                <Badge
                  variant={flow.status === "active" ? "success" : "outline"}
                  className="capitalize"
                >
                  {flow.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right text-xs text-white/60">
                {formatDateTime(flow.lastRunAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
