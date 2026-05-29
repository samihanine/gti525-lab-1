import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn.js";
import { navItems } from "./navItems.js";

const linkClass = ({ isActive }) =>
  cn(
    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
    "hover:bg-primary/10 hover:text-primary",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    isActive ? "bg-primary text-white hover:bg-primary hover:text-white" : "text-foreground",
  );

/** Barre de navigation principale (T1.2 : états :hover et actif distincts). */
export default function Nav({ className }) {
  return (
    <nav aria-label="Navigation principale" className={className}>
      <ul className="flex flex-wrap items-center gap-1">
        {navItems.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClass}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
