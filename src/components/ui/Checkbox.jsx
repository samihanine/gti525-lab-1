import { cn } from "../../lib/cn.js";

/** Case à cocher accessible : <label> englobant + input natif stylé. */
export default function Checkbox({ label, className, id, ...props }) {
  return (
    <label
      htmlFor={id}
      className={cn("flex cursor-pointer items-center gap-2 text-sm text-foreground", className)}
    >
      <input
        id={id}
        type="checkbox"
        className="h-4 w-4 rounded border-border text-primary accent-primary focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
