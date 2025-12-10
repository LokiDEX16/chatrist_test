import { Fragment } from "react";
import { formatDistanceToNow } from "date-fns";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchAnalyticsData } from "@/lib/data-service";
import type { AutomationRun } from "@/lib/types";

const numberFormatter = new Intl.NumberFormat("en-US");
const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});
const hourFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});
const dayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
});

const baseLightCard =
  "border border-white/60 bg-white/95 text-slate-900 shadow-xl shadow-violet-200/40";

const getMaxValue = (values: number[]) =>
  Math.max(1, ...values.map((value) => (Number.isFinite(value) ? value : 0)));

const formatHourLabel = (hour: number) => {
  const base = new Date(Date.UTC(2020, 0, 1, hour, 0, 0));
  return hourFormatter.format(base);
};

const formatDay = (label: string, date?: string) => {
  if (!date) return label;
  return dayFormatter.format(new Date(date));
};

const computeCtr = (linksOpened: number, totalSent: number) =>
  totalSent > 0 ? linksOpened / totalSent : 0;

type InsightCardProps = {
  title: string;
  subtitle: string;
  stats: Array<{
    label: string;
    value: string;
    helper?: string;
  }>;
};

function InsightCard({ title, subtitle, stats }: InsightCardProps) {
  return (
    <Card className={baseLightCard}>
      <CardHeader className="border-0 pb-0">
        <CardTitle className="text-base font-semibold text-slate-900">
          {title}
        </CardTitle>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-6 pt-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex-1 min-w-[140px]">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {stat.label}
            </p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">
              {stat.value}
            </p>
            {stat.helper ? (
              <p className="text-xs text-slate-500">{stat.helper}</p>
            ) : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

type HorizontalBarProps = {
  items: Array<{ label: string; value: number }>;
  max: number;
};

function HorizontalBarList({ items, max }: HorizontalBarProps) {
  if (!items.length) {
    return (
      <p className="text-sm text-slate-500">
        No location data available yet. Your next leads will populate this chart.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-4">
      <div className="flex flex-col justify-between gap-3 text-right text-sm font-medium text-slate-600">
        {items.map((item) => (
          <span key={`${item.label}-axis`} className="text-slate-500">
            {item.label}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3"
          >
            <div className="relative h-4 flex-1 rounded-full bg-slate-100">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500"
                style={{
                  width: `${Math.round((item.value / max) * 100)}%`,
                }}
              />
            </div>
            <span className="w-10 text-right text-sm font-semibold text-slate-700">
              {numberFormatter.format(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

type SimpleBarChartProps = {
  data: Array<{ id: string; label: string; value: number }>;
  max: number;
  gradient: string;
  labelSkip?: number;
};

function SimpleBarChart({
  data,
  max,
  gradient,
  labelSkip = 1,
}: SimpleBarChartProps) {
  if (!data.length) {
    return (
      <p className="text-sm text-slate-500">
        No signals for this time window yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(40px,1fr))] gap-3">
        {data.map((point, index) => (
          <div key={point.id} className="flex flex-col items-center gap-2">
            <div className="flex h-48 w-full items-end rounded-full bg-slate-100">
              <div
                className={`w-full rounded-full ${gradient}`}
                style={{
                  height: `${Math.round((point.value / max) * 100)}%`,
                }}
              />
            </div>
            <span
              className="text-[11px] text-slate-500"
              style={{ visibility: index % labelSkip === 0 ? "visible" : "hidden" }}
            >
              {point.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

type HeatmapProps = {
  rows: Array<{ label: string; date: string; buckets: number[] }>;
};

function HeatmapGrid({ rows }: HeatmapProps) {
  if (!rows.length) {
    return (
      <p className="text-sm text-white/70">No DM send activity for this period.</p>
    );
  }

  const peak = Math.max(
    1,
    ...rows.flatMap((row) => row.buckets.map((bucket) => bucket)),
  );
  const hours = Array.from({ length: 24 }, (_, hour) => hour);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[740px]">
        <div className="grid grid-cols-[80px_repeat(24,minmax(16px,1fr))] gap-1 text-[10px] text-white/40">
          <div />
          {hours.map((hour) => (
            <div key={hour} className="text-center">
              {hour.toString().padStart(2, "0")}
            </div>
          ))}
          {rows.map((row) => (
            <Fragment key={row.date}>
              <div className="text-xs text-white/70">
                {formatDay(row.label, row.date)}
              </div>
              {row.buckets.map((value, hour) => {
                const intensity = value / peak;
                return (
                  <div
                    key={`${row.date}-${hour}`}
                    className="h-5 rounded-sm"
                    style={{
                      backgroundColor: intensity
                        ? `rgba(52, 211, 153, ${0.15 + intensity * 0.85})`
                        : "rgba(55, 65, 81, 0.6)",
                    }}
                    title={`${formatDay(row.label, row.date)} – ${hour
                      .toString()
                      .padStart(2, "0")}:00 • ${numberFormatter.format(value)} sent`}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function AnalyticsPage() {
  const analytics = await fetchAnalyticsData();

  const hourlyData = analytics.dmHourlyTrend.map((point) => ({
    id: String(point.hour),
    label: formatHourLabel(point.hour),
    value: point.count,
  }));
  const linkData = analytics.linkOpenTrend.map((point) => ({
    id: String(point.hour),
    label: formatHourLabel(point.hour),
    value: point.count,
  }));
  const dmTrendData = analytics.dm7DayTrend.map((point, index) => ({
    id: `${point.label}-${index}`,
    label: formatDay(point.label, point.date),
    value: point.value,
  }));

  const hourlyMax = getMaxValue(hourlyData.map((point) => point.value));
  const linkMax = getMaxValue(linkData.map((point) => point.value));
  const dm7Max = getMaxValue(dmTrendData.map((point) => point.value));
  const cityMax = getMaxValue(analytics.topCities.map((city) => city.value));

  const ctr24 = computeCtr(analytics.last24h.linkOpens, analytics.last24h.outbound);
  const ctr7 = computeCtr(analytics.last7d.linkOpens, analytics.last7d.outbound);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Understand how Chatrist automations are performing for Instagram & Facebook."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <InsightCard
          title="📊 How's your last 24 hours?"
          subtitle="Based on your audience’s last 24 hours of activity."
          stats={[
            { label: "DMs Sent", value: numberFormatter.format(analytics.last24h.outbound) },
            { label: "Links opened", value: numberFormatter.format(analytics.last24h.linkOpens) },
            { label: "CTR", value: percentFormatter.format(ctr24) },
          ]}
        />
        <InsightCard
          title="📈 How's your last 7 days?"
          subtitle="Week over week DM and link performance."
          stats={[
            { label: "DMs Sent", value: numberFormatter.format(analytics.last7d.outbound) },
            { label: "Links opened", value: numberFormatter.format(analytics.last7d.linkOpens) },
            { label: "CTR", value: percentFormatter.format(ctr7) },
          ]}
        />
      </div>

      <Card className={baseLightCard}>
        <CardHeader className="border-0">
          <CardTitle className="text-base font-semibold text-slate-900">
            Your Recent 50 automations
          </CardTitle>
          <p className="text-sm text-slate-500">
            Note: Flow automation data not included.
          </p>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm text-slate-700">
            <thead className="text-xs uppercase text-slate-500">
              <tr className="[&_th]:px-3 [&_th]:py-2">
                <th>User</th>
                <th>Status</th>
                <th>Responded At</th>
                <th>Reason</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="[&_td]:px-3 [&_td]:py-2">
              {analytics.userResponses.length ? (
                analytics.userResponses.map((response) => (
                  <tr key={response.id} className="border-b border-slate-100 last:border-0">
                    <td className="font-semibold text-slate-900">{response.user}</td>
                    <td>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        {response.status}
                      </span>
                    </td>
                    <td className="text-xs text-slate-500">
                      {formatDistanceToNow(new Date(response.respondedAt), {
                        addSuffix: true,
                      })}
                    </td>
                    <td className="max-w-[220px] truncate text-xs text-slate-600">
                      {response.reason}
                    </td>
                    <td className="text-xs text-slate-500">{response.action}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-slate-500">
                    No inbound activity captured for this window.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className={baseLightCard}>
          <CardHeader className="border-0 pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Your Top Audience by City
            </CardTitle>
            <p className="text-sm text-slate-500">Last 7 days of your audience city.</p>
          </CardHeader>
          <CardContent>
            <HorizontalBarList
              items={analytics.topCities}
              max={cityMax}
            />
          </CardContent>
        </Card>

        <Card className={baseLightCard}>
          <CardHeader className="border-0 pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              DM Hourly trend
            </CardTitle>
            <p className="text-sm text-slate-500">Based on your last 24-hour DM sent.</p>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={hourlyData}
              max={hourlyMax}
              gradient="bg-gradient-to-t from-fuchsia-500 to-indigo-500"
              labelSkip={2}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className={baseLightCard}>
          <CardHeader className="border-0 pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Link open trend
            </CardTitle>
            <p className="text-sm text-slate-500">
              Based on your last 24 hours of link opens.
            </p>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={linkData}
              max={linkMax}
              gradient="bg-gradient-to-t from-violet-400 to-purple-600"
              labelSkip={2}
            />
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-emerald-500/40 bg-slate-950 text-white shadow-2xl shadow-emerald-500/10">
          <CardHeader className="border-0 pb-2">
            <CardTitle className="text-base font-semibold text-white">
              DM Sent Trend heatmap
            </CardTitle>
            <p className="text-sm text-white/60">
              Last 7 days of DM sent distribution (hours × days).
            </p>
          </CardHeader>
          <CardContent>
            <HeatmapGrid rows={analytics.dmHeatmapMatrix} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className={baseLightCard}>
          <CardHeader className="border-0 pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Last 7 days of DM&apos;s trend
            </CardTitle>
            <p className="text-sm text-slate-500">Based on your outbound DM activity.</p>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={dmTrendData}
              max={dm7Max}
              gradient="bg-gradient-to-t from-violet-500 to-indigo-500"
              labelSkip={1}
            />
          </CardContent>
        </Card>

        <Card className={baseLightCard}>
          <CardHeader className="border-0 pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent automation runs
            </CardTitle>
            <p className="text-sm text-slate-500">
              Live execution logs straight from Supabase.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {analytics.recentAutomations.length ? (
              analytics.recentAutomations.slice(0, 6).map((run) => {
                const raw = run as AutomationRun & {
                  executed_at?: string;
                  flow_id?: string;
                  trigger_id?: string;
                  action_summary?: string;
                };
                const executedAt = raw.executedAt ?? raw.executed_at;
                const status = raw.status ?? "pending";
                const triggerDisplay = raw.triggerSummary ?? raw.trigger_id ?? "-";
                const actionDisplay = raw.actionSummary ?? raw.action_summary ?? "See logs";
                const flowDisplay = raw.flowId ?? raw.flow_id ?? "Flow";
                return (
                  <div
                    key={raw.id}
                    className="rounded-2xl border border-slate-200 bg-white/80 p-4 text-sm text-slate-600 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
                      <span>{flowDisplay}</span>
                      {executedAt ? (
                        <span>
                          {formatDistanceToNow(new Date(executedAt), { addSuffix: true })}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-base font-semibold capitalize text-slate-900">
                      {status.replace("_", " ")}
                    </p>
                    <p className="text-xs text-slate-500">
                      Trigger {triggerDisplay} • Action {actionDisplay}
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-500">
                No automation runs recorded for this workspace.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
