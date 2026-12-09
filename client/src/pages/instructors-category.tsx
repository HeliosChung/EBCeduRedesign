import { useState, useEffect, useMemo } from "react";
import { useRoute, useLocation, Link } from "wouter";
import {
  Search,
  X,
  Users,
  Sparkles,
  BookOpen,
  GraduationCap,
  Briefcase,
  Award,
  Globe2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  SlidersHorizontal,
  ExternalLink,
  UserPlus,
  Building2,
  Pencil,
} from "lucide-react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { useTextScale } from "@/hooks/use-text-scale";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import AdminInstructorPrivatePanel from "@/components/admin-instructor-private-panel";
import AdminClientShareButton from "@/components/admin-client-share-button";
import ExecutiveContactPill from "@/components/executive-contact-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import { company } from "@/data";
import {
  PRIMARY_CATEGORIES,
  getPrimaryCategory,
  getSubCategoriesByPrimary,
  getSubCategory,
  resolvePrimarySlug,
  type PrimaryCategorySlug,
} from "@/data/taxonomy";
import {
  queryCleanedInstructors,
  getCleanedInstructorById,
  type CleanedInstructor,
  type PaginatedInstructorsResult,
} from "@/services/api";
import { assetUrl } from "@/lib/utils";

const PAGE_SIZE = 16;
const PLACEHOLDER_PHOTO = assetUrl("/images/instructors/placeholder.webp");

function buildInquiryLink(inst: CleanedInstructor): string {
  const params = new URLSearchParams();
  params.set("instructorId", String(inst.id));
  params.set("instructorName", inst.name);
  if (inst.primaryCategories[0]) {
    params.set("category", inst.primaryCategories[0]);
  }
  return `/inquiry?${params.toString()}`;
}

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

function InstructorCatalogCard({
  instructor,
  onOpenModal,
  onQuickEdit,
}: {
  instructor: CleanedInstructor;
  onOpenModal: (inst: CleanedInstructor) => void;
  onQuickEdit?: (inst: CleanedInstructor) => void;
}) {
  const { isAdmin } = useAdminAuth();
  const primaryLabels = instructor.primaryCategories
    .slice(0, 2)
    .map((slug) => getPrimaryCategory(slug)?.shortName || slug);

  return (
    <Card
      className="instructor-card group border border-border/80 hover:border-[#0C4DA2]/40 bg-card flex flex-col overflow-hidden"
      data-testid={`card-instructor-${instructor.id}`}
    >
      {/* Entire upper profile + topics area acts as one full-width touch target */}
      <button
        type="button"
        onClick={() => onOpenModal(instructor)}
        aria-label={`${instructor.name} 강사 상세 프로필 열기`}
        className="w-full flex-1 flex flex-col text-left cursor-pointer touch-manipulation transition-colors hover:bg-slate-50/70 active:bg-slate-100/80 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0C4DA2]"
      >
        <div className="p-4 flex gap-3.5 items-start w-full">
          {/* WebP Portrait */}
          <div className="relative w-20 h-24 rounded-xl overflow-hidden bg-white border border-border/70 flex-shrink-0">
            <img
              src={instructor.photoUrl || PLACEHOLDER_PHOTO}
              alt={`${instructor.name} 강사 프로필`}
              loading="lazy"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.src.endsWith(PLACEHOLDER_PHOTO)) {
                  target.src = PLACEHOLDER_PHOTO;
                }
              }}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Core Identity */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              {instructor.isFeatured && (
                <Badge className="bg-[#0C4DA2] text-white text-xs px-1.5 py-0">추천</Badge>
              )}
              {instructor.isNew && (
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs px-1.5 py-0">
                  신규
                </Badge>
              )}
              {primaryLabels.map((lbl, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="text-xs px-1.5 py-0 border-[#0C4DA2]/25 text-[#0C4DA2] bg-[#0C4DA2]/5"
                >
                  {lbl}
                </Badge>
              ))}
            </div>

            <h3
              className="text-lg font-bold text-foreground group-hover:text-[#0C4DA2] transition-colors break-words leading-snug"
              data-testid={`name-${instructor.id}`}
            >
              {instructor.name}
              <span className="text-xs font-normal text-muted-foreground ml-1">강사</span>
            </h3>

            <p
              className="text-sm text-muted-foreground line-clamp-2 mt-1 leading-[1.6]"
              title={instructor.affiliation || undefined}
            >
              {instructor.affiliation || instructor.career[0] || "기업교육 전문 강사"}
            </p>
          </div>
        </div>

        <div className="px-4 pb-3 w-full flex-1 flex flex-col">
          {/* Representative Topics */}
          <div className="bg-slate-50/90 rounded-lg p-3 mb-3 border border-border/50 w-full">
            <div className="text-xs font-semibold text-[#0C4DA2] mb-1 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
              대표 강의주제
            </div>
            {instructor.lectureTopics.length > 0 ? (
              <p className="text-sm text-foreground/90 line-clamp-2 leading-[1.65]">
                {instructor.lectureTopics.join(" · ")}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground line-clamp-2 leading-[1.65]">
                {instructor.legacySpecialties.length > 0
                  ? `${instructor.legacySpecialties.slice(0, 4).join(", ")} 맞춤 특강`
                  : "기업 맞춤형 특강 및 워크숍"}
              </p>
            )}
          </div>

          {/* Specialty Tags */}
          {instructor.legacySpecialties.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {instructor.legacySpecialties.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
              {instructor.legacySpecialties.length > 3 && (
                <span className="text-xs px-1.5 py-0.5 text-muted-foreground">
                  +{instructor.legacySpecialties.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </button>

      <CardContent className="px-4 pb-4 pt-0">
        {/* Action Buttons */}
        <div className="grid grid-cols-2 adaptive-grid-2 gap-2 pt-2.5 border-t border-border/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenModal(instructor)}
            className="w-full h-full min-w-0 text-xs min-h-[48px] py-2 px-2 break-keep whitespace-normal text-center leading-snug touch-manipulation"
            data-testid={`button-modal-${instructor.id}`}
          >
            상세 프로필
          </Button>
          <Button
            size="sm"
            className="w-full h-full min-w-0 text-xs min-h-[48px] py-2 px-2 break-keep whitespace-normal text-center leading-snug bg-[#0C4DA2] hover:bg-[#093B7E] text-white touch-manipulation"
            asChild
            data-testid={`button-inquire-${instructor.id}`}
          >
            <Link to={buildInquiryLink(instructor)}>섭외 문의</Link>
          </Button>
        </div>

        {/* Strict Admin-Only Quick Controls on Public Catalog Cards (0 DOM nodes when !isAdmin) */}
        {isAdmin && (
          <div
            data-testid={`card-admin-bar-${instructor.id}`}
            className="mt-2 pt-2 border-t border-amber-200 bg-amber-50/70 -mx-4 px-4 pb-1 -mb-1 space-y-1.5"
          >
            <div className="grid grid-cols-2 adaptive-grid-2 gap-1.5">
              <AdminClientShareButton
                instructor={instructor}
                variant="compact"
                className="w-full min-h-[48px] px-2 text-xs"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => (onQuickEdit ? onQuickEdit(instructor) : onOpenModal(instructor))}
                data-testid={`card-admin-edit-${instructor.id}`}
                className="w-full min-h-[48px] px-2 text-xs bg-white border-amber-300 text-amber-950 hover:bg-amber-100 touch-manipulation"
              >
                <Pencil className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                <span>프로필 수정</span>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function InstructorDetailModal({
  instructor,
  open,
  initialEditMode,
  forcePublicView = false,
  onOpenChange,
  onInstructorUpdated,
}: {
  instructor: CleanedInstructor | null;
  open: boolean;
  initialEditMode?: boolean;
  forcePublicView?: boolean;
  onOpenChange: (v: boolean) => void;
  onInstructorUpdated?: (updated: CleanedInstructor) => void;
}) {
  const { isAdmin } = useAdminAuth();
  const effectiveIsAdmin = isAdmin && !forcePublicView;
  if (!instructor) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88dvh] overflow-y-auto overflow-x-hidden p-0">
        <div className="bg-gradient-to-r from-[#0C4DA2] to-[#1565C0] text-white p-6">
          <DialogHeader>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <div className="w-24 h-28 rounded-2xl overflow-hidden bg-white border-2 border-white/40 flex-shrink-0 shadow-md">
                <img
                  src={instructor.photoUrl || PLACEHOLDER_PHOTO}
                  alt={`${instructor.name} 강사`}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_PHOTO;
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 mb-2">
                  {instructor.isFeatured && (
                    <Badge className="bg-amber-400 text-slate-950 text-[11px]">이달의 추천강사</Badge>
                  )}
                  {instructor.primaryCategories.map((slug) => (
                    <Badge
                      key={slug}
                      variant="secondary"
                      className="bg-white/15 text-white border-white/25 text-[11px]"
                    >
                      {getPrimaryCategory(slug)?.name || slug}
                    </Badge>
                  ))}
                </div>
                <DialogTitle className="text-2xl font-bold text-white">
                  {instructor.name} <span className="text-base font-normal text-white/80">강사</span>
                </DialogTitle>
                <DialogDescription className="text-white/90 text-sm mt-1.5 flex items-center justify-center sm:justify-start gap-1.5">
                  <Building2 className="w-4 h-4 flex-shrink-0 opacity-80" />
                  <span>{instructor.affiliation || "기업교육 전문 강사"}</span>
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-5 text-sm">
          {/* Strict Admin-Only Private Panel: Never rendered for guests OR client shared ?instructorId links */}
          {effectiveIsAdmin && (
            <AdminInstructorPrivatePanel
              instructor={instructor}
              initialEditMode={initialEditMode}
              onInstructorUpdated={onInstructorUpdated}
            />
          )}

          {/* Subcategories & Legacy Tags */}
          {(instructor.subCategories.length > 0 || instructor.legacySpecialties.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {instructor.subCategories.map((s) => (
                <Badge key={s} className="bg-[#0C4DA2]/10 text-[#0C4DA2] hover:bg-[#0C4DA2]/15 text-xs">
                  {getSubCategory(s)?.name || s}
                </Badge>
              ))}
              {instructor.legacySpecialties.map((t, i) => (
                <Badge key={i} variant="outline" className="text-xs text-muted-foreground">
                  #{t}
                </Badge>
              ))}
            </div>
          )}

          {/* Lecture Topics */}
          {instructor.lectureTopics.length > 0 && (
            <div className="rounded-xl bg-slate-50 border border-border p-4">
              <h4 className="font-semibold text-[#0C4DA2] mb-2 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                대표 강의 주제
              </h4>
              <ul className="space-y-1.5 text-foreground">
                {instructor.lectureTopics.map((topic, i) => (
                  <li key={i} className="leading-relaxed">
                    • {topic}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Career */}
          {instructor.career.length > 0 && (
            <div>
              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#0C4DA2]" />
                주요 경력
              </h4>
              <ul className="space-y-1 text-muted-foreground">
                {instructor.career.slice(0, 12).map((line, i) => (
                  <li key={i} className="leading-relaxed">
                    • {line}
                  </li>
                ))}
                {instructor.career.length > 12 && (
                  <li className="text-xs text-[#0C4DA2] pt-1">
                    외 {instructor.career.length - 12}개 이력 — 전체 상세 페이지에서 확인
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Education */}
          {instructor.education.length > 0 && (
            <div>
              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#0C4DA2]" />
                학력
              </h4>
              <ul className="space-y-1 text-muted-foreground">
                {instructor.education.map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>
          )}

          {/* External Activities / Client History */}
          {instructor.externalActivities.length > 0 && (
            <div>
              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-[#0C4DA2]" />
                대외활동 · 주요 출강 이력
              </h4>
              <ul className="space-y-1 text-muted-foreground">
                {instructor.externalActivities.slice(0, 8).map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Publications */}
          {instructor.publications.length > 0 && (
            <div>
              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#0C4DA2]" />
                주요 저서
              </h4>
              <ul className="space-y-1 text-muted-foreground">
                {instructor.publications.slice(0, 6).map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Executive Direct Contact Pill & Footer CTA inside Modal */}
          <div className="pt-4 border-t border-border space-y-3">
            <ExecutiveContactPill variant="inquiry" />
            <div className="flex flex-col sm:flex-row gap-2.5 justify-end">
              <Button variant="outline" asChild onClick={() => onOpenChange(false)}>
                <Link to={`/instructor/${instructor.id}`}>
                  <ExternalLink className="w-4 h-4 mr-1.5" />
                  전체 프로필 페이지 열기
                </Link>
              </Button>
              <Button
                className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                asChild
                onClick={() => onOpenChange(false)}
              >
                <Link to={buildInquiryLink(instructor)}>
                  <Calendar className="w-4 h-4 mr-1.5" />
                  이 강사 섭외 문의하기
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function InstructorsCategory() {
  const [matchCategory, params] = useRoute("/instructors/:category");
  const [, setLocation] = useLocation();
  const { scale } = useTextScale();
  const { isAdmin } = useAdminAuth();

  const urlParams = useMemo(() => new URLSearchParams(window.location.search), [window.location.search]);
  const initialSort = (urlParams.get("sort") as "recommended" | "featured" | "new" | "name") || "recommended";
  const initialSearch = urlParams.get("q") || "";

  const activeCategory: PrimaryCategorySlug | "all" = resolvePrimarySlug(
    matchCategory ? params?.category : "all",
  );

  const [subCategory, setSubCategory] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);
  const [sort, setSort] = useState<"recommended" | "featured" | "new" | "name">(initialSort);
  const [photoOnly, setPhotoOnly] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [result, setResult] = useState<PaginatedInstructorsResult | null>(null);
  const [modalInstructor, setModalInstructor] = useState<CleanedInstructor | null>(null);
  const [modalInitialEdit, setModalInitialEdit] = useState<boolean>(false);
  const [modalForcePublicView, setModalForcePublicView] = useState<boolean>(false);

  const handleInstructorUpdated = (updated: CleanedInstructor) => {
    setModalInstructor(updated);
    setResult((prev) => {
      if (!prev) return prev;
      if (updated.isHidden || updated.isPublished === false) {
        const nextItems = prev.items.filter((item) => item.id !== updated.id);
        return {
          ...prev,
          items: nextItems,
          total: Math.max(0, prev.total - 1),
        };
      }
      return {
        ...prev,
        items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
      };
    });
  };

  const activeCategoryMeta = activeCategory !== "all" ? getPrimaryCategory(activeCategory) : undefined;
  const subCategoriesForActive = useMemo(
    () => getSubCategoriesByPrimary(activeCategory),
    [activeCategory],
  );

  useDocumentHead({
    title: activeCategoryMeta
      ? `${activeCategoryMeta.name} 강사진 | ${company.brandName}`
      : `강사소개 (1,160명 검증 강사 DB) | ${company.brandName}`,
    description:
      activeCategoryMeta?.description ||
      `${company.brandName} 8대 대분류 · 28개 중분류 기반 1,160명 B2B 기업교육 강사 통합 검색 및 섭외 플랫폼`,
  });

  // Auto-open public profile modal when opened via shared URL (?instructorId=...)
  // ALWAYS rendered strictly with guest permissions (includeHidden: false, forcePublicView: true)
  useEffect(() => {
    const sharedIdParam = new URLSearchParams(window.location.search).get("instructorId");
    if (!sharedIdParam || !/^\d+$/.test(sharedIdParam)) return;
    let cancelled = false;
    getCleanedInstructorById(Number(sharedIdParam), { includeHidden: false }).then((found) => {
      if (!cancelled && found) {
        setModalForcePublicView(true);
        setModalInitialEdit(false);
        setModalInstructor(found);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Reset subcategory & page when primary category changes
  useEffect(() => {
    setSubCategory("all");
    setPage(1);
  }, [activeCategory]);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Fetch filtered & paginated instructors
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    queryCleanedInstructors({
      category: activeCategory,
      subCategory,
      search: debouncedSearch,
      sort,
      photoOnly,
      page,
      pageSize: PAGE_SIZE,
    }).then((res) => {
      if (!cancelled) {
        setResult(res);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeCategory, subCategory, debouncedSearch, sort, photoOnly, page]);

  const handlePrimarySelect = (slug: PrimaryCategorySlug | "all") => {
    if (slug === "all") {
      setLocation("/instructors");
    } else {
      setLocation(`/instructors/${slug}`);
    }
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    const anchor = document.getElementById("instructor-catalog-top");
    if (anchor) {
      anchor.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const pageNumbers = result ? getPageNumbers(result.page, result.totalPages) : [];

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      {/* Page Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 opacity-90 [&_a]:text-white/90 [&_button]:text-white/90">
            <PageUtilityLinks />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <Badge className="bg-white/15 text-white border-white/25 mb-3">
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                8대 대분류 · 28개 중분류 · 1,160명 강사 DB
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
                {activeCategoryMeta ? activeCategoryMeta.name : "전체 검증 강사진 탐색"}
              </h1>
              <p className="text-white/85 text-base sm:text-lg max-w-2xl">
                {activeCategoryMeta
                  ? activeCategoryMeta.description
                  : "기업교육 목적에 맞춰 분야·키워드로 최적의 강사를 찾고 24시간 내 맞춤 제안을 받아보세요."}
              </p>
            </div>

            {/* Search Input in Hero */}
            <div className="w-full lg:w-[420px]">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="강사명, 소속, 강의주제, 키워드 검색 (예: 리더십, AI, PB)"
                  className="pl-11 pr-12 min-h-[48px] bg-white text-foreground border-0 shadow-lg rounded-xl text-sm"
                  data-testid="input-instructor-search"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="검색어 지우기"
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Taxonomy Bar */}
      <div
        id="instructor-catalog-top"
        className={`bg-slate-50 border-b border-border ${
          scale === 130 ? "relative" : "lg:sticky lg:top-[6.25rem] z-30"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          {/* 8 Primary Category Pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="8대 대분류 필터">
            <Button
              type="button"
              size="sm"
              variant={activeCategory === "all" ? "default" : "outline"}
              onClick={() => handlePrimarySelect("all")}
              className={
                activeCategory === "all"
                  ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                  : "bg-white hover:border-[#0C4DA2]/50"
              }
              data-testid="filter-primary-all"
            >
              전체
              {result && (
                <span className="ml-1.5 text-xs opacity-80">
                  ({result.categoryCounts.all?.toLocaleString() ?? 0})
                </span>
              )}
            </Button>

            {PRIMARY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.slug;
              const cnt = result?.categoryCounts[cat.slug] ?? 0;
              return (
                <Button
                  key={cat.slug}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  onClick={() => handlePrimarySelect(cat.slug)}
                  className={
                    active
                      ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                      : "bg-white hover:border-[#0C4DA2]/50"
                  }
                  data-testid={`filter-primary-${cat.slug}`}
                >
                  {cat.shortName}
                  {result && <span className="ml-1.5 text-xs opacity-80">({cnt})</span>}
                </Button>
              );
            })}
          </div>

          {/* 28 Subcategory Chips (Contextual to selected primary category) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 flex-shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              세부 분야:
            </span>
            <button
              type="button"
              onClick={() => {
                setSubCategory("all");
                setPage(1);
              }}
              className={`min-h-[44px] min-w-[44px] text-xs px-3.5 py-2 rounded-full border transition-colors flex-shrink-0 inline-flex items-center justify-center ${
                subCategory === "all"
                  ? "bg-[#0C4DA2] text-white border-[#0C4DA2]"
                  : "bg-white text-muted-foreground border-border hover:border-[#0C4DA2]/40"
              }`}
            >
              전체 세부 ({result?.subCategoryCounts.all ?? 0})
            </button>
            {subCategoriesForActive.map((sub) => {
              const active = subCategory === sub.slug;
              const cnt = result?.subCategoryCounts[sub.slug] ?? 0;
              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => {
                    setSubCategory(sub.slug);
                    setPage(1);
                  }}
                  className={`min-h-[44px] min-w-[44px] text-xs px-3.5 py-2 rounded-full border transition-colors flex-shrink-0 inline-flex items-center justify-center ${
                    active
                      ? "bg-[#0C4DA2] text-white border-[#0C4DA2]"
                      : "bg-white text-muted-foreground border-border hover:border-[#0C4DA2]/40"
                  }`}
                  data-testid={`filter-sub-${sub.slug}`}
                >
                  {sub.name} ({cnt})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Toolbar & Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="w-4 h-4 text-[#0C4DA2]" />
            <span>
              검색 결과{" "}
              <strong className="text-foreground font-bold">
                {result ? result.total.toLocaleString() : "..."}
              </strong>
              명
              {result && result.total > 0 && (
                <span className="ml-2 text-xs">
                  ({(result.page - 1) * result.pageSize + 1}–
                  {Math.min(result.page * result.pageSize, result.total)} 표시)
                </span>
              )}
            </span>
            {(debouncedSearch || subCategory !== "all" || photoOnly) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-[44px] min-w-[44px] px-3 text-xs text-[#0C4DA2]"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setSubCategory("all");
                  setPhotoOnly(false);
                  setPage(1);
                }}
              >
                필터 초기화
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 min-h-[44px] px-2 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={photoOnly}
                onChange={(e) => {
                  setPhotoOnly(e.target.checked);
                  setPage(1);
                }}
                className="w-5 h-5 rounded border-border text-[#0C4DA2] focus:ring-[#0C4DA2]"
              />
              사진 등록 강사만
            </label>

            <Select
              value={sort}
              onValueChange={(v) => {
                setSort(v as typeof sort);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[175px] min-h-[44px] text-xs bg-white" data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recommended">추천순 (기본)</SelectItem>
                <SelectItem value="featured">이달의 추천강사 우선</SelectItem>
                <SelectItem value="new">신규등록 강사 우선</SelectItem>
                <SelectItem value="name">이름 가나다순</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 rounded-xl bg-slate-100 animate-pulse border border-border/50"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && result && result.items.length === 0 && (
          <Card className="p-12 text-center border-dashed">
            <p className="text-lg font-semibold text-foreground mb-2">
              조건에 맞는 강사를 찾지 못했습니다
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              검색어를 줄이거나 다른 분야를 선택해 보세요. 찾으시는 강사가 목록에 없다면 미등록 강사 섭외도 가능합니다.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setSubCategory("all");
                  setPhotoOnly(false);
                  handlePrimarySelect("all");
                }}
              >
                전체 강사 다시 보기
              </Button>
              <Button className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white" asChild>
                <Link to="/inquiry?type=unlisted_request">미등록 강사 맞춤 섭외 요청</Link>
              </Button>
            </div>
          </Card>
        )}

        {/* 16-item Grid */}
        {!loading && result && result.items.length > 0 && (
          <>
            <div
              className={
                scale === 130
                  ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
                  : scale === 115
                    ? "grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                    : "grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
              }
              data-testid="instructors-grid"
            >
              {result.items.map((inst) => (
                <InstructorCatalogCard
                  key={inst.id}
                  instructor={inst}
                  onOpenModal={(item) => {
                    setModalForcePublicView(false);
                    setModalInitialEdit(false);
                    setModalInstructor(item);
                  }}
                  onQuickEdit={(item) => {
                    setModalForcePublicView(false);
                    setModalInitialEdit(true);
                    setModalInstructor(item);
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
            {result.totalPages > 1 && (
              <nav
                className="mt-10 flex items-center justify-center gap-2 flex-wrap"
                aria-label="강사 목록 페이지네이션"
                data-testid="pagination"
              >
                <Button
                  variant="outline"
                  size="icon"
                  className="min-h-[44px] min-w-[44px]"
                  disabled={result.page <= 1}
                  onClick={() => handlePageChange(1)}
                  aria-label="첫 페이지"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="min-h-[44px] min-w-[44px]"
                  disabled={result.page <= 1}
                  onClick={() => handlePageChange(result.page - 1)}
                  aria-label="이전 페이지"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                {pageNumbers.map((p, idx) =>
                  p === "ellipsis" ? (
                    <span key={`e-${idx}`} className="px-2 text-muted-foreground text-sm">
                      …
                    </span>
                  ) : (
                    <Button
                      key={p}
                      variant={result.page === p ? "default" : "outline"}
                      size="sm"
                      className={
                        result.page === p
                          ? "min-h-[44px] min-w-[44px] bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                          : "min-h-[44px] min-w-[44px]"
                      }
                      onClick={() => handlePageChange(p)}
                    >
                      {p}
                    </Button>
                  ),
                )}

                <Button
                  variant="outline"
                  size="icon"
                  className="min-h-[44px] min-w-[44px]"
                  disabled={result.page >= result.totalPages}
                  onClick={() => handlePageChange(result.page + 1)}
                  aria-label="다음 페이지"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="min-h-[44px] min-w-[44px]"
                  disabled={result.page >= result.totalPages}
                  onClick={() => handlePageChange(result.totalPages)}
                  aria-label="마지막 페이지"
                >
                  <ChevronsRight className="w-4 h-4" />
                </Button>
              </nav>
            )}
          </>
        )}
      </main>

      {/* Bottom CTA */}
      <section className="bg-slate-50 border-t border-border py-14">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            원하는 강사를 직접 고르기 어려우신가요?
          </h2>
          <p className="text-base text-muted-foreground mb-6">
            교육 대상·일정·예산만 알려주시면 1,160명 강사 DB에서 가장 적합한 2~3인을 24시간 내 무료 큐레이션해 드립니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
              asChild
              data-testid="button-inquiry"
            >
              <Link to="/inquiry">24시간 맞춤 강사 섭외 문의</Link>
            </Button>
            <Button variant="outline" size="lg" asChild data-testid="button-partner">
              <Link to="/apply">
                <UserPlus className="w-4 h-4 mr-2" />
                강사 등록 신청 (등록비 0원)
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <InstructorDetailModal
        instructor={modalInstructor}
        open={Boolean(modalInstructor)}
        initialEditMode={modalInitialEdit}
        forcePublicView={modalForcePublicView}
        onInstructorUpdated={handleInstructorUpdated}
        onOpenChange={(open) => {
          if (!open) {
            setModalInstructor(null);
            setModalInitialEdit(false);
            setModalForcePublicView(false);
            const sp = new URLSearchParams(window.location.search);
            if (sp.has("instructorId")) {
              sp.delete("instructorId");
              const qs = sp.toString();
              const cleanUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
              window.history.replaceState(null, "", cleanUrl);
            }
          }
        }}
      />

      <Footer />
    </div>
  );
}
