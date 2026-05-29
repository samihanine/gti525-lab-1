import { Link } from "react-router-dom";

/** Logo + nom de l'application. */
export default function Brand() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 rounded-md text-lg font-bold text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <svg
        viewBox="0 0 24 24"
        width="28"
        height="28"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="6" cy="17" r="3.5" />
        <circle cx="18" cy="17" r="3.5" />
        <path d="M6 17l4-8h6l-3 8M10 9l2 0M14.5 6h2.2l1 3" />
      </svg>
      <span>MTL Vélo</span>
    </Link>
  );
}
