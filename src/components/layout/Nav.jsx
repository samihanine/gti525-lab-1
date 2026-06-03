import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn.js";
import { navItems } from "./navItems.js";

const linkClass = ({ isActive }) =>
  cn(
    "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
    "hover:bg-primary/10 hover:text-primary",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    isActive ? "bg-primary text-white hover:bg-primary hover:text-white" : "text-foreground",
  );

/** Barre de navigation principale (T1.2). `vertical` pour le menu mobile. */
export default function Nav({ className, vertical = false, onNavigate }) {
  return (
    <nav aria-label="Navigation principale" className={className}>
      <ul className={cn("flex gap-1", vertical ? "flex-col" : "flex-wrap items-center")}>
        {navItems.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClass} onClick={onNavigate}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
