import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Fusionne des classes Tailwind en résolvant les conflits (ex. px-2 + px-4).
 * Base de tout le design system.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
