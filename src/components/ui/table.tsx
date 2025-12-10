import { type ComponentPropsWithoutRef } from "react";
import clsx from "clsx";

export function Table({
  className,
  ...props
}: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-lg shadow-black/30 backdrop-blur">
      <table
        className={clsx("min-w-full divide-y divide-white/5", className)}
        {...props}
      />
    </div>
  );
}

export function TableHead(props: ComponentPropsWithoutRef<"thead">) {
  return <thead className="bg-white/5 text-left text-xs font-semibold uppercase tracking-[0.3em] text-white/60" {...props} />;
}

export function TableBody(props: ComponentPropsWithoutRef<"tbody">) {
  return <tbody className="divide-y divide-white/5 bg-transparent text-white/80" {...props} />;
}

export function TableRow({
  className,
  ...props
}: ComponentPropsWithoutRef<"tr">) {
  return <tr className={clsx("text-sm transition hover:bg-white/5", className)} {...props} />;
}

export function TableHeaderCell({
  className,
  ...props
}: ComponentPropsWithoutRef<"th">) {
  return (
    <th className={clsx("px-6 py-4 font-semibold text-white/70", className)} {...props} />
  );
}

export function TableCell({
  className,
  ...props
}: ComponentPropsWithoutRef<"td">) {
  return <td className={clsx("px-6 py-4", className)} {...props} />;
}
