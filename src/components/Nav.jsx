import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Accueil", end: true },
  { to: "/a-propos", label: "À propos" },
  { to: "/reseau-cyclable", label: "Réseau cyclable" },
  { to: "/statistiques", label: "Statistiques" },
  { to: "/points-interet", label: "Points d'intérêt" },
  { to: "/assistant", label: "Assistant" },
];

const linkClass = ({ isActive }) =>
  [
    "rounded px-3 py-2 text-sm font-medium transition-colors",
    "hover:bg-primary/10 hover:text-primary",
    isActive ? "bg-primary text-white hover:bg-primary hover:text-white" : "text-text",
  ].join(" ");

export default function Nav() {
  return (
    <nav aria-label="Navigation principale">
      <ul className="flex flex-wrap gap-1">
        {links.map(({ to, label, end }) => (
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
