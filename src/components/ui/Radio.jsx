import { cn } from "../../lib/cn.js";

export default function Radio({ label, className, id, ...props }) {
  return (
    <label
      htmlFor={id}
      className={cn("flex cursor-pointer items-center gap-2 text-sm text-foreground", className)}
    >
      <input
        id={id}
        type="radio"
        className="h-4 w-4 border-border text-primary accent-primary focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
