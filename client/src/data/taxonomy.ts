export type PrimaryCategorySlug =
  | "leadership-comm"
  | "strategy-trend"
  | "sales-marketing"
  | "hr-organization"
  | "cs-manner"
  | "finance-wealth"
  | "humanities-star"
  | "motivation-wellbeing";

export interface PrimaryCategoryMeta {
  id: number;
  slug: PrimaryCategorySlug;
  name: string;
  shortName: string;
  description: string;
  order: number;
}

export interface SubCategoryMeta {
  id: number;
  primarySlug: PrimaryCategorySlug;
  slug: string;
  name: string;
  order: number;
}

export const PRIMARY_CATEGORIES: PrimaryCategoryMeta[] = [
  {
    id: 1,
    slug: "leadership-comm",
    name: "리더십·커뮤니케이션",
    shortName: "리더십·소통",
    description: "리더십, 코칭, 소통, 협상, 갈등관리 및 프레젠테이션",
    order: 1,
  },
  {
    id: 2,
    slug: "strategy-trend",
    name: "경영전략·트렌드",
    shortName: "경영·트렌드",
    description: "변화혁신, 비전, 기획력, 지식경영 및 거시경제 트렌드",
    order: 2,
  },
  {
    id: 3,
    slug: "sales-marketing",
    name: "영업·마케팅",
    shortName: "영업·마케팅",
    description: "마케팅·세일즈 전략, 실전 영업스킬 및 영업조직 운영",
    order: 3,
  },
  {
    id: 4,
    slug: "hr-organization",
    name: "HR·조직문화",
    shortName: "HR·조직문화",
    description: "조직·성과관리, 인사·HRD, 채용면접, 사내강사 양성 및 팀빌딩",
    order: 4,
  },
  {
    id: 5,
    slug: "cs-manner",
    name: "CS·비즈니스 매너",
    shortName: "CS·매너",
    description: "비즈니스 매너, 이미지메이킹, CS·고객경험 및 CRM",
    order: 5,
  },
  {
    id: 6,
    slug: "finance-wealth",
    name: "금융·재무·보험",
    shortName: "금융·재무",
    description: "재무·은퇴설계, PB·자산관리 및 보험상품 실무",
    order: 6,
  },
  {
    id: 7,
    slug: "humanities-star",
    name: "인문·교양·명사특강",
    shortName: "인문·명사특강",
    description: "스타 명사특강, 문화예술, 인문·철학·역사 및 과학·스포츠",
    order: 7,
  },
  {
    id: 8,
    slug: "motivation-wellbeing",
    name: "동기부여·웰빙·안전",
    shortName: "동기부여·웰빙",
    description: "동기부여, 성공마인드, 건강·힐링, 레크리에이션 및 안전보건",
    order: 8,
  },
];

export const SUB_CATEGORIES: SubCategoryMeta[] = [
  // 1. 리더십·커뮤니케이션
  { id: 1, primarySlug: "leadership-comm", slug: "leadership-coaching", name: "리더십·코칭", order: 1 },
  { id: 2, primarySlug: "leadership-comm", slug: "comm-negotiation", name: "커뮤니케이션·협상", order: 2 },
  { id: 3, primarySlug: "leadership-comm", slug: "conflict-problem-solving", name: "갈등관리·문제해결", order: 3 },
  { id: 4, primarySlug: "leadership-comm", slug: "presentation-speech", name: "프레젠테이션·스피치", order: 4 },
  // 2. 경영전략·트렌드
  { id: 5, primarySlug: "strategy-trend", slug: "innovation-vision", name: "변화혁신·비전", order: 1 },
  { id: 6, primarySlug: "strategy-trend", slug: "planning-process", name: "기획·지식·프로세스", order: 2 },
  { id: 7, primarySlug: "strategy-trend", slug: "economy-business-trend", name: "경제·비즈니스 트렌드", order: 3 },
  // 3. 영업·마케팅
  { id: 8, primarySlug: "sales-marketing", slug: "marketing-sales-strategy", name: "마케팅·세일즈 전략", order: 1 },
  { id: 9, primarySlug: "sales-marketing", slug: "sales-execution", name: "영업·세일즈 실전스킬", order: 2 },
  { id: 10, primarySlug: "sales-marketing", slug: "sales-org-recruiting", name: "영업조직·점포·리크루팅", order: 3 },
  // 4. HR·조직문화
  { id: 11, primarySlug: "hr-organization", slug: "org-performance", name: "조직관리·성과관리", order: 1 },
  { id: 12, primarySlug: "hr-organization", slug: "hr-hrd-hiring", name: "인사·HRD·채용면접", order: 2 },
  { id: 13, primarySlug: "hr-organization", slug: "train-the-trainer", name: "사내강사 양성(TTT)", order: 3 },
  { id: 14, primarySlug: "hr-organization", slug: "org-activation-teambuilding", name: "조직활성화·팀빌딩", order: 4 },
  // 5. CS·비즈니스 매너
  { id: 15, primarySlug: "cs-manner", slug: "biz-manner-image", name: "비즈니스 매너·이미지", order: 1 },
  { id: 16, primarySlug: "cs-manner", slug: "cs-cx", name: "CS·고객경험(CX)", order: 2 },
  { id: 17, primarySlug: "cs-manner", slug: "service-marketing-crm", name: "서비스마케팅·CRM", order: 3 },
  // 6. 금융·재무·보험
  { id: 18, primarySlug: "finance-wealth", slug: "financial-retirement", name: "재무설계·은퇴설계", order: 1 },
  { id: 19, primarySlug: "finance-wealth", slug: "asset-pb-funds", name: "자산관리·PB·증권펀드", order: 2 },
  { id: 20, primarySlug: "finance-wealth", slug: "insurance-practice", name: "보험상품·실무스킬", order: 3 },
  // 7. 인문·교양·명사특강
  { id: 21, primarySlug: "humanities-star", slug: "star-celebrity", name: "스타·명사 특강", order: 1 },
  { id: 22, primarySlug: "humanities-star", slug: "arts-literature-music", name: "문화예술·문학·미술·음악", order: 2 },
  { id: 23, primarySlug: "humanities-star", slug: "humanities-history-reading", name: "인문·철학·역사·독서", order: 3 },
  { id: 24, primarySlug: "humanities-star", slug: "science-tech-sports", name: "과학·기술·스포츠", order: 4 },
  // 8. 동기부여·웰빙·안전
  { id: 25, primarySlug: "motivation-wellbeing", slug: "motivation-mindset", name: "동기부여·성공마인드", order: 1 },
  { id: 26, primarySlug: "motivation-wellbeing", slug: "health-healing", name: "건강·힐링·스트레스", order: 2 },
  { id: 27, primarySlug: "motivation-wellbeing", slug: "recreation-humor", name: "레크리에이션·유머화술", order: 3 },
  { id: 28, primarySlug: "motivation-wellbeing", slug: "safety-career", name: "안전보건·진로교육", order: 4 },
];

// Legacy track/pillar slug aliases for backward compatibility with existing links
export const LEGACY_CATEGORY_ALIASES: Record<string, PrimaryCategorySlug> = {
  leadership: "leadership-comm",
  "hrd-job": "hr-organization",
  hrd: "hr-organization",
  "ai-trend": "strategy-trend",
  "ax-consulting": "strategy-trend",
  special: "humanities-star",
  "kgab-senior": "motivation-wellbeing",
  "publishing-sw": "strategy-trend",
};

const primaryMap = new Map(PRIMARY_CATEGORIES.map((c) => [c.slug, c]));
const subMap = new Map(SUB_CATEGORIES.map((s) => [s.slug, s]));

export function resolvePrimarySlug(raw?: string | null): PrimaryCategorySlug | "all" {
  if (!raw || raw.toLowerCase() === "all") return "all";
  const lower = raw.toLowerCase();
  if (primaryMap.has(lower as PrimaryCategorySlug)) {
    return lower as PrimaryCategorySlug;
  }
  if (lower in LEGACY_CATEGORY_ALIASES) {
    return LEGACY_CATEGORY_ALIASES[lower];
  }
  return "all";
}

export function getPrimaryCategory(slug: string): PrimaryCategoryMeta | undefined {
  return primaryMap.get(slug as PrimaryCategorySlug);
}

export function getSubCategory(slug: string): SubCategoryMeta | undefined {
  return subMap.get(slug);
}

export function getSubCategoriesByPrimary(primarySlug: PrimaryCategorySlug | "all"): SubCategoryMeta[] {
  if (primarySlug === "all") return SUB_CATEGORIES;
  return SUB_CATEGORIES.filter((s) => s.primarySlug === primarySlug);
}
