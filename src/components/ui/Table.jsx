import { cn } from "../../lib/cn.js";

/** Tableau de données stylé, à utiliser dans un conteneur défilable. */
export function Table({ className, ...props }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-surface">
      <table className={cn("w-full border-collapse text-sm", className)} {...props} />
    </div>
  );
}

export function THead({ className, ...props }) {
  return <thead className={cn("bg-neutral-bg/60", className)} {...props} />;
}

export function TBody({ className, ...props }) {
  return <tbody className={cn("divide-y divide-border", className)} {...props} />;
}

export function Tr({ className, ...props }) {
  return <tr className={cn("hover:bg-neutral-bg/40", className)} {...props} />;
}

export function Th({ className, scope = "col", ...props }) {
  return (
    <th
      scope={scope}
      className={cn(
        "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted",
        className,
      )}
      {...props}
    />
  );
}

export function Td({ className, ...props }) {
  return <td className={cn("px-4 py-3 align-middle text-foreground", className)} {...props} />;
}
