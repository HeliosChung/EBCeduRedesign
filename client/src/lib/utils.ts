import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Resolves root-relative public asset paths (e.g. "/images/...") with Vite's BASE_URL
 * so assets work seamlessly both on root domains ("/") and subpaths ("/EBCeduRedesign/").
 */
export function assetUrl(path: string): string {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }
  const base = import.meta.env.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  if (cleanBase !== "/" && path.startsWith(cleanBase)) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${cleanBase}${cleanPath}`;
}
