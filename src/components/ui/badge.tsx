import { type ComponentProps } from "react";
import clsx from "clsx";

type BadgeProps = ComponentProps<"span"> & {
  variant?: "default" | "success" | "warning" | "outline";
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const lookup: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-white/10 text-white",
    success: "bg-emerald-400/20 text-emerald-200",
    warning: "bg-amber-400/20 text-amber-100",
    outline: "border border-white/30 text-white/80",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        lookup[variant],
        className,
      )}
      {...props}
    />
  );
}
