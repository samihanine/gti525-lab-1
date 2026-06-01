import { cn } from "../../../lib/cn.js";

/** Bulle de conversation. role: "system" | "user" | "bot". */
export default function ChatMessage({ role, children }) {
  const styles = {
    system: "self-stretch bg-sky-50 text-sky-900 border border-sky-100",
    user: "self-end bg-success-bg text-foreground",
    bot: "self-start bg-surface text-foreground border border-border",
  };
  return (
    <div
      className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed", styles[role])}
    >
      {children}
    </div>
  );
}
