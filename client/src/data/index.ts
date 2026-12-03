import instructorsData from "./instructors.json";
import programsData from "./programs.json";
import testimonialsData from "./testimonials.json";
import noticesData from "./notices.json";
import type { Instructor, Program, Testimonial, Notice } from "./types";

export type { Instructor, Program, Testimonial, Notice, CategoryKey } from "./types";

export const instructors: Instructor[] = instructorsData as Instructor[];
export const programs: Program[] = programsData as Program[];
export const testimonials: Testimonial[] = testimonialsData as Testimonial[];
export const notices: Notice[] = noticesData as Notice[];

export function getInstructorById(id: string): Instructor | undefined {
  return instructors.find((item) => item.id === id);
}

export function getInstructorsByCategory(category: string): Instructor[] {
  if (!category || category.toLowerCase() === "all") {
    return instructors;
  }
  return instructors.filter(
    (item) => item.category.toLowerCase() === category.toLowerCase(),
  );
}

export function getProgramById(id: string): Program | undefined {
  return programs.find((item) => item.id === id);
}

export function getFeaturedTestimonials(): Testimonial[] {
  return testimonials.filter((item) => item.isFeatured === "true");
}

export function getPublishedNotices(): Notice[] {
  return notices
    .filter((item) => item.isPublished === "true")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getImportantNotices(): Notice[] {
  return getPublishedNotices().filter((item) => item.isImportant === "true");
}

export function getNoticesByCategory(category: string): Notice[] {
  const published = getPublishedNotices();
  if (!category || category === "all") {
    return published;
  }
  return published.filter((item) => item.category === category);
}

/**
 * Generates an inline SVG fallback avatar when an external image fails to load.
 */
export function getAvatarFallbackUrl(name: string): string {
  const initial = (name || "E").trim().slice(0, 1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" rx="100" fill="#2563EB"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="76" font-weight="700">${initial}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getProgramFallbackUrl(title: string): string {
  const safeTitle = (title || "EBC Edu").replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="32" font-weight="700">${safeTitle}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
