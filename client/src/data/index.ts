import companyData from "./company.json";
import businessData from "./business.json";
import clientsData from "./clients.json";
import instructorsData from "./instructors.json";
import programsData from "./programs.json";
import noticesData from "./notices.json";
import ebcMatchData from "./ebcMatch.json";
import type {
  CompanyInfo,
  BusinessPillar,
  FocusTrackMeta,
  FocusTrackKey,
  ClientTrackRecord,
  HistoryMilestone,
  Instructor,
  Program,
  QARubricDomain,
  DispatchStep,
  Notice,
  PillarKey,
} from "./types";

export type {
  CompanyInfo,
  BusinessPillar,
  FocusTrackMeta,
  FocusTrackKey,
  InstructorTier,
  AudienceKey,
  DurationTier,
  ClientTrackRecord,
  HistoryMilestone,
  Instructor,
  Program,
  QARubricDomain,
  DispatchStep,
  Notice,
  PillarKey,
} from "./types";

export const company: CompanyInfo = companyData as CompanyInfo;
export const businessPillars: BusinessPillar[] = businessData as BusinessPillar[];
export const focusTracks: FocusTrackMeta[] = ebcMatchData.focusTracks as FocusTrackMeta[];
export const qaRubric: QARubricDomain[] = ebcMatchData.qaRubric as QARubricDomain[];
export const dispatchSteps: DispatchStep[] = ebcMatchData.dispatchSteps as DispatchStep[];
export const qaGuarantees: Array<{ title: string; description: string }> =
  ebcMatchData.guarantees;
export const clientRecords: ClientTrackRecord[] = clientsData.clients as ClientTrackRecord[];
export const historyMilestones: HistoryMilestone[] = clientsData.milestones as HistoryMilestone[];
export const instructors: Instructor[] = instructorsData as Instructor[];
export const programs: Program[] = programsData as Program[];
export const notices: Notice[] = noticesData as Notice[];

export const pillarLabelMap: Record<PillarKey, string> = {
  hrd: "기업교육 · HRD",
  "ax-consulting": "경영 · AX 컨설팅",
  "kgab-senior": "시니어 · K-GAB",
  "publishing-sw": "출판 · AI/SW 개발",
};

export const focusTrackLabelMap: Record<FocusTrackKey, string> = {
  leadership: "리더십 · 소통",
  "hrd-job": "직무 · HRD · 안전",
  "ai-trend": "AI · 경영트렌드 (AX)",
  special: "특화 · K-GAB · 뇌과학 · 출판/SW",
};

export function getBusinessPillarById(id: string): BusinessPillar | undefined {
  return businessPillars.find((item) => item.id === id);
}

export function getFocusTrackById(id: string): FocusTrackMeta | undefined {
  return focusTracks.find((item) => item.id === id);
}

export function getInstructorById(id: string): Instructor | undefined {
  return instructors.find((item) => item.id === id);
}

export function getInstructorsByCategory(category: string): Instructor[] {
  if (!category || category.toLowerCase() === "all") {
    return instructors;
  }
  const lower = category.toLowerCase();
  return instructors.filter(
    (item) =>
      item.category.toLowerCase() === lower || item.focusTrack.toLowerCase() === lower,
  );
}

export function getProgramById(id: string): Program | undefined {
  return programs.find((item) => item.id === id);
}

export function getProgramsByIds(ids: string[]): Program[] {
  return ids
    .map((id) => getProgramById(id))
    .filter((item): item is Program => Boolean(item));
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

export function getProgramFallbackUrl(title: string): string {
  const safeTitle = (title || company.brandName).replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E3A8A"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="30" font-weight="700">${safeTitle}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
