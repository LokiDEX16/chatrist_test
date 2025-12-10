type StatCardProps = {
  label: string;
  value: string;
  change?: string;
};

export function StatCard({ label, value, change }: StatCardProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/30">
      <p className="text-sm text-white/60">{label}</p>
      <p className="mt-2 text-4xl font-semibold text-white">{value}</p>
      {change ? (
        <p className="mt-2 text-xs font-medium text-emerald-300">{change}</p>
      ) : null}
    </div>
  );
}
