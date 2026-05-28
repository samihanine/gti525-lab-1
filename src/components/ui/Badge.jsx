import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn.js";

const badge = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        success: "bg-success-bg text-success-fg",
        warning: "bg-warning-bg text-warning-fg",
        neutral: "bg-neutral-bg text-neutral-fg",
        outline: "border border-primary/40 text-primary",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export default function Badge({ className, variant, ...props }) {
  return <span className={cn(badge({ variant }), className)} {...props} />;
}
