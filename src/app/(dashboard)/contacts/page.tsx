import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { fetchContacts } from "@/lib/data-service";

const platformFilters = [
  { label: "All", value: undefined },
  { label: "Instagram", value: "instagram" },
  { label: "Facebook", value: "facebook" },
];

export default async function ContactsPage({
  searchParams,
}: {
  searchParams?: { platform?: string };
}) {
  const platform = searchParams?.platform;
  const data = await fetchContacts();
  const filtered =
    platform && platform !== "all"
      ? data.filter((contact) => contact.platform === platform)
      : data;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Contacts"
        description="Qualified leads captured from Instagram and Facebook."
      />

      <div className="flex flex-wrap gap-3">
        {platformFilters.map((filter) => (
          <Link
            key={filter.label}
            href={filter.value ? `?platform=${filter.value}` : "/contacts"}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              (filter.value ?? "all") === (platform ?? "all")
                ? "border-transparent bg-gradient-to-r from-violet-600 to-cyan-400 text-white shadow-lg shadow-violet-500/30"
                : "border-white/20 bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <Table aria-label="Contacts table">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Name / handle</TableHeaderCell>
            <TableHeaderCell>Platform</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell className="text-right">Last seen</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filtered.map((contact) => (
            <TableRow key={contact.id}>
              <TableCell>
                <p className="font-semibold text-white">{contact.name}</p>
                <p className="text-xs text-white/60">{contact.handle}</p>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="capitalize">
                  {contact.platform}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-white/70">
                {contact.email ?? "—"}
              </TableCell>
              <TableCell className="text-right text-xs text-white/60">
                {new Date(contact.lastSeen).toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
