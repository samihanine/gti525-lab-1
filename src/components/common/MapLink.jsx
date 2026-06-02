import { buttonVariants } from "../ui/Button.jsx";
import { cn } from "../../lib/cn.js";

/** Bouton « Voir sur la carte » (T2.4) : ouvre la position dans OpenStreetMap. */
export default function MapLink({ lat, lng, label = "Carte" }) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      aria-label={`Voir cet emplacement sur la carte (nouvel onglet)`}
    >
      {label}
    </a>
  );
}
