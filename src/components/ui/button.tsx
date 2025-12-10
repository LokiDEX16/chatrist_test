import {
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
  cloneElement,
  isValidElement,
} from "react";
import clsx from "clsx";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "glass" | "neutral";
  size?: "sm" | "md" | "icon";
  asChild?: boolean;
  children?: ReactNode;
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-gradient-to-r from-violet-600 to-cyan-400 text-white shadow-lg shadow-violet-500/30 hover:opacity-90 focus-visible:ring-cyan-300/70",
  secondary:
    "bg-white/10 text-white border border-white/20 hover:bg-white/20 focus-visible:ring-white/30",
  ghost:
    "bg-transparent text-white/70 hover:bg-white/10 focus-visible:ring-white/20",
  glass:
    "bg-white/10 text-white border border-white/20 backdrop-blur hover:bg-white/20 focus-visible:ring-white/30",
  neutral:
    "bg-white text-slate-900 border border-slate-200 shadow-lg shadow-slate-900/5 hover:bg-slate-50 focus-visible:ring-slate-300",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2",
  icon: "h-10 w-10 rounded-full",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  children,
  type,
  ...rest
}: ButtonProps) {
  const mergedClassName = clsx(baseClasses, variants[variant], sizes[size], className);

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<Record<string, unknown>>;
    const childClassName =
      typeof child.props.className === "string" ? child.props.className : undefined;
    return cloneElement(child, {
      className: clsx(mergedClassName, childClassName),
      ...(rest as Record<string, unknown>),
    });
  }

  return (
    <button type={type ?? "button"} className={mergedClassName} {...rest}>
      {children}
    </button>
  );
}
