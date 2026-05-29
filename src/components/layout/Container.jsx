import { cn } from "../../lib/cn.js";

/** Conteneur centré, largeur max 1280 px (exigence T1.4). */
export default function Container({ className, as: As = "div", ...props }) {
  return <As className={cn("mx-auto w-full max-w-[1280px] px-4 sm:px-6", className)} {...props} />;
}
