import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

import { cn } from "@/lib/quiz/helpers";

type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "danger";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    fullWidth?: boolean;
  }
>;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-cyan-300 text-slate-950 shadow-[0_18px_38px_rgba(34,211,238,0.25)] hover:bg-cyan-200 focus-visible:outline-cyan-300",
  secondary:
    "bg-white/10 text-white ring-1 ring-white/12 hover:bg-white/16 focus-visible:outline-cyan-300",
  ghost:
    "bg-transparent text-slate-200 ring-1 ring-white/10 hover:bg-white/10 focus-visible:outline-cyan-300",
  success:
    "bg-emerald-300 text-slate-950 shadow-[0_18px_38px_rgba(74,222,128,0.2)] hover:bg-emerald-200 focus-visible:outline-emerald-300",
  danger:
    "bg-rose-300 text-slate-950 shadow-[0_18px_38px_rgba(251,113,133,0.2)] hover:bg-rose-200 focus-visible:outline-rose-300",
};

export function Button({
  children,
  className,
  variant = "primary",
  fullWidth = false,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        variantClasses[variant],
        fullWidth ? "w-full" : "",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
