import { company } from "@/data";
import { PRIMARY_CATEGORIES, SUB_CATEGORIES, type PrimaryCategorySlug } from "@/data/taxonomy";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { hasVerifiedClientAdminSession } from "@/lib/admin-security";
import { assetUrl } from "@/lib/utils";

export { isSupabaseConfigured };

/**
 * 공개 강사 데이터 뷰 (PublicInstructor)
 * - 일반 방문자 브라우저 메모리 및 네트워크 응답에는 아래 공개 필드만 허용됩니다.
 * - phone, email, detailedAddress, feeStandard, adminNotes 등 민감정보 필드는 절대 포함하지 않습니다.
 */
export interface PublicInstructor {
  id: number;
  legacyIdx: number;
  name: string;
  affiliation: string | null;
  photoUrl: string;
  hasOriginalPhoto: boolean;
  legacyPhotoPath: string | null;
  primaryCategories: PrimaryCategorySlug[];
  subCategories: string[];
  legacySpecialties: string[];
  lectureTopics: string[];
  education: string[];
  career: string[];
  externalActivities: string[];
  publications: string[];
  etc: string | null;
  isFeatured: boolean;
  isNew: boolean;
  isHidden?: boolean;
  isPublished?: boolean;
  sourceUrl: string;
}

/** Backwards-compatible alias for PublicInstructor */
export type CleanedInstructor = PublicInstructor;

/** Explicitly projects ONLY public-safe fields, stripping any accidental sensitive properties */
export function toPublicInstructor(raw: PublicInstructor): PublicInstructor {
  return {
    id: Number(raw.id),
    legacyIdx: Number(raw.legacyIdx ?? raw.id),
    name: raw.name,
    affiliation: raw.affiliation ?? null,
    photoUrl: assetUrl(raw.photoUrl || "/images/instructors/placeholder.webp"),
    hasOriginalPhoto: Boolean(raw.hasOriginalPhoto),
    legacyPhotoPath: raw.legacyPhotoPath ?? null,
    primaryCategories: Array.isArray(raw.primaryCategories) ? [...raw.primaryCategories] : [],
    subCategories: Array.isArray(raw.subCategories) ? [...raw.subCategories] : [],
    legacySpecialties: Array.isArray(raw.legacySpecialties) ? [...raw.legacySpecialties] : [],
    lectureTopics: Array.isArray(raw.lectureTopics) ? [...raw.lectureTopics] : [],
    education: Array.isArray(raw.education) ? [...raw.education] : [],
    career: Array.isArray(raw.career) ? [...raw.career] : [],
    externalActivities: Array.isArray(raw.externalActivities) ? [...raw.externalActivities] : [],
    publications: Array.isArray(raw.publications) ? [...raw.publications] : [],
    etc: raw.etc ?? null,
    isFeatured: Boolean(raw.isFeatured),
    isNew: Boolean(raw.isNew),
    isHidden: Boolean(raw.isHidden),
    isPublished: raw.isPublished !== false,
    sourceUrl: raw.sourceUrl || "",
  };
}

export interface InstructorQueryParams {
  category?: PrimaryCategorySlug | "all";
  subCategory?: string | "all";
  search?: string;
  sort?: "recommended" | "featured" | "new" | "name";
  photoOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PaginatedInstructorsResult {
  items: CleanedInstructor[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categoryCounts: Record<string, number>;
  subCategoryCounts: Record<string, number>;
}

export type InquiryStatus = "new" | "in_progress" | "quoted" | "confirmed" | "closed";
export type ApplicationStatus = "submitted" | "under_review" | "approved" | "rejected";

/**
 * Supabase `inquiries` 테이블 대응 페이로드
 */
export interface LectureInquiryPayload {
  inquiryType: "instructor_booking" | "curriculum" | "unlisted_request" | "urgent" | "general" | "qna";
  companyName: string;
  department?: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  preferredInstructorIds: number[];
  preferredInstructorNames?: string[];
  unlistedInstructorName?: string;
  programId?: string;
  programTitle?: string;
  topicOrCategory?: string;
  targetAudience: string;
  expectedHeadcount?: number;
  preferredDate?: string;
  locationOrFormat?: string;
  budgetRange?: string;
  message: string;
  privacyAgreed: boolean;
  sourcePage?: string;
  /** Honeypot field: must remain empty for legitimate users */
  botField?: string;
}

export interface AdminInquiryRecord extends LectureInquiryPayload {
  id: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
}

/**
 * Supabase `instructor_applications` 테이블 대응 페이로드
 */
export interface InstructorApplicationPayload {
  applicantName: string;
  email: string;
  phone: string;
  affiliation?: string;
  categoryIds: number[];
  subcategoryIds: number[];
  lectureTopics: string[];
  education?: string;
  career: string;
  externalActivities?: string;
  publications?: string;
  sampleVideoUrl?: string;
  expectedFeeNote?: string;
  introduction?: string;
  attachmentFileName?: string;
  privacyAgreed: boolean;
  botField?: string;
}

export interface AdminApplicationRecord extends InstructorApplicationPayload {
  id: string;
  status: ApplicationStatus;
  reviewNotes?: string;
  approvedInstructorId?: number | null;
  createdAt: string;
}

export interface AdminInstructorUpsertInput {
  id?: number;
  name: string;
  affiliation?: string | null;
  photoUrl?: string;
  hasOriginalPhoto?: boolean;
  primaryCategories: PrimaryCategorySlug[];
  subCategories?: string[];
  lectureTopics: string[];
  education: string[];
  career: string[];
  externalActivities: string[];
  publications: string[];
  etc?: string | null;
  isFeatured: boolean;
  isNew: boolean;
  isHidden?: boolean;
  isPublished: boolean;
}

export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export type FeeTier = "under_30" | "30_to_50" | "50_to_100" | "over_100" | "negotiable";
export type TaxType = "withholding_3_3" | "tax_invoice" | "both" | "other";

export const FEE_TIER_OPTIONS: ReadonlyArray<{ value: FeeTier; label: string }> = [
  { value: "under_30", label: "30만 원 미만" },
  { value: "30_to_50", label: "30~50만 원" },
  { value: "50_to_100", label: "50~100만 원" },
  { value: "over_100", label: "100만 원 이상" },
  { value: "negotiable", label: "협의 (맞춤 견적)" },
] as const;

export const TAX_TYPE_OPTIONS: ReadonlyArray<{ value: TaxType; label: string }> = [
  { value: "withholding_3_3", label: "원천징수 (3.3%)" },
  { value: "tax_invoice", label: "세금계산서 (사업자)" },
  { value: "both", label: "원천징수 · 세금계산서 모두 가능" },
  { value: "other", label: "기타 (기관별 협의)" },
] as const;

/**
 * 관리자 전용 비공개 강사 민감정보 (AdminInstructorPrivate)
 * - Supabase `instructor_private_details` 테이블 1:1 매핑
 * - 인증된 2인 관리자 세션 없이는 네트워크 조회·메모리 적재가 차단됩니다.
 */
export interface AdminInstructorPrivate {
  instructorId: number;
  phone: string;
  email: string;
  region: string;
  feeTier: FeeTier | "";
  feeStandard: string;
  taxType: TaxType | "";
  availableDays: Weekday[];
  unavailableDays: Weekday[];
  adminNotes: string;
  updatedAt?: string;
}

/** Backwards-compatible alias for AdminInstructorPrivate */
export type InstructorPrivateInfo = AdminInstructorPrivate;

export interface AdminInstructorQueryParams {
  search?: string;
  availableDays?: Weekday[];
  feeTier?: FeeTier | "all" | "registered";
  visibility?: "all" | "visible" | "hidden";
  page?: number;
  pageSize?: number;
}

export interface AdminInstructorWithPrivate extends CleanedInstructor {
  privateInfo: InstructorPrivateInfo | null;
}

export interface PaginatedAdminInstructorsResult {
  items: AdminInstructorWithPrivate[];
  total: number;
  totalAll: number;
  hiddenCount: number;
  registeredPrivateCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Supabase `resources` 테이블 대응 항목
 */
export type ResourceType = "gallery" | "material" | "video" | "press" | "notice";

export interface ResourceItem {
  id: string;
  resourceType: ResourceType;
  title: string;
  summary: string;
  content: string;
  clientOrSource?: string;
  categoryTag: string;
  publishedAt: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  attachmentLabel?: string;
  highlights?: string[];
}

export interface ApiSubmissionResult {
  ok: boolean;
  referenceId: string;
  mode: "supabase" | "webhook" | "local_preview";
  message: string;
}

const LOCAL_INQUIRIES_KEY = "ebc_pending_inquiries";
const LOCAL_APPLICATIONS_KEY = "ebc_pending_applications";
const LOCAL_INSTRUCTOR_OVERRIDES_KEY = "ebc_admin_instructor_overrides";
const LOCAL_INSTRUCTOR_DELETED_KEY = "ebc_admin_instructor_deleted_ids";

function readLocalArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocalArray<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage errors in private browsing
  }
}

// ============================================================================
// 1. Instructors Data Loader & Query Service (Code-split JSON + Local/Supabase overrides)
// ============================================================================
let cachedInstructorsPromise: Promise<CleanedInstructor[]> | null = null;

// Executives excluded from general public instructor catalog (preserved in /admin)
const PUBLIC_EXCLUDED_INSTRUCTOR_NAMES = new Set(["한수나", "정승일"]);

export function isPublicExcludedInstructor(name?: string | null): boolean {
  if (!name) return false;
  return PUBLIC_EXCLUDED_INSTRUCTOR_NAMES.has(name.trim());
}

export async function loadAllCleanedInstructors(): Promise<CleanedInstructor[]> {
  if (!cachedInstructorsPromise) {
    cachedInstructorsPromise = import("@/data/instructors_cleaned.json").then((mod) =>
      ((mod.default ?? mod) as CleanedInstructor[]).map((item) => {
        const excluded = isPublicExcludedInstructor(item.name);
        return {
          ...item,
          photoUrl: assetUrl(item.photoUrl || "/images/instructors/placeholder.webp"),
          isHidden: excluded,
          isPublished: !excluded,
        };
      }),
    );
  }
  const base = await cachedInstructorsPromise;
  const deletedSet = new Set(readLocalArray<number>(LOCAL_INSTRUCTOR_DELETED_KEY));
  const overrides = readLocalArray<CleanedInstructor>(LOCAL_INSTRUCTOR_OVERRIDES_KEY);

  const byId = new Map<number, CleanedInstructor>();
  for (const item of base) {
    if (!deletedSet.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  for (const ov of overrides) {
    if (!deletedSet.has(ov.id)) {
      const hidden = Boolean(ov.isHidden || ov.isPublished === false);
      byId.set(ov.id, {
        ...ov,
        photoUrl: assetUrl(ov.photoUrl || "/images/instructors/placeholder.webp"),
        isHidden: hidden,
        isPublished: !hidden,
      });
    }
  }
  return Array.from(byId.values());
}

export async function getCleanedInstructorById(
  id: number,
  options?: { includeHidden?: boolean },
): Promise<CleanedInstructor | undefined> {
  const includeHidden = Boolean(options?.includeHidden);
  if (supabase) {
    let query = supabase
      .from("instructors")
      .select(
        "*, instructor_categories(categories(slug)), instructor_subcategories(subcategories(slug))",
      )
      .or(`id.eq.${id},legacy_idx.eq.${id}`);
    if (!includeHidden) {
      query = query.eq("is_published", true).eq("is_hidden", false);
    }
    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      const mapped = mapDbInstructorRow(data);
      if (
        !includeHidden &&
        (mapped.isHidden || mapped.isPublished === false || isPublicExcludedInstructor(mapped.name))
      ) {
        return undefined;
      }
      return toPublicInstructor(mapped);
    }
  }
  const all = await loadAllCleanedInstructors();
  const found = all.find((item) => item.id === id || item.legacyIdx === id);
  if (!found) return undefined;
  if (
    !includeHidden &&
    (found.isHidden || found.isPublished === false || isPublicExcludedInstructor(found.name))
  ) {
    return undefined;
  }
  return toPublicInstructor(found);
}

function mapDbInstructorRow(row: any): CleanedInstructor {
  const primaryCategories: PrimaryCategorySlug[] = (row.instructor_categories || [])
    .map((x: any) => x?.categories?.slug)
    .filter(Boolean);
  const subCategories: string[] = (row.instructor_subcategories || [])
    .map((x: any) => x?.subcategories?.slug)
    .filter(Boolean);

  return {
    id: Number(row.id),
    legacyIdx: Number(row.legacy_idx ?? row.id),
    name: row.name,
    affiliation: row.affiliation ?? null,
    photoUrl: assetUrl(row.photo_url || "/images/instructors/placeholder.webp"),
    hasOriginalPhoto: Boolean(row.has_original_photo),
    legacyPhotoPath: null,
    primaryCategories,
    subCategories,
    legacySpecialties: row.legacy_specialties || [],
    lectureTopics: row.lecture_topics || [],
    education: row.education || [],
    career: row.career || [],
    externalActivities: row.external_activities || [],
    publications: row.publications || [],
    etc: row.etc ?? null,
    isFeatured: Boolean(row.is_featured),
    isNew: Boolean(row.is_new),
    isHidden: Boolean(row.is_hidden || row.is_published === false),
    isPublished: row.is_published !== false && row.is_hidden !== true,
    sourceUrl: row.source_url || "",
  };
}

export async function queryCleanedInstructors(
  params: InstructorQueryParams = {},
): Promise<PaginatedInstructorsResult> {
  const {
    category = "all",
    subCategory = "all",
    search = "",
    sort = "recommended",
    photoOnly = false,
    page = 1,
    pageSize = 16,
  } = params;

  const all = (await loadAllCleanedInstructors())
    .filter(
      (inst) =>
        !inst.isHidden &&
        inst.isPublished !== false &&
        !isPublicExcludedInstructor(inst.name),
    )
    .map(toPublicInstructor);
  const q = search.trim().toLowerCase();

  const baseMatched = all.filter((inst) => {
    if (photoOnly && !inst.hasOriginalPhoto) return false;
    if (!q) return true;
    const haystack = [
      inst.name,
      inst.affiliation || "",
      ...inst.lectureTopics,
      ...inst.legacySpecialties,
      ...inst.career.slice(0, 5),
      ...inst.externalActivities.slice(0, 3),
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((token) => haystack.includes(token));
  });

  const categoryCounts: Record<string, number> = { all: baseMatched.length };
  const subCategoryCounts: Record<string, number> = { all: 0 };

  for (const inst of baseMatched) {
    for (const c of inst.primaryCategories) {
      categoryCounts[c] = (categoryCounts[c] || 0) + 1;
    }
    if (category === "all" || inst.primaryCategories.includes(category)) {
      subCategoryCounts.all += 1;
      for (const s of inst.subCategories) {
        subCategoryCounts[s] = (subCategoryCounts[s] || 0) + 1;
      }
    }
  }

  let filtered = baseMatched.filter((inst) => {
    if (category !== "all" && !inst.primaryCategories.includes(category)) return false;
    if (subCategory !== "all" && !inst.subCategories.includes(subCategory)) return false;
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === "featured") {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      if (a.hasOriginalPhoto !== b.hasOriginalPhoto) return a.hasOriginalPhoto ? -1 : 1;
      return a.name.localeCompare(b.name, "ko");
    }
    if (sort === "new") {
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      if (a.hasOriginalPhoto !== b.hasOriginalPhoto) return a.hasOriginalPhoto ? -1 : 1;
      return b.id - a.id;
    }
    if (sort === "name") {
      return a.name.localeCompare(b.name, "ko");
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (a.hasOriginalPhoto !== b.hasOriginalPhoto) return a.hasOriginalPhoto ? -1 : 1;
    const scoreA = (a.lectureTopics.length > 0 ? 2 : 0) + (a.affiliation ? 1 : 0);
    const scoreB = (b.lectureTopics.length > 0 ? 2 : 0) + (b.affiliation ? 1 : 0);
    if (scoreA !== scoreB) return scoreB - scoreA;
    return a.name.localeCompare(b.name, "ko");
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    categoryCounts,
    subCategoryCounts,
  };
}

// ============================================================================
// 2. Public Form Submissions (Supabase JS Client -> Webhook -> Local Preview)
// ============================================================================
export async function submitLectureInquiry(
  payload: LectureInquiryPayload,
): Promise<ApiSubmissionResult> {
  if (payload.botField && payload.botField.trim().length > 0) {
    return {
      ok: true,
      referenceId: `SPAM-IGNORED-${Date.now()}`,
      mode: "local_preview",
      message: "문의가 접수되었습니다.",
    };
  }

  if (!payload.privacyAgreed) {
    throw new Error("개인정보 수집 및 이용에 동의해 주세요.");
  }

  const nowIso = new Date().toISOString();

  // Path A: Live Supabase via @supabase/supabase-js
  if (supabase) {
    const { data, error } = await supabase
      .from("inquiries")
      .insert({
        inquiry_type: payload.inquiryType,
        company_name: payload.companyName,
        department: payload.department || null,
        contact_name: payload.contactName,
        contact_email: payload.contactEmail,
        contact_phone: payload.contactPhone,
        preferred_instructor_ids: payload.preferredInstructorIds,
        unlisted_instructor_name: payload.unlistedInstructorName || null,
        program_id: null,
        topic_or_category: payload.topicOrCategory || payload.programTitle || null,
        target_audience: payload.targetAudience,
        expected_headcount: payload.expectedHeadcount || null,
        preferred_date: payload.preferredDate || null,
        location_or_format: payload.locationOrFormat || null,
        budget_range: payload.budgetRange || null,
        message: payload.message,
        privacy_agreed: true,
        privacy_agreed_at: nowIso,
        source_page: payload.sourcePage || window.location.pathname,
      })
      .select("id")
      .single();

    if (error) {
      throw new Error(
        `문의 저장 중 오류가 발생했습니다(${error.message}). 잠시 후 다시 시도하거나 ${company.contact.phone}로 연락해 주세요.`,
      );
    }

    return {
      ok: true,
      referenceId: data?.id || `INQ-${Date.now().toString(36).toUpperCase()}`,
      mode: "supabase",
      message: "Supabase 데이터베이스에 정상 접수되었습니다.",
    };
  }

  // Path B: Optional external webhook fallback
  const webhookEndpoint = import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined;
  if (webhookEndpoint) {
    const res = await fetch(webhookEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `[${company.brandName} 섭외문의] ${payload.companyName} - ${payload.contactName}`,
        _captcha: "false",
        _honey: "",
        ...payload,
      }),
    });
    if (!res.ok) {
      throw new Error(`전송에 실패했습니다. ${company.contact.email}로 직접 문의해 주세요.`);
    }
    return {
      ok: true,
      referenceId: `INQ-${Date.now().toString(36).toUpperCase()}`,
      mode: "webhook",
      message: "문의가 정상 전송되었습니다.",
    };
  }

  // Path C: Local preview persistence (visible in /admin local test mode!)
  const refId = `EBC-INQ-${Date.now().toString(36).toUpperCase()}`;
  const prev = readLocalArray<AdminInquiryRecord>(LOCAL_INQUIRIES_KEY);
  const nextRecord: AdminInquiryRecord = {
    ...payload,
    id: refId,
    status: "new",
    createdAt: nowIso,
  };
  writeLocalArray(LOCAL_INQUIRIES_KEY, [nextRecord, ...prev].slice(0, 50));

  return {
    ok: true,
    referenceId: refId,
    mode: "local_preview",
    message: "로컬 테스트 모드로 접수되었습니다. (/admin 대시보드에서 확인 가능)",
  };
}

export async function submitInstructorApplication(
  payload: InstructorApplicationPayload,
): Promise<ApiSubmissionResult> {
  if (payload.botField && payload.botField.trim().length > 0) {
    return {
      ok: true,
      referenceId: `SPAM-IGNORED-${Date.now()}`,
      mode: "local_preview",
      message: "강사 등록 신청이 접수되었습니다.",
    };
  }

  if (!payload.privacyAgreed) {
    throw new Error("개인정보 및 프로필 게재 안내에 동의해 주세요.");
  }

  const nowIso = new Date().toISOString();

  if (supabase) {
    const { data, error } = await supabase
      .from("instructor_applications")
      .insert({
        applicant_name: payload.applicantName,
        email: payload.email,
        phone: payload.phone,
        affiliation: payload.affiliation || null,
        category_ids: payload.categoryIds,
        subcategory_ids: payload.subcategoryIds,
        lecture_topics: payload.lectureTopics,
        education: payload.education || null,
        career: payload.career,
        external_activities: payload.externalActivities || null,
        publications: payload.publications || null,
        sample_video_url: payload.sampleVideoUrl || null,
        expected_fee_note: payload.expectedFeeNote || null,
        introduction: payload.introduction || null,
        resume_storage_path: payload.attachmentFileName || null,
        privacy_agreed: true,
        privacy_agreed_at: nowIso,
      })
      .select("id")
      .single();

    if (error) {
      throw new Error(`강사 등록 신청 저장 중 오류가 발생했습니다(${error.message}).`);
    }

    return {
      ok: true,
      referenceId: data?.id || `APP-${Date.now().toString(36).toUpperCase()}`,
      mode: "supabase",
      message: "강사 등록 신청이 Supabase DB에 정상 접수되었습니다.",
    };
  }

  const refId = `EBC-APP-${Date.now().toString(36).toUpperCase()}`;
  const prev = readLocalArray<AdminApplicationRecord>(LOCAL_APPLICATIONS_KEY);
  const nextRecord: AdminApplicationRecord = {
    ...payload,
    id: refId,
    status: "submitted",
    createdAt: nowIso,
  };
  writeLocalArray(LOCAL_APPLICATIONS_KEY, [nextRecord, ...prev].slice(0, 50));

  return {
    ok: true,
    referenceId: refId,
    mode: "local_preview",
    message: "로컬 테스트 모드로 강사 등록 신청이 접수되었습니다. (/admin에서 승인 테스트 가능)",
  };
}

// ============================================================================
// 3. Admin Backoffice Services (Supabase Auth/RLS + Local Preview Fallback)
// ============================================================================
const SEED_LOCAL_INQUIRIES: AdminInquiryRecord[] = [
  {
    id: "DEMO-INQ-001",
    inquiryType: "instructor_booking",
    status: "new",
    companyName: "(주)한빛테크놀로지",
    department: "인재개발팀",
    contactName: "김지훈 매니저",
    contactEmail: "jh.kim@hanbit-demo.co.kr",
    contactPhone: "010-2345-6789",
    preferredInstructorIds: [3],
    preferredInstructorNames: ["강혜련"],
    topicOrCategory: "리더십·커뮤니케이션",
    targetAudience: "팀장 / 중간관리자",
    expectedHeadcount: 45,
    preferredDate: "2026-05-14",
    locationOrFormat: "오프라인 출강 (서울·수도권)",
    budgetRange: "200만 ~ 300만 원",
    message: "상반기 신임 팀장 리더십 워크숍 4시간 출강 가능 여부 및 제안서 요청드립니다.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "DEMO-INQ-002",
    inquiryType: "curriculum",
    status: "in_progress",
    companyName: "대한금융그룹 연수원",
    department: "교육기획파트",
    contactName: "이서연 차장",
    contactEmail: "sy.lee@kfg-demo.co.kr",
    contactPhone: "02-6200-1122",
    preferredInstructorIds: [7],
    preferredInstructorNames: ["고득성"],
    topicOrCategory: "금융·재무·보험",
    targetAudience: "영업 / CS 현장직",
    expectedHeadcount: 80,
    preferredDate: "2026-06-02",
    locationOrFormat: "오프라인 출강 (지방/연수원)",
    budgetRange: "300만 ~ 500만 원",
    message: "PB 지점장 대상 은퇴설계 및 자산관리 트렌드 2회차 과정 견적 문의드립니다.",
    privacyAgreed: true,
    adminNotes: "후보 강사 2인 일정 확인 완료, 1차 제안서 발송 예정",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
];

const SEED_LOCAL_APPLICATIONS: AdminApplicationRecord[] = [
  {
    id: "DEMO-APP-001",
    status: "submitted",
    applicantName: "박도현",
    email: "dh.park@axlab-demo.kr",
    phone: "010-8899-1234",
    affiliation: "에이엑스전략연구소 소장",
    categoryIds: [2, 4],
    subcategoryIds: [],
    lectureTopics: ["생성형 AI 기반 실무 보고서 자동화", "중소기업 AX 전환 전략 워크숍"],
    education: "KAIST 경영공학 석사",
    career: "현) 에이엑스전략연구소 소장\n전) 삼성SDS 디지털전환 컨설팅 수석",
    externalActivities: "주요 대기업·공공기관 AI 실무 특강 80회 이상 출강",
    publications: "실무자를 위한 생성형 AI 워크북 (2025)",
    expectedFeeNote: "시간당 40~50만 원 (협의 가능)",
    introduction: "실습 중심의 기업 맞춤형 AI·AX 강의를 진행합니다.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

export async function fetchAdminInquiries(): Promise<AdminInquiryRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      inquiryType: row.inquiry_type,
      status: row.status,
      companyName: row.company_name,
      department: row.department || undefined,
      contactName: row.contact_name,
      contactEmail: row.contact_email,
      contactPhone: row.contact_phone,
      preferredInstructorIds: row.preferred_instructor_ids || [],
      unlistedInstructorName: row.unlisted_instructor_name || undefined,
      topicOrCategory: row.topic_or_category || undefined,
      targetAudience: row.target_audience || "",
      expectedHeadcount: row.expected_headcount || undefined,
      preferredDate: row.preferred_date || undefined,
      locationOrFormat: row.location_or_format || undefined,
      budgetRange: row.budget_range || undefined,
      message: row.message,
      privacyAgreed: Boolean(row.privacy_agreed),
      adminNotes: row.admin_notes || undefined,
      createdAt: row.created_at,
    }));
  }

  const saved = readLocalArray<AdminInquiryRecord>(LOCAL_INQUIRIES_KEY);
  const existingIds = new Set(saved.map((x) => x.id));
  return [...saved, ...SEED_LOCAL_INQUIRIES.filter((x) => !existingIds.has(x.id))];
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  adminNotes?: string,
): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from("inquiries")
      .update({ status, admin_notes: adminNotes ?? null })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const all = await fetchAdminInquiries();
  const updated = all.map((item) =>
    item.id === id ? { ...item, status, adminNotes: adminNotes ?? item.adminNotes } : item,
  );
  writeLocalArray(LOCAL_INQUIRIES_KEY, updated);
}

export async function fetchAdminApplications(): Promise<AdminApplicationRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("instructor_applications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      status: row.status,
      applicantName: row.applicant_name,
      email: row.email,
      phone: row.phone,
      affiliation: row.affiliation || undefined,
      categoryIds: row.category_ids || [],
      subcategoryIds: row.subcategory_ids || [],
      lectureTopics: row.lecture_topics || [],
      education: row.education || undefined,
      career: row.career,
      externalActivities: row.external_activities || undefined,
      publications: row.publications || undefined,
      sampleVideoUrl: row.sample_video_url || undefined,
      expectedFeeNote: row.expected_fee_note || undefined,
      introduction: row.introduction || undefined,
      attachmentFileName: row.resume_storage_path || undefined,
      privacyAgreed: Boolean(row.privacy_agreed),
      reviewNotes: row.review_notes || undefined,
      approvedInstructorId: row.approved_instructor_id ?? null,
      createdAt: row.created_at,
    }));
  }

  const saved = readLocalArray<AdminApplicationRecord>(LOCAL_APPLICATIONS_KEY);
  const existingIds = new Set(saved.map((x) => x.id));
  return [...saved, ...SEED_LOCAL_APPLICATIONS.filter((x) => !existingIds.has(x.id))];
}

export async function updateApplicationStatus(
  app: AdminApplicationRecord,
  nextStatus: ApplicationStatus,
  reviewNotes?: string,
): Promise<{ approvedInstructorId?: number }> {
  let approvedInstructorId: number | undefined;

  if (nextStatus === "approved" && !app.approvedInstructorId) {
    const primarySlugs = app.categoryIds
      .map((cid) => PRIMARY_CATEGORIES.find((c) => c.id === cid)?.slug)
      .filter((s): s is PrimaryCategorySlug => Boolean(s));

    const created = await upsertAdminInstructor({
      name: app.applicantName,
      affiliation: app.affiliation || null,
      photoUrl: "/images/instructors/placeholder.webp",
      primaryCategories: primarySlugs.length > 0 ? primarySlugs : ["leadership-comm"],
      lectureTopics: app.lectureTopics || [],
      education: app.education ? app.education.split("\n").map((s) => s.trim()).filter(Boolean) : [],
      career: app.career.split("\n").map((s) => s.trim()).filter(Boolean),
      externalActivities: app.externalActivities
        ? app.externalActivities.split("\n").map((s) => s.trim()).filter(Boolean)
        : [],
      publications: app.publications
        ? app.publications.split("\n").map((s) => s.trim()).filter(Boolean)
        : [],
      etc: app.introduction || null,
      isFeatured: false,
      isNew: true,
      isPublished: true,
    });
    approvedInstructorId = created.id;
  }

  if (supabase) {
    const { error } = await supabase
      .from("instructor_applications")
      .update({
        status: nextStatus,
        review_notes: reviewNotes ?? null,
        reviewed_at: new Date().toISOString(),
        ...(approvedInstructorId ? { approved_instructor_id: approvedInstructorId } : {}),
      })
      .eq("id", app.id);
    if (error) throw new Error(error.message);
    return { approvedInstructorId };
  }

  const all = await fetchAdminApplications();
  const updated = all.map((item) =>
    item.id === app.id
      ? {
          ...item,
          status: nextStatus,
          reviewNotes: reviewNotes ?? item.reviewNotes,
          approvedInstructorId: approvedInstructorId ?? item.approvedInstructorId,
        }
      : item,
  );
  writeLocalArray(LOCAL_APPLICATIONS_KEY, updated);
  return { approvedInstructorId };
}

export async function upsertAdminInstructor(
  input: AdminInstructorUpsertInput,
): Promise<CleanedInstructor> {
  const isHidden = Boolean(input.isHidden ?? !input.isPublished);
  const isPublished = !isHidden;
  const resolvedPhoto = input.photoUrl || "/images/instructors/placeholder.webp";
  const hasPhoto =
    input.hasOriginalPhoto !== undefined
      ? input.hasOriginalPhoto
      : Boolean(resolvedPhoto && !resolvedPhoto.includes("placeholder.webp"));
  const subCategories = input.subCategories ?? [];

  if (supabase) {
    const dbPayload: Record<string, any> = {
      name: input.name,
      affiliation: input.affiliation || null,
      photo_url: resolvedPhoto,
      has_original_photo: hasPhoto,
      lecture_topics: input.lectureTopics,
      education: input.education,
      career: input.career,
      external_activities: input.externalActivities,
      publications: input.publications,
      etc: input.etc || null,
      is_featured: input.isFeatured,
      is_new: input.isNew,
      is_hidden: isHidden,
      is_published: isPublished,
    };

    let savedId: number;
    if (input.id) {
      const { error } = await supabase
        .from("instructors")
        .update(dbPayload)
        .eq("id", input.id);
      if (error) throw new Error(error.message);
      savedId = input.id;
    } else {
      const { data, error } = await supabase
        .from("instructors")
        .insert(dbPayload)
        .select("id")
        .single();
      if (error || !data) throw new Error(error?.message || "강사 등록 실패");
      savedId = Number(data.id);
    }

    // Sync primary categories junction
    await supabase.from("instructor_categories").delete().eq("instructor_id", savedId);
    const catRows = input.primaryCategories
      .map((slug, idx) => {
        const meta = PRIMARY_CATEGORIES.find((c) => c.slug === slug);
        return meta ? { instructor_id: savedId, category_id: meta.id, is_primary: idx === 0 } : null;
      })
      .filter(
        (row): row is { instructor_id: number; category_id: number; is_primary: boolean } =>
          row !== null,
      );
    if (catRows.length > 0) {
      await supabase.from("instructor_categories").insert(catRows);
    }

    // Sync 28 subcategories junction
    await supabase.from("instructor_subcategories").delete().eq("instructor_id", savedId);
    const subRows = subCategories
      .map((slug) => {
        const meta = SUB_CATEGORIES.find((s) => s.slug === slug);
        return meta ? { instructor_id: savedId, subcategory_id: meta.id } : null;
      })
      .filter(
        (row): row is { instructor_id: number; subcategory_id: number } => row !== null,
      );
    if (subRows.length > 0) {
      await supabase.from("instructor_subcategories").insert(subRows);
    }

    return {
      id: savedId,
      legacyIdx: savedId,
      name: input.name,
      affiliation: input.affiliation || null,
      photoUrl: assetUrl(resolvedPhoto),
      hasOriginalPhoto: hasPhoto,
      legacyPhotoPath: null,
      primaryCategories: input.primaryCategories,
      subCategories,
      legacySpecialties: [],
      lectureTopics: input.lectureTopics,
      education: input.education,
      career: input.career,
      externalActivities: input.externalActivities,
      publications: input.publications,
      etc: input.etc || null,
      isFeatured: input.isFeatured,
      isNew: input.isNew,
      isHidden,
      isPublished,
      sourceUrl: "",
    };
  }

  // Local preview persistence
  const all = await loadAllCleanedInstructors();
  const nextId = input.id ?? Math.max(3000, ...all.map((i) => i.id)) + 1;
  const existing = all.find((i) => i.id === nextId);
  const record: CleanedInstructor = {
    id: nextId,
    legacyIdx: existing?.legacyIdx ?? nextId,
    name: input.name,
    affiliation: input.affiliation || null,
    photoUrl: resolvedPhoto,
    hasOriginalPhoto: hasPhoto,
    legacyPhotoPath: existing?.legacyPhotoPath ?? null,
    primaryCategories: input.primaryCategories,
    subCategories: input.subCategories !== undefined ? subCategories : existing?.subCategories ?? [],
    legacySpecialties: existing?.legacySpecialties ?? [],
    lectureTopics: input.lectureTopics,
    education: input.education,
    career: input.career,
    externalActivities: input.externalActivities,
    publications: input.publications,
    etc: input.etc || null,
    isFeatured: input.isFeatured,
    isNew: input.isNew,
    isHidden,
    isPublished,
    sourceUrl: existing?.sourceUrl ?? "",
  };

  const overrides = readLocalArray<CleanedInstructor>(LOCAL_INSTRUCTOR_OVERRIDES_KEY).filter(
    (x) => x.id !== nextId,
  );
  writeLocalArray(LOCAL_INSTRUCTOR_OVERRIDES_KEY, [record, ...overrides]);
  return { ...record, photoUrl: assetUrl(record.photoUrl) };
}

export async function toggleAdminInstructorVisibility(
  instructorId: number,
  isHidden: boolean,
): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from("instructors")
      .update({ is_hidden: isHidden, is_published: !isHidden })
      .eq("id", instructorId);
    if (error) throw new Error(error.message);
    return;
  }

  const all = await loadAllCleanedInstructors();
  const target = all.find((i) => i.id === instructorId);
  if (!target) return;

  const updated: CleanedInstructor = {
    ...target,
    isHidden,
    isPublished: !isHidden,
  };
  const overrides = readLocalArray<CleanedInstructor>(LOCAL_INSTRUCTOR_OVERRIDES_KEY).filter(
    (x) => x.id !== instructorId,
  );
  writeLocalArray(LOCAL_INSTRUCTOR_OVERRIDES_KEY, [updated, ...overrides]);
}

export async function deleteAdminInstructor(instructorId: number): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from("instructors").delete().eq("id", instructorId);
    if (error) throw new Error(error.message);
    return;
  }

  const deleted = readLocalArray<number>(LOCAL_INSTRUCTOR_DELETED_KEY);
  if (!deleted.includes(instructorId)) {
    writeLocalArray(LOCAL_INSTRUCTOR_DELETED_KEY, [instructorId, ...deleted]);
  }
  const overrides = readLocalArray<CleanedInstructor>(LOCAL_INSTRUCTOR_OVERRIDES_KEY).filter(
    (x) => x.id !== instructorId,
  );
  writeLocalArray(LOCAL_INSTRUCTOR_OVERRIDES_KEY, overrides);
}

// ============================================================================
// 3-2. Admin-Only Instructor Private Details (Zero Public Exposure)
//   * NEVER populated or queried without a verified 2-admin session.
// ============================================================================
const LOCAL_PRIVATE_INFO_KEY = "ebc_admin_instructor_private_details";

async function isCurrentCallerAuthorizedAdmin(): Promise<boolean> {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session?.user);
  }
  return hasVerifiedClientAdminSession();
}

function readLocalPrivateMap(): Record<number, AdminInstructorPrivate> {
  if (!hasVerifiedClientAdminSession()) {
    return {};
  }
  try {
    const raw = localStorage.getItem(LOCAL_PRIVATE_INFO_KEY);
    if (!raw) return {};
    const saved = JSON.parse(raw) as Record<string, AdminInstructorPrivate>;
    const merged: Record<number, AdminInstructorPrivate> = {};
    for (const [k, v] of Object.entries(saved)) {
      const id = Number(k);
      if (Number.isFinite(id)) merged[id] = v;
    }
    return merged;
  } catch {
    return {};
  }
}

function writeLocalPrivateMap(map: Record<number, AdminInstructorPrivate>): void {
  if (!hasVerifiedClientAdminSession()) return;
  try {
    localStorage.setItem(LOCAL_PRIVATE_INFO_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function mapDbPrivateRow(row: any): AdminInstructorPrivate {
  return {
    instructorId: Number(row.instructor_id),
    phone: row.phone || "",
    email: row.email || "",
    region: row.region || "",
    feeTier: (row.fee_tier as FeeTier) || "",
    feeStandard: row.fee_standard || "",
    taxType: (row.tax_type as TaxType) || "",
    availableDays: Array.isArray(row.available_days) ? (row.available_days as Weekday[]) : [],
    unavailableDays: Array.isArray(row.unavailable_days) ? (row.unavailable_days as Weekday[]) : [],
    adminNotes: row.admin_notes || "",
    updatedAt: row.updated_at || undefined,
  };
}

export async function fetchAllInstructorPrivateInfoMap(): Promise<
  Record<number, AdminInstructorPrivate>
> {
  if (!(await isCurrentCallerAuthorizedAdmin())) {
    return {};
  }
  if (supabase) {
    const { data, error } = await supabase.from("instructor_private_details").select("*");
    if (error) throw new Error(error.message);
    const map: Record<number, AdminInstructorPrivate> = {};
    for (const row of data || []) {
      const parsed = mapDbPrivateRow(row);
      map[parsed.instructorId] = parsed;
    }
    return map;
  }
  return readLocalPrivateMap();
}

export async function getInstructorPrivateInfo(
  instructorId: number,
): Promise<AdminInstructorPrivate | null> {
  if (!(await isCurrentCallerAuthorizedAdmin())) {
    return null;
  }
  if (supabase) {
    const { data, error } = await supabase
      .from("instructor_private_details")
      .select("*")
      .eq("instructor_id", instructorId)
      .maybeSingle();
    if (error || !data) return null;
    return mapDbPrivateRow(data);
  }
  const map = readLocalPrivateMap();
  return map[instructorId] || null;
}

export async function upsertInstructorPrivateInfo(
  info: AdminInstructorPrivate,
): Promise<AdminInstructorPrivate> {
  if (!(await isCurrentCallerAuthorizedAdmin())) {
    throw new Error("관리자 인증 세션이 필요합니다.");
  }
  const normalized: AdminInstructorPrivate = {
    instructorId: info.instructorId,
    phone: info.phone.trim(),
    email: info.email.trim(),
    region: info.region.trim(),
    feeTier: info.feeTier || "",
    feeStandard: info.feeStandard.trim(),
    taxType: info.taxType || "",
    availableDays: info.availableDays,
    unavailableDays: info.unavailableDays.filter((d) => !info.availableDays.includes(d)),
    adminNotes: info.adminNotes.trim(),
    updatedAt: new Date().toISOString(),
  };

  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("instructor_private_details").upsert(
      {
        instructor_id: normalized.instructorId,
        phone: normalized.phone || null,
        email: normalized.email || null,
        region: normalized.region || null,
        fee_tier: normalized.feeTier || null,
        fee_standard: normalized.feeStandard || null,
        tax_type: normalized.taxType || null,
        available_days: normalized.availableDays,
        unavailable_days: normalized.unavailableDays,
        admin_notes: normalized.adminNotes || null,
        updated_by: userData.user?.id ?? null,
      },
      { onConflict: "instructor_id" },
    );
    if (error) throw new Error(error.message);
    return normalized;
  }

  const map = readLocalPrivateMap();
  map[normalized.instructorId] = normalized;
  writeLocalPrivateMap(map);
  return normalized;
}

export async function queryAdminInstructors(
  params: AdminInstructorQueryParams = {},
): Promise<PaginatedAdminInstructorsResult> {
  const {
    search = "",
    availableDays = [],
    feeTier = "all",
    visibility = "all",
    page = 1,
    pageSize = 15,
  } = params;

  const [allInstructors, privateMap] = await Promise.all([
    loadAllCleanedInstructors(),
    fetchAllInstructorPrivateInfoMap(),
  ]);

  const q = search.trim().toLowerCase();

  const enriched: AdminInstructorWithPrivate[] = allInstructors.map((inst) => ({
    ...inst,
    isHidden: Boolean(inst.isHidden || inst.isPublished === false),
    privateInfo: privateMap[inst.id] || null,
  }));

  const hiddenCount = enriched.filter((x) => x.isHidden).length;
  const registeredPrivateCount = enriched.filter((x) => {
    const p = x.privateInfo;
    return Boolean(p && (p.phone || p.email || p.feeStandard || p.feeTier || p.availableDays.length));
  }).length;

  const filtered = enriched.filter((inst) => {
    const p = inst.privateInfo;

    if (visibility === "visible" && inst.isHidden) return false;
    if (visibility === "hidden" && !inst.isHidden) return false;

    // Filter by required available days (AND match: instructor must be available on all selected days)
    if (availableDays.length > 0) {
      if (!p || !availableDays.every((day) => p.availableDays.includes(day))) {
        return false;
      }
    }

    // Filter by fee tier
    if (feeTier === "registered") {
      if (!p || (!p.feeTier && !p.feeStandard && !p.phone)) return false;
    } else if (feeTier !== "all") {
      if (!p || p.feeTier !== feeTier) return false;
    }

    // Keyword search (includes private region, phone, notes for admin convenience)
    if (q) {
      const haystack = [
        String(inst.id),
        inst.name,
        inst.affiliation || "",
        ...inst.lectureTopics,
        ...inst.legacySpecialties,
        p?.region || "",
        p?.phone || "",
        p?.feeStandard || "",
        p?.adminNotes || "",
      ]
        .join(" ")
        .toLowerCase();
      if (!q.split(/\s+/).every((tok) => haystack.includes(tok))) {
        return false;
      }
    }

    return true;
  });

  // Sort: instructors with private contact/fee info first, then featured -> id
  filtered.sort((a, b) => {
    const aHas = a.privateInfo ? 1 : 0;
    const bHas = b.privateInfo ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.id - b.id;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    totalAll: allInstructors.length,
    hiddenCount,
    registeredPrivateCount,
    page: safePage,
    pageSize,
    totalPages,
  };
}

// ============================================================================
// 4. Resources & Reference Archive Service (Supabase `resources` Ready)
// ============================================================================
const STATIC_RESOURCES: ResourceItem[] = [
  {
    id: "res-gal-01",
    resourceType: "gallery",
    title: "대기업 신임 팀장 리더십 · 코칭 워크숍 출강 레퍼런스",
    summary: "제조·IT 계열사 중간관리자 120명 대상 2일 집중 리더십 및 세대소통 퍼실리테이션 수행 사례",
    content:
      "사전 진단 설문과 조직 현안 인터뷰를 바탕으로 팀장 역할 전환(MTP), 피드백 대화법, 성과 코칭 실습을 구성했습니다. 교육 종료 후 현업 적용도 평가 4.8/5.0점을 기록했습니다.",
    clientOrSource: "국내 주요 제조·IT 그룹 연수원",
    categoryTag: "리더십·커뮤니케이션",
    publishedAt: "2026-02-18",
    highlights: ["참석자 120명 / 4개 차수 운영", "사전 조직진단 반영 맞춤형 케이스 스터디", "만족도 4.8 / 5.0"],
  },
  {
    id: "res-gal-02",
    resourceType: "gallery",
    title: "금융권 PB · 영업지점장 대상 자산관리 및 세일즈 전략 세미나",
    summary: "시중은행·보험사 지점장 및 PB 80명 대상 은퇴설계·세무·고액자산가 컨설팅 실전 특강",
    content:
      "현업 공인회계사·PB센터장 출신 전담 강사진이 최신 세법 변화와 은퇴자산 포트폴리오 전략을 실제 고객 상담 시나리오 중심으로 진행했습니다.",
    clientOrSource: "시중은행 · 생명보험 영업본부",
    categoryTag: "금융·재무·보험",
    publishedAt: "2026-01-24",
    highlights: ["현업 전문가 직강", "고객 상담 스크립트 워크북 제공", "재의뢰율 92%"],
  },
  {
    id: "res-gal-03",
    resourceType: "gallery",
    title: "공공기관 · 지자체 전직원 소통 및 조직활성화 한마당",
    summary: "공공기관 임직원 250명 대상 갈등관리·유머화술·힐링 명사특강 통합 워크숍",
    content:
      "부서 간 협업 장벽을 낮추는 참여형 커뮤니케이션 세션과 저명 인문·건강 분야 명사 특강을 결합하여 높은 몰입도를 이끌어냈습니다.",
    clientOrSource: "수도권 공공기관 · 지자체 인재개발원",
    categoryTag: "동기부여·웰빙·안전",
    publishedAt: "2025-12-12",
    highlights: ["250명 대규모 강당 운영", "참여형 팀빌딩 + 명사특강 결합", "결과보고서·행정서류 완비"],
  },
  {
    id: "res-mat-01",
    resourceType: "material",
    title: "[강의교안 샘플] 생성형 AI 기반 실무 보고서·기획서 작성 가이드",
    summary: "실무자 4시간~8시간 과정에 활용되는 프롬프트 설계 템플릿 및 보안 수칙 표준 교안 요약",
    content:
      "기업 내부 보안 가이드라인을 준수하면서 회의록 요약, 기획안 초안 작성, 데이터 해석을 자동화하는 6단계 실습 커리큘럼 개요서입니다. 섭외 문의 시 전체 PDF 제안서를 회신드립니다.",
    clientOrSource: "EBCedu HRD 연구팀",
    categoryTag: "경영전략·트렌드",
    publishedAt: "2026-03-05",
    attachmentLabel: "커리큘럼 요약안 요청 (PDF)",
    highlights: ["실습용 프롬프트 24종 포함", "기업 보안 가이드라인 수록", "직무별 커스터마이징 가능"],
  },
  {
    id: "res-mat-02",
    resourceType: "material",
    title: "[강의교안 샘플] 신임 팀장을 위한 1:1 성과 코칭 · 피드백 플레이북",
    summary: "MZ세대 팀원과의 갈등을 줄이고 동기를 부여하는 상황별 코칭 질문 리스트 및 롤플레이 시트",
    content:
      "성과면담, 업무 위임, 저성과자 코칭 등 팀장이 가장 어려워하는 5대 현장 상황을 실습 카드로 구성한 표준 교안입니다.",
    clientOrSource: "EBCedu 리더십 교수단",
    categoryTag: "리더십·커뮤니케이션",
    publishedAt: "2026-02-10",
    attachmentLabel: "표준 교안 목차 요청 (PDF)",
    highlights: ["5대 핵심 피드백 시나리오", "현업 적용 체크리스트", "HRD 담당자용 평가 루브릭"],
  },
  {
    id: "res-mat-03",
    resourceType: "material",
    title: "[표준 체크리스트] 기업·공공기관 법정의무교육 및 산업안전보건 연간 로드맵",
    summary: "중대재해처벌법 대응, 직장 내 괴롭힘·성희롱 예방, 개인정보보호 교육 연간 편성표",
    content:
      "기관 규모와 업종에 따른 법정의무교육 이수 시간, 증빙 서류 구비 기준, 강사 자격 요건을 한눈에 정리한 HRD 실무자용 가이드입니다.",
    clientOrSource: "EBCedu 안전·법정교육팀",
    categoryTag: "HR·조직문화",
    publishedAt: "2026-01-15",
    attachmentLabel: "연간 편성표 요청 (PDF)",
    highlights: ["연간 법정 이수시간 요약", "수료증·결과보고서 양식 안내", "공인노무사/안전전문가 배정"],
  },
  {
    id: "res-vid-01",
    resourceType: "video",
    title: "[샘플 클립] 변화혁신 시대, 팀장이 반드시 갖춰야 할 질문 리더십 (하이라이트)",
    summary: "지시형 리더십에서 코칭형 리더십으로 전환하는 핵심 3원칙 현장 강의 요약 (15분 구성안)",
    content:
      "실제 대기업 관리자 과정에서 가장 호응이 높았던 핵심 파트 구성을 안내합니다. 강사별 비공개 샘플 영상 링크는 섭외 문의 시 24시간 내 제안서와 함께 전달해 드립니다.",
    clientOrSource: "EBCedu 영상 아카이브",
    categoryTag: "리더십·커뮤니케이션",
    publishedAt: "2026-02-28",
    highlights: ["사전 강사 톤앤매너 검증 가능", "2~3인 후보 강사 비교 영상 제공"],
  },
  {
    id: "res-vid-02",
    resourceType: "video",
    title: "[샘플 클립] 고객 접점 CS·비즈니스 매너 및 악성 민원 응대 실전 화법",
    summary: "공공기관 민원실 및 금융·유통 서비스 현장 실무자를 위한 감정노동 보호 & 응대 매뉴얼",
    content:
      "현장 녹취 사례 분석을 바탕으로 즉각 활용 가능한 완충 화법과 감정 회복 기법을 시연 중심으로 전달합니다.",
    clientOrSource: "EBCedu CS 전문가 그룹",
    categoryTag: "CS·비즈니스 매너",
    publishedAt: "2026-01-30",
    highlights: ["실제 민원 상황 롤플레이", "감정노동 스트레스 케어 연계"],
  },
  {
    id: "res-press-01",
    resourceType: "press",
    title: "이비씨에듀, 1,160명 검증 강사 DB 기반 B2B 기업교육 매칭 플랫폼 전면 개편",
    summary: "1997년 이래 축적된 66개 전문분야 강사 자산을 8대 핵심 B2B 교육 체계로 고도화",
    content:
      "이비씨에듀는 기업 HRD 담당자들이 1,160명의 분야별 검증 강사를 직관적으로 탐색하고 24시간 내 맞춤 제안서를 받아볼 수 있도록 데이터 구조와 웹 플랫폼을 전면 개편했습니다.",
    clientOrSource: "이비씨에듀 보도자료",
    categoryTag: "보도자료",
    publishedAt: "2026-03-10",
    highlights: ["8대 대분류 · 28개 중분류 재편", "EBC-Match 7대 영역 21점 자체 검증", "24시간 맞춤 큐레이션"],
  },
  {
    id: "res-press-02",
    resourceType: "press",
    title: "중소기업·소상공인·지역서점 대상 AX(AI 전환) 실무 컨설팅 및 강사 파견 확대",
    summary: "생성형 AI 업무 자동화부터 시니어 K-GAB 평생교육까지 특화 교육 영역 확장",
    content:
      "현업 중심의 AI 실무 교육 수요 급증에 맞춰, 제조·유통·서비스 중소기업과 지역 기반 사업자를 위한 맞춤형 AX 워크숍 및 사내강사 양성 프로그램을 확대 운영합니다.",
    clientOrSource: "이비씨에듀 보도자료",
    categoryTag: "보도자료",
    publishedAt: "2026-02-04",
    highlights: ["AX 실무 워크숍 론칭", "시니어 K-GAB 평생교육 연계"],
  },
];

export async function fetchResources(type?: ResourceType | "all"): Promise<ResourceItem[]> {
  if (supabase) {
    let query = supabase
      .from("resources")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });
    if (type && type !== "all") {
      query = query.eq("resource_type", type);
    }
    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data.map((r: any) => ({
        id: r.id,
        resourceType: r.resource_type,
        title: r.title,
        summary: r.summary || "",
        content: r.content || "",
        categoryTag: r.resource_type,
        publishedAt: (r.published_at || "").slice(0, 10),
        thumbnailUrl: r.thumbnail_url || undefined,
        videoUrl: r.video_url || undefined,
      }));
    }
  }

  if (!type || type === "all") return STATIC_RESOURCES;
  return STATIC_RESOURCES.filter((item) => item.resourceType === type);
}
