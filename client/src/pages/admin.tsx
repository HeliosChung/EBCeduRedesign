import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useLocation } from "wouter";
import {
  Shield,
  Users,
  Inbox,
  UserCheck,
  CheckCircle2,
  LogOut,
  Plus,
  Pencil,
  Search,
  Database,
  RefreshCw,
  ArrowLeft,
  ChevronRight,
  Clock,
  XCircle,
  Eye,
  EyeOff,
  Trash2,
  Upload,
  ImageOff,
  PhoneCall,
  CalendarCheck2,
  Banknote,
  Lock,
  MapPin,
  RotateCcw,
  Fingerprint,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import AdminClientShareButton from "@/components/admin-client-share-button";
import AdminMemoAssistant, { type MemoAssistantPatch } from "@/components/admin-memo-assistant";
import { prependAdminMemoSummary } from "@/lib/admin-memo-parser";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { company } from "@/data";
import {
  PRIMARY_CATEGORIES,
  SUB_CATEGORIES,
  getPrimaryCategory,
  type PrimaryCategorySlug,
} from "@/data/taxonomy";
import { assetUrl } from "@/lib/utils";
import { resizeProfilePhotoFile } from "@/lib/image-resize";
import {
  WEEKDAYS,
  FEE_TIER_OPTIONS,
  TAX_TYPE_OPTIONS,
  fetchAdminInquiries,
  updateInquiryStatus,
  fetchAdminApplications,
  updateApplicationStatus,
  queryAdminInstructors,
  upsertAdminInstructor,
  upsertInstructorPrivateInfo,
  toggleAdminInstructorVisibility,
  deleteAdminInstructor,
  type AdminInquiryRecord,
  type AdminApplicationRecord,
  type AdminInstructorWithPrivate,
  type InquiryStatus,
  type ApplicationStatus,
  type Weekday,
  type FeeTier,
  type TaxType,
} from "@/services/api";

const INQUIRY_STATUS_META: Record<InquiryStatus, { label: string; className: string }> = {
  new: { label: "접수", className: "bg-blue-100 text-blue-800 border-blue-200" },
  in_progress: { label: "상담중", className: "bg-amber-100 text-amber-800 border-amber-200" },
  quoted: { label: "제안/견적", className: "bg-purple-100 text-purple-800 border-purple-200" },
  confirmed: { label: "확정", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  closed: { label: "종료", className: "bg-slate-100 text-slate-700 border-slate-200" },
};

const APP_STATUS_META: Record<ApplicationStatus, { label: string; className: string }> = {
  submitted: { label: "접수대기", className: "bg-blue-100 text-blue-800 border-blue-200" },
  under_review: { label: "검토중", className: "bg-amber-100 text-amber-800 border-amber-200" },
  approved: { label: "승인완료", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  rejected: { label: "반려", className: "bg-red-100 text-red-700 border-red-200" },
};

const formatPhoneInput = (value: string) => {
  const nums = value.replace(/[^\d]/g, "");
  if (nums.length <= 3) return nums;
  if (nums.startsWith("02")) {
    if (nums.length <= 5) return `${nums.slice(0, 2)}-${nums.slice(2)}`;
    if (nums.length <= 9) return `${nums.slice(0, 2)}-${nums.slice(2, 5)}-${nums.slice(5)}`;
    return `${nums.slice(0, 2)}-${nums.slice(2, 6)}-${nums.slice(6, 10)}`;
  }
  if (nums.length <= 7) return `${nums.slice(0, 3)}-${nums.slice(3)}`;
  return `${nums.slice(0, 3)}-${nums.slice(3, 7)}-${nums.slice(7, 11)}`;
};

interface InstructorEditState {
  id?: number;
  name: string;
  affiliation: string;
  photoUrl: string;
  hasOriginalPhoto: boolean;
  primaryCategories: PrimaryCategorySlug[];
  subCategories: string[];
  lectureTopicsText: string;
  educationText: string;
  careerText: string;
  externalActivitiesText: string;
  publicationsText: string;
  etc: string;
  isFeatured: boolean;
  isNew: boolean;
  isHidden: boolean;
  isPublished: boolean;
  // Admin-only private fields
  phone: string;
  email: string;
  region: string;
  feeTier: FeeTier | "";
  feeStandard: string;
  taxType: TaxType | "";
  availableDays: Weekday[];
  unavailableDays: Weekday[];
  adminNotes: string;
}

const EMPTY_EDIT_STATE: InstructorEditState = {
  name: "",
  affiliation: "",
  photoUrl: "/images/instructors/placeholder.webp",
  hasOriginalPhoto: false,
  primaryCategories: ["leadership-comm"],
  subCategories: [],
  lectureTopicsText: "",
  educationText: "",
  careerText: "",
  externalActivitiesText: "",
  publicationsText: "",
  etc: "",
  isFeatured: false,
  isNew: true,
  isHidden: false,
  isPublished: true,
  phone: "",
  email: "",
  region: "",
  feeTier: "",
  feeStandard: "",
  taxType: "",
  availableDays: [],
  unavailableDays: [],
  adminNotes: "",
};

function toEditState(inst: AdminInstructorWithPrivate): InstructorEditState {
  const p = inst.privateInfo;
  const hidden = Boolean(inst.isHidden || inst.isPublished === false);
  return {
    id: inst.id,
    name: inst.name,
    affiliation: inst.affiliation || "",
    photoUrl: inst.photoUrl || "/images/instructors/placeholder.webp",
    hasOriginalPhoto: Boolean(inst.hasOriginalPhoto),
    primaryCategories:
      inst.primaryCategories.length > 0 ? inst.primaryCategories : ["leadership-comm"],
    subCategories: inst.subCategories || [],
    lectureTopicsText: inst.lectureTopics.join("\n"),
    educationText: inst.education.join("\n"),
    careerText: inst.career.join("\n"),
    externalActivitiesText: inst.externalActivities.join("\n"),
    publicationsText: inst.publications.join("\n"),
    etc: inst.etc || "",
    isFeatured: inst.isFeatured,
    isNew: inst.isNew,
    isHidden: hidden,
    isPublished: !hidden,
    phone: p?.phone || "",
    email: p?.email || "",
    region: p?.region || "",
    feeTier: p?.feeTier || "",
    feeStandard: p?.feeStandard || "",
    taxType: p?.taxType || "",
    availableDays: p?.availableDays || [],
    unavailableDays: p?.unavailableDays || [],
    adminNotes: p?.adminNotes || "",
  };
}

export default function Admin() {
  useDocumentHead({
    title: `운영진 관리자 콘솔 | ${company.brandName}`,
    description: `${company.brandName} 강사·섭외문의·강사등록 신청 통합 관리 백오피스`,
    noIndex: true,
  });

  const { toast } = useToast();
  const [, navigateTo] = useLocation();
  const {
    isAdmin,
    authChecked,
    adminEmail,
    adminRole,
    adminRoleLabel,
    canManageAdmins,
    isSupabaseMode,
    isAuthConfigured,
    allowedRoster,
    lockedSecondsLeft,
    passkeySupported,
    registeredPasskey,
    signIn,
    signInWithPasskey,
    enablePasskeyOnThisDevice,
    removePasskeyOnThisDevice,
    signOut,
  } = useAdminAuth();

  // Login Form State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);

  // Dashboard Data State
  const [loadingData, setLoadingData] = useState(false);
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [applications, setApplications] = useState<AdminApplicationRecord[]>([]);
  const [instructors, setInstructors] = useState<AdminInstructorWithPrivate[]>([]);
  const [totalInstructors, setTotalInstructors] = useState(0);
  const [filteredInstCount, setFilteredInstCount] = useState(0);
  const [hiddenInstCount, setHiddenInstCount] = useState(0);
  const [registeredPrivateCount, setRegisteredPrivateCount] = useState(0);

  // Filters & Modals
  const [activeTab, setActiveTab] = useState<
    "instructors" | "inquiries" | "applications" | "admins"
  >("instructors");
  const [inquiryFilter, setInquiryFilter] = useState<string>("all");
  const [applicationFilter, setApplicationFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const dashboardListRef = useRef<HTMLDivElement | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<AdminInquiryRecord | null>(null);
  const [inquiryNotesDraft, setInquiryNotesDraft] = useState("");
  const [selectedApp, setSelectedApp] = useState<AdminApplicationRecord | null>(null);

  const scrollToDashboardList = useCallback(() => {
    window.requestAnimationFrame(() => {
      dashboardListRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  // Admin Instructor Quick Matching Filters
  const [instSearch, setInstSearch] = useState("");
  const [selectedDays, setSelectedDays] = useState<Weekday[]>([]);
  const [selectedFeeTier, setSelectedFeeTier] = useState<FeeTier | "all" | "registered">("all");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "visible" | "hidden">("all");
  const [instPage, setInstPage] = useState(1);
  const [instTotalPages, setInstTotalPages] = useState(1);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editState, setEditState] = useState<InstructorEditState>(EMPTY_EDIT_STATE);
  const [savingInstructor, setSavingInstructor] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoInfoNote, setPhotoInfoNote] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<AdminInstructorWithPrivate | null>(null);
  const [deletingInstructor, setDeletingInstructor] = useState(false);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [inqList, appList, instRes] = await Promise.all([
        fetchAdminInquiries(),
        fetchAdminApplications(),
        queryAdminInstructors({
          search: instSearch,
          availableDays: selectedDays,
          feeTier: selectedFeeTier,
          visibility: visibilityFilter,
          page: instPage,
          pageSize: 15,
        }),
      ]);
      setInquiries(inqList);
      setApplications(appList);
      setInstructors(instRes.items);
      setTotalInstructors(instRes.totalAll);
      setFilteredInstCount(instRes.total);
      setHiddenInstCount(instRes.hiddenCount);
      setRegisteredPrivateCount(instRes.registeredPrivateCount);
      setInstTotalPages(instRes.totalPages);
    } catch (err: any) {
      toast({
        title: "데이터 불러오기 실패",
        description: err?.message || "권한 또는 네트워크 상태를 확인해 주세요.",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  }, [instSearch, selectedDays, selectedFeeTier, visibilityFilter, instPage, toast]);

  useEffect(() => {
    if (isAdmin) {
      loadDashboardData();
    }
  }, [isAdmin, loadDashboardData]);

  // 푸터 [관리자] 링크로 진입해 로그인에 성공하면 직전에 보던 일반 페이지로 복귀
  const wasAdminOnMount = useRef(isAdmin);
  useEffect(() => {
    if (!isAdmin || wasAdminOnMount.current) return;
    wasAdminOnMount.current = true;
    const from = new URLSearchParams(window.location.search).get("from");
    if (from && from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/admin")) {
      navigateTo(from);
    }
  }, [isAdmin, navigateTo]);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      await signIn(loginEmail, loginPassword);
      setLoginPassword("");
      toast({
        title: "관리자 인증 완료",
        description: `${loginEmail.trim()} 계정으로 전역 관리자 모드가 활성화되었습니다.`,
      });
    } catch (err: any) {
      const msg = err?.message || "이메일 또는 비밀번호를 확인해 주세요.";
      setLoginError(msg);
      toast({
        title: "관리자 인증 실패",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setPasskeyBusy(true);
    setLoginError("");
    try {
      await signInWithPasskey();
      toast({
        title: "기기 생체·패턴 간편 로그인 완료",
        description: "전역 관리자 모드가 활성화되었습니다.",
      });
    } catch (err: any) {
      const msg = err?.message || "기기 인증에 실패했습니다. 이메일·비밀번호로 로그인해 주세요.";
      setLoginError(msg);
      toast({
        title: "간편 로그인 실패",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setPasskeyBusy(false);
    }
  };

  const handleRegisterPasskey = async () => {
    setPasskeyBusy(true);
    try {
      const saved = await enablePasskeyOnThisDevice();
      toast({
        title: "지문·패턴 간편 로그인이 등록되었습니다",
        description: `${saved.deviceLabel}에서 다음 로그인부터 1초 만에 접속할 수 있습니다.`,
      });
    } catch (err: any) {
      toast({
        title: "기기 인증 등록 실패",
        description: err?.message || "이 브라우저/기기에서 등록할 수 없습니다.",
        variant: "destructive",
      });
    } finally {
      setPasskeyBusy(false);
    }
  };

  const handleInquiryStatusChange = async (
    id: string,
    status: InquiryStatus,
    notes?: string,
  ) => {
    try {
      await updateInquiryStatus(id, status, notes);
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status, adminNotes: notes ?? item.adminNotes } : item,
        ),
      );
      toast({
        title: "문의 상태가 변경되었습니다",
        description: `상태: ${INQUIRY_STATUS_META[status].label}`,
      });
    } catch (err: any) {
      toast({ title: "상태 변경 실패", description: err?.message, variant: "destructive" });
    }
  };

  const handleApplicationAction = async (
    app: AdminApplicationRecord,
    nextStatus: ApplicationStatus,
  ) => {
    try {
      const res = await updateApplicationStatus(app, nextStatus);
      // When approving, also seed the applicant's private contact info into instructor_private_info!
      if (nextStatus === "approved" && res.approvedInstructorId) {
        await upsertInstructorPrivateInfo({
          instructorId: res.approvedInstructorId,
          phone: app.phone || "",
          email: app.email || "",
          region: "",
          feeTier: "negotiable",
          feeStandard: app.expectedFeeNote || "",
          taxType: "",
          availableDays: [],
          unavailableDays: [],
          adminNotes: `강사등록 신청서 승인 전환 (${new Date().toISOString().slice(0, 10)})`,
        });
      }
      await loadDashboardData();
      setSelectedApp(null);
      toast({
        title:
          nextStatus === "approved"
            ? "강사 승인 및 DB 등록 완료"
            : `신청 상태 변경 (${APP_STATUS_META[nextStatus].label})`,
        description: res.approvedInstructorId
          ? `${app.applicantName} 강사가 강사 목록(ID #${res.approvedInstructorId}) 및 비공개 연락처 DB에 등록되었습니다.`
          : undefined,
      });
    } catch (err: any) {
      toast({ title: "처리 실패", description: err?.message, variant: "destructive" });
    }
  };

  const toggleEditDay = (day: Weekday, target: "available" | "unavailable") => {
    setEditState((prev) => {
      if (target === "available") {
        const exists = prev.availableDays.includes(day);
        return {
          ...prev,
          availableDays: exists
            ? prev.availableDays.filter((d) => d !== day)
            : [...prev.availableDays, day],
          unavailableDays: prev.unavailableDays.filter((d) => d !== day),
        };
      }
      const exists = prev.unavailableDays.includes(day);
      return {
        ...prev,
        unavailableDays: exists
          ? prev.unavailableDays.filter((d) => d !== day)
          : [...prev.unavailableDays, day],
        availableDays: prev.availableDays.filter((d) => d !== day),
      };
    });
  };

  const handleSaveInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editState.name.trim()) {
      toast({ title: "강사명을 입력해 주세요", variant: "destructive" });
      return;
    }
    setSavingInstructor(true);
    try {
      const splitLines = (s: string) =>
        s
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean);

      const saved = await upsertAdminInstructor({
        id: editState.id,
        name: editState.name.trim(),
        affiliation: editState.affiliation.trim() || null,
        photoUrl: editState.photoUrl.trim() || "/images/instructors/placeholder.webp",
        hasOriginalPhoto: editState.hasOriginalPhoto,
        primaryCategories:
          editState.primaryCategories.length > 0
            ? editState.primaryCategories
            : ["leadership-comm"],
        subCategories: editState.subCategories,
        lectureTopics: splitLines(editState.lectureTopicsText),
        education: splitLines(editState.educationText),
        career: splitLines(editState.careerText),
        externalActivities: splitLines(editState.externalActivitiesText),
        publications: splitLines(editState.publicationsText),
        etc: editState.etc.trim() || null,
        isFeatured: editState.isFeatured,
        isNew: editState.isNew,
        isHidden: editState.isHidden,
        isPublished: !editState.isHidden,
      });

      await upsertInstructorPrivateInfo({
        instructorId: saved.id,
        phone: editState.phone,
        email: editState.email,
        region: editState.region,
        feeTier: editState.feeTier,
        feeStandard: editState.feeStandard,
        taxType: editState.taxType,
        availableDays: editState.availableDays,
        unavailableDays: editState.unavailableDays,
        adminNotes: editState.adminNotes,
      });

      toast({
        title: editState.id ? "강사 및 섭외 정보 수정 완료" : "신규 강사 등록 완료",
        description: `${saved.name} 강사 (ID #${saved.id})의 공개 프로필과 비공개 섭외 정보가 저장되었습니다.`,
      });
      setEditModalOpen(false);
      await loadDashboardData();
    } catch (err: any) {
      toast({ title: "저장 실패", description: err?.message, variant: "destructive" });
    } finally {
      setSavingInstructor(false);
    }
  };

  const handleToggleVisibility = async (inst: AdminInstructorWithPrivate) => {
    const nextHidden = !inst.isHidden;
    try {
      await toggleAdminInstructorVisibility(inst.id, nextHidden);
      toast({
        title: nextHidden ? "강사를 숨김 처리했습니다" : "강사를 홈페이지에 다시 노출했습니다",
        description: nextHidden
          ? `${inst.name} 강사는 일반 방문자 목록에서 즉시 제외됩니다.`
          : `${inst.name} 강사가 일반 방문자 목록에 정상 노출됩니다.`,
      });
      await loadDashboardData();
    } catch (err: any) {
      toast({ title: "상태 변경 실패", description: err?.message, variant: "destructive" });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingInstructor(true);
    try {
      await deleteAdminInstructor(deleteTarget.id);
      toast({
        title: "강사가 삭제되었습니다",
        description: `${deleteTarget.name} 강사 (#${deleteTarget.id})가 목록에서 제거되었습니다.`,
      });
      setDeleteTarget(null);
      await loadDashboardData();
    } catch (err: any) {
      toast({ title: "삭제 실패", description: err?.message, variant: "destructive" });
    } finally {
      setDeletingInstructor(false);
    }
  };

  const handlePhotoUpload = async (file?: File) => {
    if (!file) return;
    setPhotoUploading(true);
    try {
      const resized = await resizeProfilePhotoFile(file);
      setEditState((prev) => ({
        ...prev,
        photoUrl: resized.dataUrl,
        hasOriginalPhoto: true,
      }));
      setPhotoInfoNote(`리사이징 완료: ${resized.width}×${resized.height}px (${resized.kb}KB)`);
      toast({
        title: "프로필 사진이 준비되었습니다",
        description: `최대 400px 자동 최적화 완료 (${resized.width}×${resized.height}px, ${resized.kb}KB). 하단 [저장하기]를 누르면 반영됩니다.`,
      });
    } catch (err: any) {
      toast({
        title: "이미지 업로드 실패",
        description: err?.message || "다른 이미지 파일로 시도해 주세요.",
        variant: "destructive",
      });
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleResetPhoto = () => {
    setEditState((prev) => ({
      ...prev,
      photoUrl: "/images/instructors/placeholder.webp",
      hasOriginalPhoto: false,
    }));
    setPhotoInfoNote("기본 아바타로 초기화됨 (저장 시 반영)");
  };

  const toggleEditPrimaryCategory = (slug: PrimaryCategorySlug) => {
    setEditState((prev) => {
      const exists = prev.primaryCategories.includes(slug);
      const nextPrimary = exists
        ? prev.primaryCategories.filter((s) => s !== slug)
        : [...prev.primaryCategories, slug];
      // Remove subcategories belonging to unchecked primary category
      const validSubSlugs = new Set(
        SUB_CATEGORIES.filter((s) => nextPrimary.includes(s.primarySlug)).map((s) => s.slug),
      );
      return {
        ...prev,
        primaryCategories: nextPrimary,
        subCategories: prev.subCategories.filter((s) => validSubSlugs.has(s)),
      };
    });
  };

  const toggleEditSubCategory = (subSlug: string, parentSlug: PrimaryCategorySlug) => {
    setEditState((prev) => {
      const exists = prev.subCategories.includes(subSlug);
      const nextSub = exists
        ? prev.subCategories.filter((s) => s !== subSlug)
        : [...prev.subCategories, subSlug];
      const nextPrimary =
        !exists && !prev.primaryCategories.includes(parentSlug)
          ? [...prev.primaryCategories, parentSlug]
          : prev.primaryCategories;
      return {
        ...prev,
        primaryCategories: nextPrimary,
        subCategories: nextSub,
      };
    });
  };

  const handleApplyEditMemoPatch = (patch: MemoAssistantPatch) => {
    setEditState((prev) => {
      const avail = new Set<Weekday>(prev.availableDays);
      const unavail = new Set<Weekday>(prev.unavailableDays);
      for (const d of patch.addAvailableDays || []) {
        avail.add(d);
        unavail.delete(d);
      }
      for (const d of patch.addUnavailableDays || []) {
        unavail.add(d);
        avail.delete(d);
      }
      let nextTax = prev.taxType;
      if (patch.taxType) {
        if (
          (prev.taxType === "withholding_3_3" && patch.taxType === "tax_invoice") ||
          (prev.taxType === "tax_invoice" && patch.taxType === "withholding_3_3")
        ) {
          nextTax = "both";
        } else {
          nextTax = patch.taxType;
        }
      }
      return {
        ...prev,
        feeStandard: patch.feeStandard ?? prev.feeStandard,
        feeTier: patch.feeTier ?? prev.feeTier,
        taxType: nextTax,
        region: prev.region || patch.region || "",
        availableDays: WEEKDAYS.filter((d) => avail.has(d)),
        unavailableDays: WEEKDAYS.filter((d) => unavail.has(d)),
        adminNotes: patch.prependNote
          ? prependAdminMemoSummary(prev.adminNotes, patch.prependNote)
          : prev.adminNotes,
      };
    });
  };

  const toggleFilterDay = (day: Weekday) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
    setInstPage(1);
  };

  // ================= AUTH LOGIN VIEW =================
  if (!authChecked) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="text-sm text-muted-foreground">인증 상태 확인 중...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="text-center">
            <div className="w-12 h-12 rounded-xl bg-[#0C4DA2] text-white flex items-center justify-center font-bold text-xl mx-auto mb-3 shadow-md">
              EBC
            </div>
            <h1 className="text-2xl font-bold text-foreground">운영진 관리자 콘솔</h1>
            <p className="text-sm text-muted-foreground mt-1">
              강사 섭외 연락처·단가 관리 · 문의 처리 · 강사 등록 승인
            </p>
          </div>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#0C4DA2]" />
                {isSupabaseMode ? "Supabase 2인 한정 관리자 인증" : "이비씨에듀 2인 한정 관리자 보안 로그인"}
              </CardTitle>
              <CardDescription>
                신규 회원가입은 차단되어 있으며, 환경변수에 등록된 2인 관리자 화이트리스트(최고 총괄 관리자 · 프로그램·기술 운영 관리자)만 접속할 수 있습니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isAuthConfigured && (
                <div
                  role="alert"
                  data-testid="admin-env-missing-alert"
                  className="rounded-lg bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 space-y-1 leading-relaxed"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                    관리자 인증 환경변수 미설정 (보안 잠금)
                  </div>
                  <p>
                    실서버 보안 원칙에 따라 관리자 계정 및 비밀번호는 코드에 저장되지 않습니다.
                    배포 환경변수에 <code>VITE_ADMIN_EMAILS</code>와{" "}
                    <code>VITE_ADMIN_MASTER_HASH</code>(또는 Supabase Auth 환경변수)를 설정해 주세요.
                  </p>
                </div>
              )}

              {/* 1-Second Device Passkey Login (Fingerprint / Face ID / Lock Pattern / PIN) */}
              {isAuthConfigured && passkeySupported && registeredPasskey && (
                <div className="rounded-xl bg-[#0C4DA2]/[0.06] border-2 border-[#0C4DA2]/25 p-3.5 space-y-2.5">
                  <div className="text-xs text-foreground leading-snug">
                    <strong className="text-[#0C4DA2]">등록된 기기 인증 감지:</strong>{" "}
                    {registeredPasskey.email} ({registeredPasskey.deviceLabel})
                  </div>
                  <Button
                    type="button"
                    disabled={passkeyBusy || lockedSecondsLeft > 0}
                    onClick={handlePasskeyLogin}
                    data-testid="admin-passkey-login"
                    className="w-full min-h-[52px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm"
                  >
                    <Fingerprint className="w-5 h-5 mr-2 flex-shrink-0" />
                    {passkeyBusy ? "본인 확인 중..." : "📱 지문·패턴으로 간편 로그인"}
                  </Button>
                </div>
              )}

              <div className="rounded-lg bg-slate-50 border border-border p-3 text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">보안 정책:</strong> 5회 연속 오류 시 5분간
                자동 잠금 · 2시간 미활동 시 자동 로그아웃 · 최초 로그인 후 이 기기에 지문/얼굴/패턴
                간편 로그인을 등록할 수 있습니다.
              </div>

              <form onSubmit={handleSupabaseLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-login-email" className="text-sm font-medium">
                    관리자 이메일 (2인 화이트리스트 전용)
                  </label>
                  <Input
                    id="admin-login-email"
                    type="email"
                    required
                    disabled={!isAuthConfigured || lockedSecondsLeft > 0}
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="등록된 관리자 이메일 입력"
                    data-testid="admin-login-email"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="admin-login-password" className="text-sm font-medium">
                    {isSupabaseMode ? "비밀번호" : "관리자 마스터 비밀번호"}
                  </label>
                  <Input
                    id="admin-login-password"
                    type="password"
                    required
                    disabled={!isAuthConfigured || lockedSecondsLeft > 0}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    data-testid="admin-login-password"
                  />
                </div>

                {loginError && (
                  <div
                    role="alert"
                    data-testid="admin-login-error"
                    className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-medium text-red-700"
                  >
                    {loginError}
                  </div>
                )}

                {lockedSecondsLeft > 0 && (
                  <div
                    role="alert"
                    data-testid="admin-lockout-alert"
                    className="rounded-lg bg-amber-50 border border-amber-300 px-3 py-2.5 text-xs font-semibold text-amber-900"
                  >
                    5회 오류 보안 잠금 활성 중:{" "}
                    {Math.floor(lockedSecondsLeft / 60) > 0
                      ? `${Math.floor(lockedSecondsLeft / 60)}분 ${lockedSecondsLeft % 60}초`
                      : `${lockedSecondsLeft}초`}{" "}
                    후 다시 로그인할 수 있습니다.
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={!isAuthConfigured || loginLoading || lockedSecondsLeft > 0}
                  className="w-full min-h-[48px] bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                  data-testid="admin-login-submit"
                >
                  {loginLoading
                    ? "인증 확인 중..."
                    : lockedSecondsLeft > 0
                      ? `잠금 해제 대기 (${Math.floor(lockedSecondsLeft / 60)}분 ${lockedSecondsLeft % 60}초)`
                      : "관리자 인증 로그인"}
                </Button>
              </form>

              <div className="pt-2 border-t border-border text-center">
                <Link
                  to="/"
                  className="text-xs text-muted-foreground hover:text-[#0C4DA2] inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  홈페이지로 돌아가기
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ================= AUTHENTICATED DASHBOARD VIEW =================
  const filteredInquiries =
    inquiryFilter === "all"
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilter);

  const filteredApplications =
    applicationFilter === "all"
      ? applications
      : applicationFilter === "pending"
        ? applications.filter((a) => a.status === "submitted" || a.status === "under_review")
        : applications.filter((a) => a.status === applicationFilter);

  const newInquiryCount = inquiries.filter((i) => i.status === "new").length;
  const confirmedCount = inquiries.filter((i) => i.status === "confirmed").length;
  const pendingAppCount = applications.filter(
    (a) => a.status === "submitted" || a.status === "under_review",
  ).length;
  const hasActiveMatchingFilters =
    Boolean(instSearch) ||
    selectedDays.length > 0 ||
    selectedFeeTier !== "all" ||
    visibilityFilter !== "all";

  const handleKpiSelectInstructors = () => {
    setActiveTab("instructors");
    setInstSearch("");
    setSelectedDays([]);
    setSelectedFeeTier("all");
    setVisibilityFilter("all");
    setInstPage(1);
    scrollToDashboardList();
  };

  const handleKpiSelectNewInquiries = () => {
    setActiveTab("inquiries");
    setInquiryFilter("new");
    scrollToDashboardList();
  };

  const handleKpiSelectConfirmedInquiries = () => {
    setActiveTab("inquiries");
    setInquiryFilter("confirmed");
    scrollToDashboardList();
  };

  const handleKpiSelectPendingApplications = () => {
    setActiveTab("applications");
    setApplicationFilter("pending");
    scrollToDashboardList();
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-[#0C4DA2] text-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[4rem] py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-bold text-lg tracking-tight hover:opacity-90">
              EBCedu <span className="font-normal text-white/80 text-sm">Admin</span>
            </Link>
            <Badge
              className={
                isSupabaseMode
                  ? "bg-emerald-500/20 text-emerald-100 border-emerald-300/30 text-xs"
                  : "bg-amber-400/20 text-amber-100 border-amber-300/30 text-xs"
              }
            >
              <Database className="w-3 h-3 mr-1" />
              {adminRoleLabel || (isSupabaseMode ? "Supabase 실연동" : "보안 인증 모드")}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-white/80 hidden md:inline">{adminEmail}</span>
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/15"
              onClick={loadDashboardData}
              disabled={loadingData}
              aria-label="새로고침"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`} />
            </Button>
            <Button size="sm" variant="ghost" className="text-white hover:bg-white/15" asChild>
              <Link to="/instructors">강사목록(관리자뷰)</Link>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/15 hover:bg-white/25 text-white border-0"
              onClick={() => void signOut()}
            >
              <LogOut className="w-4 h-4 mr-1" />
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Device Biometric / Pattern Passkey & Session Security Strip */}
        <div
          data-testid="admin-device-security-strip"
          className="rounded-xl border border-[#0C4DA2]/20 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#0C4DA2]/10 text-[#0C4DA2] inline-flex items-center justify-center flex-shrink-0">
              <Fingerprint className="w-5 h-5" />
            </span>
            <div className="min-w-0 text-xs sm:text-sm">
              <div className="font-bold text-foreground flex flex-wrap items-center gap-2">
                <span>
                  {adminRoleLabel} ({adminEmail})
                </span>
                <Badge variant="outline" className="text-[11px] border-emerald-300 bg-emerald-50 text-emerald-800">
                  2시간 미활동 시 자동 로그아웃
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 break-keep">
                {registeredPasskey && registeredPasskey.email === adminEmail
                  ? `이 기기(${registeredPasskey.deviceLabel})에 지문·얼굴·패턴 간편 로그인이 등록되어 있습니다.`
                  : passkeySupported
                    ? "최초 1회 등록해 두면 다음부터 지문·얼굴인식 또는 스마트폰 잠금 패턴/PIN으로 1초 만에 로그인할 수 있습니다."
                    : "현재 브라우저에서는 생체·패턴 인증을 지원하지 않습니다. 스마트폰 크롬·사파리(HTTPS)에서 등록할 수 있습니다."}
              </p>
            </div>
          </div>

          {passkeySupported && (
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              {registeredPasskey && registeredPasskey.email === adminEmail ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    removePasskeyOnThisDevice();
                    toast({
                      title: "기기 간편 로그인이 해제되었습니다",
                      description: "다음 로그인부터 이메일·비밀번호로 인증합니다.",
                    });
                  }}
                  data-testid="admin-passkey-remove"
                  className="min-h-[48px] border-red-200 text-red-700 hover:bg-red-50"
                >
                  <KeyRound className="w-4 h-4 mr-1.5" />
                  등록된 기기 인증 해제
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  disabled={passkeyBusy}
                  onClick={handleRegisterPasskey}
                  data-testid="admin-passkey-register"
                  className="min-h-[48px] bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                >
                  <Fingerprint className="w-4 h-4 mr-1.5" />
                  {passkeyBusy ? "기기 인증 등록 중..." : "📱 이 기기에 지문·패턴 로그인 등록"}
                </Button>
              )}
            </div>
          )}
        </div>
        {/* KPI Summary Cards (Full-Card Interactive Hit Area) */}
        <div className="grid grid-cols-2 adaptive-grid-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleKpiSelectInstructors}
            data-testid="kpi-card-instructors"
            aria-label={`전체 등록 강사 ${totalInstructors.toLocaleString()}명 목록 보기`}
            className={`w-full h-full min-h-[104px] text-left rounded-xl border bg-card text-card-foreground shadow-sm p-5 flex items-center justify-between gap-3 cursor-pointer touch-manipulation transition-all hover:shadow-md hover:border-[#0C4DA2]/40 active:scale-[0.99] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C4DA2] ${
              activeTab === "instructors" && !hasActiveMatchingFilters
                ? "border-[#0C4DA2] ring-2 ring-[#0C4DA2]/15"
                : "border-border"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground font-medium">전체 등록 강사</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {totalInstructors.toLocaleString()}명
              </p>
              <p className="text-[11px] text-[#0C4DA2] mt-0.5 flex items-center gap-0.5">
                <span>섭외정보 등록: {registeredPrivateCount}명</span>
                <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#0C4DA2]/10 text-[#0C4DA2] flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={handleKpiSelectNewInquiries}
            data-testid="kpi-card-new-inquiries"
            aria-label={`신규 접수 문의 ${newInquiryCount}건 바로 보기`}
            className={`w-full h-full min-h-[104px] text-left rounded-xl border bg-card text-card-foreground shadow-sm p-5 flex items-center justify-between gap-3 cursor-pointer touch-manipulation transition-all hover:shadow-md hover:border-blue-400 active:scale-[0.99] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              activeTab === "inquiries" && inquiryFilter === "new"
                ? "border-blue-600 ring-2 ring-blue-500/15"
                : "border-border"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground font-medium">신규 접수 문의</p>
              <p className="text-2xl font-bold text-blue-700 mt-1">{newInquiryCount}건</p>
              <p className="text-[11px] text-blue-700/80 mt-0.5 flex items-center gap-0.5">
                <span>접수 목록 보기</span>
                <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={handleKpiSelectConfirmedInquiries}
            data-testid="kpi-card-confirmed"
            aria-label={`출강 확정 건수 ${confirmedCount}건 바로 보기`}
            className={`w-full h-full min-h-[104px] text-left rounded-xl border bg-card text-card-foreground shadow-sm p-5 flex items-center justify-between gap-3 cursor-pointer touch-manipulation transition-all hover:shadow-md hover:border-emerald-400 active:scale-[0.99] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              activeTab === "inquiries" && inquiryFilter === "confirmed"
                ? "border-emerald-600 ring-2 ring-emerald-500/15"
                : "border-border"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground font-medium">출강 확정 건수</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{confirmedCount}건</p>
              <p className="text-[11px] text-emerald-700/80 mt-0.5 flex items-center gap-0.5">
                <span>확정 필터 보기</span>
                <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={handleKpiSelectPendingApplications}
            data-testid="kpi-card-pending-apps"
            aria-label={`강사 승인 대기 ${pendingAppCount}건 바로 보기`}
            className={`w-full h-full min-h-[104px] text-left rounded-xl border bg-card text-card-foreground shadow-sm p-5 flex items-center justify-between gap-3 cursor-pointer touch-manipulation transition-all hover:shadow-md hover:border-amber-400 active:scale-[0.99] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              activeTab === "applications" && applicationFilter === "pending"
                ? "border-amber-600 ring-2 ring-amber-500/15"
                : "border-border"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground font-medium">강사 승인 대기</p>
              <p className="text-2xl font-bold text-amber-700 mt-1">{pendingAppCount}건</p>
              <p className="text-[11px] text-amber-700/85 mt-0.5 flex items-center gap-0.5">
                <span>승인 대기 보기</span>
                <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
          </button>
        </div>

        {/* Main Management Tabs */}
        <div ref={dashboardListRef} className="scroll-mt-24">
        <Tabs
          value={activeTab}
          onValueChange={(val) =>
            setActiveTab(val as "instructors" | "inquiries" | "applications" | "admins")
          }
          className="space-y-4"
        >
          <TabsList className="bg-white border border-border p-1.5 h-auto flex-wrap justify-start gap-2 w-full sm:w-auto">
            <TabsTrigger
              value="instructors"
              className="min-h-[48px] flex-1 sm:flex-initial touch-manipulation data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white"
            >
              강사 마스터 · 빠른 매칭 ({totalInstructors.toLocaleString()})
            </TabsTrigger>
            <TabsTrigger
              value="inquiries"
              className="min-h-[48px] flex-1 sm:flex-initial touch-manipulation data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white"
            >
              강의 섭외 문의 ({inquiries.length})
            </TabsTrigger>
            <TabsTrigger
              value="applications"
              className="min-h-[48px] flex-1 sm:flex-initial touch-manipulation data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white"
            >
              신규 강사 등록 신청 ({applications.length})
            </TabsTrigger>
            {canManageAdmins && (
              <TabsTrigger
                value="admins"
                data-testid="tab-super-admin-accounts"
                className="min-h-[48px] flex-1 sm:flex-initial touch-manipulation data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white"
              >
                <Shield className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                관리자 계정 관리 (최고 총괄 전용)
              </TabsTrigger>
            )}
          </TabsList>

          {/* ================= TAB 1: INSTRUCTORS MASTER + QUICK MATCHING ================= */}
          <TabsContent value="instructors" className="space-y-4">
            {/* Quick Matching Filter Panel */}
            <Card className="bg-white border-[#0C4DA2]/20" data-testid="admin-quick-match-panel">
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                      value={instSearch}
                      onChange={(e) => {
                        setInstSearch(e.target.value);
                        setInstPage(1);
                      }}
                      placeholder="강사명, 소속, 지역, 연락처, 강사료 메모 검색..."
                      className="pl-10 bg-white"
                      data-testid="admin-instructor-search"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {hasActiveMatchingFilters && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setInstSearch("");
                          setSelectedDays([]);
                          setSelectedFeeTier("all");
                          setVisibilityFilter("all");
                          setInstPage(1);
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5 mr-1" />
                        필터 초기화
                      </Button>
                    )}
                    <Button
                      className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                      onClick={() => {
                        setEditState(EMPTY_EDIT_STATE);
                        setPhotoInfoNote("");
                        setEditModalOpen(true);
                      }}
                      data-testid="admin-add-instructor"
                    >
                      <Plus className="w-4 h-4 mr-1.5" />
                      신규 강사 등록
                    </Button>
                  </div>
                </div>

                {/* Quick Filter Row 1: Available Weekdays (월~일) */}
                <div className="space-y-2 pt-3 border-t border-border/60">
                  <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <CalendarCheck2 className="w-4 h-4 text-emerald-700" />
                    강의 가능 요일 빠른 매칭 (복수 선택 시 모두 가능한 강사 표시)
                  </div>
                  <div className="flex flex-wrap gap-2" data-testid="admin-filter-days">
                    {WEEKDAYS.map((day) => {
                      const active = selectedDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleFilterDay(day)}
                          data-testid={`admin-day-filter-${day}`}
                          className={`min-h-[44px] min-w-[44px] rounded-lg border text-sm font-bold transition-colors ${
                            active
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-slate-50 text-foreground border-border hover:border-emerald-500"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Filter Row 2: Fee Tier */}
                <div className="space-y-2 pt-3 border-t border-border/60">
                  <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-[#0C4DA2]" />
                    강사료 구간 빠른 필터
                  </div>
                  <div className="flex flex-wrap gap-2" data-testid="admin-filter-fee">
                    <Button
                      type="button"
                      size="sm"
                      variant={selectedFeeTier === "all" ? "default" : "outline"}
                      onClick={() => {
                        setSelectedFeeTier("all");
                        setInstPage(1);
                      }}
                      className={
                        selectedFeeTier === "all"
                          ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                          : "bg-white"
                      }
                    >
                      전체 ({totalInstructors.toLocaleString()})
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={selectedFeeTier === "registered" ? "default" : "outline"}
                      onClick={() => {
                        setSelectedFeeTier("registered");
                        setInstPage(1);
                      }}
                      className={
                        selectedFeeTier === "registered"
                          ? "bg-amber-600 hover:bg-amber-700 text-white"
                          : "bg-amber-50/70 border-amber-300 text-amber-950"
                      }
                    >
                      섭외정보 등록됨 ({registeredPrivateCount})
                    </Button>
                    {FEE_TIER_OPTIONS.map((opt) => (
                      <Button
                        key={opt.value}
                        type="button"
                        size="sm"
                        variant={selectedFeeTier === opt.value ? "default" : "outline"}
                        onClick={() => {
                          setSelectedFeeTier(opt.value);
                          setInstPage(1);
                        }}
                        data-testid={`admin-fee-filter-${opt.value}`}
                        className={
                          selectedFeeTier === opt.value
                            ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                            : "bg-white"
                        }
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Quick Filter Row 3: Visibility (전체 / 노출 중 / 숨김) */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/60">
                  <span className="text-xs font-bold text-foreground mr-1">노출 상태:</span>
                  {(
                    [
                      { value: "all", label: `전체 (${totalInstructors.toLocaleString()})` },
                      {
                        value: "visible",
                        label: `노출 중 (${(totalInstructors - hiddenInstCount).toLocaleString()})`,
                      },
                      { value: "hidden", label: `숨김 (${hiddenInstCount})` },
                    ] as const
                  ).map((opt) => (
                    <Button
                      key={opt.value}
                      type="button"
                      size="sm"
                      variant={visibilityFilter === opt.value ? "default" : "outline"}
                      onClick={() => {
                        setVisibilityFilter(opt.value);
                        setInstPage(1);
                      }}
                      className={
                        visibilityFilter === opt.value
                          ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                          : "bg-white"
                      }
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Admin Instructors Table */}
            <Card className="bg-white overflow-hidden">
              <div className="px-4 py-3 bg-slate-50/80 border-b border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  매칭 결과 <strong className="text-foreground">{filteredInstCount.toLocaleString()}명</strong>
                </span>
                <span>섭외정보 등록 강사가 상단에 우선 표시됩니다</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-border text-xs text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4">강사 / 소속</th>
                      <th className="py-3 px-4">연락처 · 지역 (비공개)</th>
                      <th className="py-3 px-4">강사료 · 세무</th>
                      <th className="py-3 px-4">가능 요일</th>
                      <th className="py-3 px-4 text-right">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {instructors.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-muted-foreground">
                          선택한 요일·강사료 조건에 맞는 강사가 없습니다.
                        </td>
                      </tr>
                    ) : (
                      instructors.map((inst) => {
                        const p = inst.privateInfo;
                        const feeLabel = FEE_TIER_OPTIONS.find((f) => f.value === p?.feeTier)?.label;
                        const taxLabel = TAX_TYPE_OPTIONS.find((t) => t.value === p?.taxType)?.label;
                        return (
                          <tr
                            key={inst.id}
                            className={
                              inst.isHidden
                                ? "bg-slate-100/80 opacity-85 hover:bg-slate-100"
                                : "hover:bg-slate-50/70"
                            }
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={inst.photoUrl}
                                  alt={inst.name}
                                  onError={(e) => {
                                    e.currentTarget.src = assetUrl(
                                      "/images/instructors/placeholder.webp",
                                    );
                                  }}
                                  className="w-10 h-11 rounded object-cover object-top bg-slate-100 border border-border flex-shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono text-[11px] text-muted-foreground">
                                      #{inst.id}
                                    </span>
                                    <span className="font-bold text-foreground">{inst.name}</span>
                                    {inst.isHidden && (
                                      <Badge className="bg-slate-700 text-white text-[10px] px-1.5 py-0">
                                        숨김
                                      </Badge>
                                    )}
                                    {inst.isFeatured && (
                                      <Badge className="bg-[#0C4DA2] text-white text-[10px] px-1.5 py-0">
                                        추천
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="text-xs text-muted-foreground line-clamp-1 max-w-[220px]">
                                    {inst.affiliation || "-"}
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {inst.primaryCategories.slice(0, 2).map((slug) => (
                                      <Badge key={slug} variant="secondary" className="text-[10px] px-1.5 py-0">
                                        {getPrimaryCategory(slug)?.shortName || slug}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-xs">
                              {p?.phone ? (
                                <a
                                  href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
                                  className="inline-flex items-center gap-1.5 font-bold text-[#0C4DA2] hover:underline py-1"
                                >
                                  <PhoneCall className="w-3.5 h-3.5" />
                                  {p.phone}
                                </a>
                              ) : (
                                <span className="text-muted-foreground">연락처 미등록</span>
                              )}
                              {p?.region && (
                                <div className="text-muted-foreground flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 flex-shrink-0" />
                                  <span>{p.region}</span>
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-4 text-xs">
                              {feeLabel || p?.feeStandard ? (
                                <div className="space-y-0.5">
                                  {feeLabel && (
                                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[11px]">
                                      {feeLabel}
                                    </Badge>
                                  )}
                                  {p?.feeStandard && (
                                    <div className="text-foreground/90 max-w-[200px] line-clamp-1">
                                      {p.feeStandard}
                                    </div>
                                  )}
                                  {taxLabel && (
                                    <div className="text-[11px] text-muted-foreground">
                                      {taxLabel}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">미등록</span>
                              )}
                            </td>

                            <td className="py-3 px-4">
                              {p?.availableDays && p.availableDays.length > 0 ? (
                                <div className="flex flex-wrap gap-1 max-w-[140px]">
                                  {p.availableDays.map((d) => (
                                    <span
                                      key={d}
                                      className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[11px]"
                                    >
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">미지정</span>
                              )}
                            </td>

                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex flex-wrap justify-end gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleToggleVisibility(inst)}
                                  data-testid={`admin-toggle-hide-${inst.id}`}
                                  className={
                                    inst.isHidden
                                      ? "min-h-[44px] min-w-[44px] text-xs bg-slate-200/80 border-slate-400 text-slate-800 hover:bg-slate-200"
                                      : "min-h-[44px] min-w-[44px] text-xs bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                                  }
                                >
                                  {inst.isHidden ? (
                                    <>
                                      <EyeOff className="w-3.5 h-3.5 mr-1" />
                                      숨김
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3.5 h-3.5 mr-1" />
                                      노출 중
                                    </>
                                  )}
                                </Button>

                                <AdminClientShareButton
                                  instructor={inst}
                                  rawRegion={p?.region}
                                  variant="compact"
                                />

                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs"
                                  onClick={() => {
                                    setEditState(toEditState(inst));
                                    setPhotoInfoNote("");
                                    setEditModalOpen(true);
                                  }}
                                  data-testid={`admin-edit-inst-${inst.id}`}
                                >
                                  <Pencil className="w-3.5 h-3.5 mr-1" />
                                  수정
                                </Button>

                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="text-xs text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                                  onClick={() => setDeleteTarget(inst)}
                                  data-testid={`admin-delete-inst-${inst.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  삭제
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  페이지 {instPage} / {instTotalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={instPage <= 1}
                    onClick={() => setInstPage((p) => Math.max(1, p - 1))}
                  >
                    이전
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={instPage >= instTotalPages}
                    onClick={() => setInstPage((p) => Math.min(instTotalPages, p + 1))}
                  >
                    다음
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* ================= TAB 2: INQUIRIES ================= */}
          <TabsContent value="inquiries" className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(["all", "new", "in_progress", "quoted", "confirmed", "closed"] as const).map(
                (st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={inquiryFilter === st ? "default" : "outline"}
                    onClick={() => setInquiryFilter(st)}
                    className={
                      inquiryFilter === st ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white" : "bg-white"
                    }
                  >
                    {st === "all" ? "전체" : INQUIRY_STATUS_META[st].label}
                  </Button>
                ),
              )}
            </div>

            <div className="space-y-3">
              {filteredInquiries.length === 0 ? (
                <Card className="p-10 text-center text-muted-foreground">
                  해당 상태의 섭외 문의가 없습니다.
                </Card>
              ) : (
                filteredInquiries.map((inq) => (
                  <Card key={inq.id} className="bg-white">
                    <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={INQUIRY_STATUS_META[inq.status].className}>
                            {INQUIRY_STATUS_META[inq.status].label}
                          </Badge>
                          <span className="font-bold text-foreground">{inq.companyName}</span>
                          {inq.department && (
                            <span className="text-xs text-muted-foreground">({inq.department})</span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            · {inq.contactName} /{" "}
                            <a
                              href={`tel:${inq.contactPhone.replace(/[^\d+]/g, "")}`}
                              className="text-[#0C4DA2] font-semibold hover:underline"
                            >
                              {inq.contactPhone}
                            </a>
                          </span>
                        </div>

                        <div className="text-sm text-foreground/90 flex flex-wrap gap-x-3 gap-y-1">
                          {inq.topicOrCategory && (
                            <span className="font-medium text-[#0C4DA2]">[{inq.topicOrCategory}]</span>
                          )}
                          {inq.preferredInstructorIds.length > 0 && (
                            <span>희망강사 ID: #{inq.preferredInstructorIds.join(", #")}</span>
                          )}
                          {inq.unlistedInstructorName && (
                            <span>희망강사: {inq.unlistedInstructorName}</span>
                          )}
                          {inq.targetAudience && <span>대상: {inq.targetAudience}</span>}
                          {inq.expectedHeadcount && <span>인원: {inq.expectedHeadcount}명</span>}
                          {inq.preferredDate && <span>일정: {inq.preferredDate}</span>}
                          {inq.budgetRange && <span>예산: {inq.budgetRange}</span>}
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2">{inq.message}</p>
                        {inq.adminNotes && (
                          <p className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded inline-block">
                            운영 메모: {inq.adminNotes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Select
                          value={inq.status}
                          onValueChange={(val) =>
                            handleInquiryStatusChange(inq.id, val as InquiryStatus, inq.adminNotes)
                          }
                        >
                          <SelectTrigger className="w-[130px] text-xs bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">접수</SelectItem>
                            <SelectItem value="in_progress">상담중</SelectItem>
                            <SelectItem value="quoted">제안/견적</SelectItem>
                            <SelectItem value="confirmed">확정</SelectItem>
                            <SelectItem value="closed">종료</SelectItem>
                          </SelectContent>
                        </Select>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedInquiry(inq);
                            setInquiryNotesDraft(inq.adminNotes || "");
                          }}
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          상세/메모
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* ================= TAB 3: INSTRUCTOR APPLICATIONS ================= */}
          <TabsContent value="applications" className="space-y-4">
            <div className="flex flex-wrap gap-2" data-testid="admin-application-filters">
              {(
                [
                  { id: "all", label: `전체 (${applications.length})` },
                  { id: "pending", label: `승인 대기 (${pendingAppCount})` },
                  {
                    id: "approved",
                    label: `승인 완료 (${applications.filter((a) => a.status === "approved").length})`,
                  },
                  {
                    id: "rejected",
                    label: `반려 (${applications.filter((a) => a.status === "rejected").length})`,
                  },
                ] as const
              ).map((flt) => (
                <Button
                  key={flt.id}
                  type="button"
                  size="sm"
                  variant={applicationFilter === flt.id ? "default" : "outline"}
                  onClick={() => setApplicationFilter(flt.id)}
                  data-testid={`admin-app-filter-${flt.id}`}
                  className={
                    applicationFilter === flt.id
                      ? "min-h-[48px] bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                      : "min-h-[48px] bg-white"
                  }
                >
                  {flt.label}
                </Button>
              ))}
            </div>

            {filteredApplications.length === 0 ? (
              <Card className="p-10 text-center text-muted-foreground">
                해당 상태의 신규 강사 등록 신청이 없습니다.
              </Card>
            ) : (
              filteredApplications.map((app) => (
                <Card key={app.id} className="bg-white">
                  <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={APP_STATUS_META[app.status].className}>
                          {APP_STATUS_META[app.status].label}
                        </Badge>
                        <span className="font-bold text-base text-foreground">
                          {app.applicantName} 강사
                        </span>
                        {app.affiliation && (
                          <span className="text-sm text-muted-foreground">· {app.affiliation}</span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground flex flex-wrap gap-3">
                        <span>
                          연락처:{" "}
                          <a
                            href={`tel:${app.phone.replace(/[^\d+]/g, "")}`}
                            className="text-[#0C4DA2] font-semibold hover:underline"
                          >
                            {app.phone}
                          </a>
                        </span>
                        <span>이메일: {app.email}</span>
                        {app.expectedFeeNote && <span>희망 강사료: {app.expectedFeeNote}</span>}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {app.categoryIds.map((cid) => {
                          const cat = PRIMARY_CATEGORIES.find((c) => c.id === cid);
                          return cat ? (
                            <Badge key={cid} variant="secondary" className="text-xs">
                              {cat.name}
                            </Badge>
                          ) : null;
                        })}
                        {app.lectureTopics.slice(0, 3).map((t, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                      <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                        지원서 보기
                      </Button>
                      {app.status !== "approved" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApplicationAction(app, "under_review")}
                          >
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            검토중
                          </Button>
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            onClick={() => handleApplicationAction(app, "approved")}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            승인 · DB등록
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleApplicationAction(app, "rejected")}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            반려
                          </Button>
                        </>
                      )}
                      {app.approvedInstructorId && (
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/instructor/${app.approvedInstructorId}`}>
                            등록 프로필 보기 (#{app.approvedInstructorId})
                          </Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* ================= TAB 4: SUPER ADMIN ACCOUNT GOVERNANCE (super_admin ONLY) ================= */}
          {canManageAdmins && (
            <TabsContent value="admins" className="space-y-4" data-testid="super-admin-accounts-panel">
              <Card className="bg-white border-[#0C4DA2]/25">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[#0C4DA2]" />
                    2인 한정 관리자 화이트리스트 및 권한 등급 (최고 총괄 관리자 전용)
                  </CardTitle>
                  <CardDescription>
                    이비씨에듀 운영 보안 정책에 따라 신규 회원가입은 차단되며, 최대 2인(최고 총괄 관리자 · 프로그램·기술 운영 관리자)만 접근할 수 있습니다.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 adaptive-grid-2 gap-3">
                    {allowedRoster.map((entry) => (
                      <div
                        key={entry.email}
                        className="rounded-xl border border-border bg-slate-50/80 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge
                            className={
                              entry.role === "super_admin"
                                ? "bg-[#0C4DA2] text-white"
                                : "bg-emerald-100 text-emerald-800 border-emerald-200"
                            }
                          >
                            {entry.role === "super_admin"
                              ? "super_admin · 최고 총괄 관리자"
                              : "admin · 프로그램·기술 운영 관리자"}
                          </Badge>
                          {entry.email === adminEmail && (
                            <Badge variant="outline" className="text-[11px] bg-white">
                              현재 접속 계정
                            </Badge>
                          )}
                        </div>
                        <div className="font-bold text-sm text-foreground break-all">
                          {entry.email}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {entry.role === "super_admin"
                            ? "권한: 관리자 계정(2인) 관리 · 강사 프로필·민감정보 전체 관리 · SNS 공유 · 문의/승인 총괄"
                            : "권한: 강사 프로필·민감정보 관리 · 고객사 SNS 공유 · K-GAB 등 특화 과정 운영 (관리자 계정 변경 불가)"}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg bg-amber-50/80 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1.5 leading-relaxed">
                    <div className="font-bold">DB · 환경변수 연동 보안 기준</div>
                    <p>
                      • 계정 이메일 및 마스터 해시는 소스 코드에 저장되지 않고 배포 환경변수(
                      <code>VITE_ADMIN_EMAILS</code>, <code>VITE_SUPER_ADMIN_EMAIL</code>,{" "}
                      <code>VITE_ADMIN_MASTER_HASH</code>)와 Supabase <code>public.admin_users</code>{" "}
                      테이블(최대 2인 제약 트리거 + RLS)로 이중 통제됩니다.
                    </p>
                    <p>
                      • 5회 연속 비밀번호 오류 시 5분간 로그인 잠금, 2시간 미활동 시 자동 로그아웃이
                      전역으로 적용됩니다.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
        </div>
      </main>

      {/* Inquiry Detail & Admin Note Modal */}
      <Dialog
        open={Boolean(selectedInquiry)}
        onOpenChange={(open) => {
          if (!open) setSelectedInquiry(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {selectedInquiry && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedInquiry.companyName} 섭외 문의 상세</DialogTitle>
                <DialogDescription>
                  담당자: {selectedInquiry.contactName} ({selectedInquiry.contactPhone} ·{" "}
                  {selectedInquiry.contactEmail})
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="rounded-lg bg-slate-50 border border-border p-3.5 space-y-1 text-xs">
                  <div>희망 분야: {selectedInquiry.topicOrCategory || "-"}</div>
                  <div>
                    교육 대상 / 인원: {selectedInquiry.targetAudience} /{" "}
                    {selectedInquiry.expectedHeadcount
                      ? `${selectedInquiry.expectedHeadcount}명`
                      : "미입력"}
                  </div>
                  <div>
                    희망 일정 / 방식: {selectedInquiry.preferredDate || "미정"} /{" "}
                    {selectedInquiry.locationOrFormat || "-"}
                  </div>
                  <div>예상 예산: {selectedInquiry.budgetRange || "-"}</div>
                </div>
                <div>
                  <div className="font-semibold mb-1 text-xs text-muted-foreground">상세 문의 내용</div>
                  <p className="whitespace-pre-line bg-white border border-border rounded-lg p-3 text-sm leading-relaxed">
                    {selectedInquiry.message}
                  </p>
                </div>
                <div>
                  <label className="font-semibold mb-1 text-xs text-muted-foreground block">
                    운영진 내부 메모
                  </label>
                  <Textarea
                    value={inquiryNotesDraft}
                    onChange={(e) => setInquiryNotesDraft(e.target.value)}
                    placeholder="강사 섭외 진행 현황, 견적 금액, 회신 일자 등을 기록하세요."
                    className="min-h-[80px]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setSelectedInquiry(null)}>
                    닫기
                  </Button>
                  <Button
                    className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                    onClick={async () => {
                      await handleInquiryStatusChange(
                        selectedInquiry.id,
                        selectedInquiry.status,
                        inquiryNotesDraft,
                      );
                      setSelectedInquiry(null);
                    }}
                  >
                    메모 저장
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Application Detail Modal */}
      <Dialog
        open={Boolean(selectedApp)}
        onOpenChange={(open) => {
          if (!open) setSelectedApp(null);
        }}
      >
        <DialogContent className="max-w-xl max-h-[85dvh] overflow-y-auto">
          {selectedApp && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedApp.applicantName} 강사 등록 지원서</DialogTitle>
                <DialogDescription>
                  {selectedApp.affiliation || "소속 미입력"} · {selectedApp.phone} ·{" "}
                  {selectedApp.email}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div>
                  <div className="text-xs font-semibold text-muted-foreground mb-1">
                    대표 강의 주제
                  </div>
                  <ul className="list-disc pl-5 space-y-1">
                    {selectedApp.lectureTopics.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground mb-1">주요 경력</div>
                  <p className="whitespace-pre-line bg-slate-50 p-3 rounded-lg border text-xs leading-relaxed">
                    {selectedApp.career}
                  </p>
                </div>
                {selectedApp.education && (
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground mb-1">학력</div>
                    <p className="whitespace-pre-line text-xs">{selectedApp.education}</p>
                  </div>
                )}
                {selectedApp.externalActivities && (
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground mb-1">
                      출강/대외활동
                    </div>
                    <p className="whitespace-pre-line text-xs">{selectedApp.externalActivities}</p>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-3 border-t">
                  <Button variant="outline" onClick={() => setSelectedApp(null)}>
                    닫기
                  </Button>
                  {selectedApp.status !== "approved" && (
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => handleApplicationAction(selectedApp, "approved")}
                    >
                      승인 및 강사 DB 즉시 등록
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Instructor Add / Edit Modal (Public Profile + Admin-Only Private Info) */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editState.id ? `강사 정보 수정 (#${editState.id})` : "신규 강사 등록"}
            </DialogTitle>
            <DialogDescription>
              공개 프로필 정보와 관리자 전용 섭외 연락처·강사료·강의 가능 요일을 함께 관리합니다.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveInstructor} className="space-y-5 text-sm">
            {/* Section A: Admin-Only Private Booking Info */}
            <div className="rounded-xl border-2 border-amber-300 bg-amber-50/70 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-950">
                <Lock className="w-4 h-4 text-amber-700" />
                관리자 전용 비공개 섭외 정보 (일반 방문자 미노출)
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">휴대전화</label>
                  <Input
                    value={editState.phone}
                    onChange={(e) =>
                      setEditState({ ...editState, phone: formatPhoneInput(e.target.value) })
                    }
                    placeholder="010-1234-5678"
                    className="bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">이메일</label>
                  <Input
                    type="email"
                    value={editState.email}
                    onChange={(e) => setEditState({ ...editState, email: e.target.value })}
                    placeholder="instructor@domain.com"
                    className="bg-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">거주 / 활동 지역</label>
                  <Input
                    value={editState.region}
                    onChange={(e) => setEditState({ ...editState, region: e.target.value })}
                    placeholder="서울·수도권 / 전국"
                    className="bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">강사료 구간</label>
                  <Select
                    value={editState.feeTier || "none"}
                    onValueChange={(v) =>
                      setEditState({
                        ...editState,
                        feeTier: v === "none" ? "" : (v as FeeTier),
                      })
                    }
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="구간 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">미지정</SelectItem>
                      {FEE_TIER_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">세무 / 정산 구분</label>
                  <Select
                    value={editState.taxType || "none"}
                    onValueChange={(v) =>
                      setEditState({
                        ...editState,
                        taxType: v === "none" ? "" : (v as TaxType),
                      })
                    }
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="구분 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">미지정</SelectItem>
                      {TAX_TYPE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">강사료 상세 기준</label>
                <Input
                  value={editState.feeStandard}
                  onChange={(e) => setEditState({ ...editState, feeStandard: e.target.value })}
                  placeholder="예: 시간당 40만 원 / 2시간 70만 원 (지방 교통비 별도)"
                  className="bg-white"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-emerald-800 block mb-1.5">
                    강의 가능 요일
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => {
                      const active = editState.availableDays.includes(day);
                      return (
                        <button
                          key={`ed-av-${day}`}
                          type="button"
                          onClick={() => toggleEditDay(day, "available")}
                          className={`min-h-[44px] min-w-[44px] rounded-lg border text-xs font-bold ${
                            active
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-white text-foreground border-border"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-red-700 block mb-1.5">
                    강의 불가 요일
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => {
                      const active = editState.unavailableDays.includes(day);
                      return (
                        <button
                          key={`ed-un-${day}`}
                          type="button"
                          onClick={() => toggleEditDay(day, "unavailable")}
                          className={`min-h-[44px] min-w-[44px] rounded-lg border text-xs font-bold ${
                            active
                              ? "bg-red-600 text-white border-red-600"
                              : "bg-white text-foreground border-border"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-xs font-semibold block">
                  섭외 히스토리 메모 · 음성 받아쓰기 · 카톡 자동 정리
                </label>
                <AdminMemoAssistant
                  currentNotes={editState.adminNotes}
                  onApplyPatch={handleApplyEditMemoPatch}
                />
                <Textarea
                  value={editState.adminNotes}
                  onChange={(e) => setEditState({ ...editState, adminNotes: e.target.value })}
                  placeholder="과거 출강 만족도, 선호 일정, 유의사항 등을 기록하세요."
                  className="bg-white min-h-[100px]"
                />
              </div>
            </div>

            {/* Section B: Public Profile Info */}
            <div className="space-y-4">
              <div className="text-xs font-bold text-[#0C4DA2] pb-1 border-b border-border/60">
                공개 프로필 정보 (사진 교체 · 오탈자 수정 · 분야 이동)
              </div>

              {/* Profile Photo Upload + Auto Resize (max 400px) + Reset */}
              <div className="rounded-xl border border-border bg-slate-50/70 p-4 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-24 h-28 rounded-xl overflow-hidden bg-white border border-border flex-shrink-0 shadow-xs">
                  <img
                    src={assetUrl(editState.photoUrl || "/images/instructors/placeholder.webp")}
                    alt="프로필 사진 미리보기"
                    onError={(e) => {
                      e.currentTarget.src = assetUrl("/images/instructors/placeholder.webp");
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <div className="text-xs font-semibold text-foreground">
                    프로필 사진 교체 (JPG / PNG / WebP · 최대 400px 자동 최적화)
                  </div>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <label className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#0C4DA2] hover:bg-[#093B7E] text-white text-xs font-semibold cursor-pointer transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>{photoUploading ? "최적화 중..." : "새 사진 업로드"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={photoUploading}
                        onChange={(e) => {
                          handlePhotoUpload(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                        data-testid="admin-photo-upload-input"
                      />
                    </label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleResetPhoto}
                      className="text-xs bg-white"
                      data-testid="admin-photo-reset-btn"
                    >
                      <ImageOff className="w-4 h-4 mr-1.5" />
                      기본 아바타로 초기화
                    </Button>
                  </div>
                  {photoInfoNote && (
                    <p className="text-[11px] text-emerald-700 font-medium">{photoInfoNote}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">강사명 *</label>
                  <Input
                    required
                    value={editState.name}
                    onChange={(e) => setEditState({ ...editState, name: e.target.value })}
                    placeholder="홍길동"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">현직 / 소속</label>
                  <Input
                    value={editState.affiliation}
                    onChange={(e) => setEditState({ ...editState, affiliation: e.target.value })}
                    placeholder="○○연구소 대표 / ○○대 교수"
                  />
                </div>
              </div>

              {/* 8대 대분류 이동 변경 */}
              <div>
                <label className="text-xs font-semibold block mb-1.5">
                  8대 대분류 이동 / 변경 (복수 선택 가능)
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRIMARY_CATEGORIES.map((cat) => {
                    const selected = editState.primaryCategories.includes(cat.slug);
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => toggleEditPrimaryCategory(cat.slug)}
                        className={`min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full text-xs border font-medium ${
                          selected
                            ? "bg-[#0C4DA2] text-white border-[#0C4DA2]"
                            : "bg-white text-foreground border-border hover:border-[#0C4DA2]/50"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 28개 중분류 이동 변경 (선택된 대분류 기준 그룹 표시) */}
              <div className="rounded-lg border border-border/80 bg-slate-50/50 p-3 space-y-2.5">
                <label className="text-xs font-semibold text-foreground block">
                  28개 세부 중분류 선택 (선택된 대분류 하위 · 복수 선택)
                </label>
                <div className="space-y-2.5">
                  {PRIMARY_CATEGORIES.filter((cat) =>
                    editState.primaryCategories.includes(cat.slug),
                  ).map((cat) => {
                    const subs = SUB_CATEGORIES.filter((s) => s.primarySlug === cat.slug);
                    return (
                      <div key={cat.slug} className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[#0C4DA2]">{cat.name}</div>
                        <div className="flex flex-wrap gap-2">
                          {subs.map((sub) => {
                            const active = editState.subCategories.includes(sub.slug);
                            return (
                              <button
                                key={sub.slug}
                                type="button"
                                onClick={() => toggleEditSubCategory(sub.slug, cat.slug)}
                                className={`min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                                  active
                                    ? "bg-[#0C4DA2]/15 text-[#0C4DA2] border-[#0C4DA2] font-semibold"
                                    : "bg-white text-muted-foreground border-border hover:border-[#0C4DA2]/40"
                                }`}
                              >
                                {sub.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">대표 강의 주제 (줄바꿈 구분)</label>
                <Textarea
                  value={editState.lectureTopicsText}
                  onChange={(e) =>
                    setEditState({ ...editState, lectureTopicsText: e.target.value })
                  }
                  className="min-h-[70px]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">주요 경력 (줄바꿈 구분)</label>
                <Textarea
                  value={editState.careerText}
                  onChange={(e) => setEditState({ ...editState, careerText: e.target.value })}
                  className="min-h-[84px]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">학력 (줄바꿈 구분)</label>
                  <Textarea
                    value={editState.educationText}
                    onChange={(e) =>
                      setEditState({ ...editState, educationText: e.target.value })
                    }
                    className="min-h-[70px]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">대외활동 / 출강처</label>
                  <Textarea
                    value={editState.externalActivitiesText}
                    onChange={(e) =>
                      setEditState({ ...editState, externalActivitiesText: e.target.value })
                    }
                    className="min-h-[70px]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">주요 저서 (줄바꿈 구분)</label>
                  <Textarea
                    value={editState.publicationsText}
                    onChange={(e) =>
                      setEditState({ ...editState, publicationsText: e.target.value })
                    }
                    className="min-h-[70px]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">소개글 / 기타 참고사항</label>
                  <Textarea
                    value={editState.etc}
                    onChange={(e) => setEditState({ ...editState, etc: e.target.value })}
                    placeholder="강사 소개 문구 또는 추가 참고사항"
                    className="min-h-[70px]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 border-t border-border">
                <label className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium cursor-pointer">
                  <Switch
                    checked={editState.isFeatured}
                    onCheckedChange={(v) => setEditState({ ...editState, isFeatured: v })}
                  />
                  이달의 추천강사
                </label>
                <label className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium cursor-pointer">
                  <Switch
                    checked={editState.isNew}
                    onCheckedChange={(v) => setEditState({ ...editState, isNew: v })}
                  />
                  신규강사 뱃지
                </label>
                <label className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium cursor-pointer">
                  <Switch
                    checked={!editState.isHidden}
                    onCheckedChange={(visible) =>
                      setEditState({
                        ...editState,
                        isHidden: !visible,
                        isPublished: visible,
                      })
                    }
                  />
                  {editState.isHidden ? "숨김 상태 (방문자 미노출)" : "홈페이지 노출 중"}
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>
                취소
              </Button>
              <Button
                type="submit"
                disabled={savingInstructor || photoUploading}
                className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
              >
                {savingInstructor ? "저장 중..." : "저장하기"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>강사 프로필을 정말 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>
                {deleteTarget?.name} 강사 (#{deleteTarget?.id})
              </strong>
              의 공개 프로필 및 연결된 관리자 섭외 정보가 목록에서 제거됩니다. 일시적으로 숨기려면
              삭제 대신 <strong>[숨김]</strong> 토글을 권장합니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={deletingInstructor}>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deletingInstructor}
              className="bg-red-600 hover:bg-red-700 text-white"
              data-testid="admin-confirm-delete-btn"
            >
              {deletingInstructor ? "삭제 중..." : "영구 삭제"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
