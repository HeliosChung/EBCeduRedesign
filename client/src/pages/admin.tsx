import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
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
  Clock,
  XCircle,
  Eye,
} from "lucide-react";
import { useDocumentHead } from "@/hooks/use-document-head";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { company } from "@/data";
import {
  PRIMARY_CATEGORIES,
  getPrimaryCategory,
  type PrimaryCategorySlug,
} from "@/data/taxonomy";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  fetchAdminInquiries,
  updateInquiryStatus,
  fetchAdminApplications,
  updateApplicationStatus,
  queryCleanedInstructors,
  upsertAdminInstructor,
  type AdminInquiryRecord,
  type AdminApplicationRecord,
  type CleanedInstructor,
  type InquiryStatus,
  type ApplicationStatus,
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

interface InstructorEditState {
  id?: number;
  name: string;
  affiliation: string;
  photoUrl: string;
  primaryCategories: PrimaryCategorySlug[];
  lectureTopicsText: string;
  educationText: string;
  careerText: string;
  externalActivitiesText: string;
  publicationsText: string;
  etc: string;
  isFeatured: boolean;
  isNew: boolean;
  isPublished: boolean;
}

const EMPTY_EDIT_STATE: InstructorEditState = {
  name: "",
  affiliation: "",
  photoUrl: "/images/instructors/placeholder.webp",
  primaryCategories: ["leadership-comm"],
  lectureTopicsText: "",
  educationText: "",
  careerText: "",
  externalActivitiesText: "",
  publicationsText: "",
  etc: "",
  isFeatured: false,
  isNew: true,
  isPublished: true,
};

function toEditState(inst: CleanedInstructor): InstructorEditState {
  return {
    id: inst.id,
    name: inst.name,
    affiliation: inst.affiliation || "",
    photoUrl: inst.photoUrl || "/images/instructors/placeholder.webp",
    primaryCategories:
      inst.primaryCategories.length > 0 ? inst.primaryCategories : ["leadership-comm"],
    lectureTopicsText: inst.lectureTopics.join("\n"),
    educationText: inst.education.join("\n"),
    careerText: inst.career.join("\n"),
    externalActivitiesText: inst.externalActivities.join("\n"),
    publicationsText: inst.publications.join("\n"),
    etc: inst.etc || "",
    isFeatured: inst.isFeatured,
    isNew: inst.isNew,
    isPublished: inst.isPublished !== false,
  };
}

export default function Admin() {
  useDocumentHead({
    title: `운영진 관리자 콘솔 | ${company.brandName}`,
    description: `${company.brandName} 강사·섭외문의·강사등록 신청 통합 관리 백오피스`,
    noIndex: true,
  });

  const { toast } = useToast();

  // Auth State
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard Data State
  const [loadingData, setLoadingData] = useState(false);
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [applications, setApplications] = useState<AdminApplicationRecord[]>([]);
  const [instructors, setInstructors] = useState<CleanedInstructor[]>([]);
  const [totalInstructors, setTotalInstructors] = useState(0);

  // Filters & Modals
  const [inquiryFilter, setInquiryFilter] = useState<string>("all");
  const [selectedInquiry, setSelectedInquiry] = useState<AdminInquiryRecord | null>(null);
  const [inquiryNotesDraft, setInquiryNotesDraft] = useState("");
  const [selectedApp, setSelectedApp] = useState<AdminApplicationRecord | null>(null);
  const [instSearch, setInstSearch] = useState("");
  const [instPage, setInstPage] = useState(1);
  const [instTotalPages, setInstTotalPages] = useState(1);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editState, setEditState] = useState<InstructorEditState>(EMPTY_EDIT_STATE);
  const [savingInstructor, setSavingInstructor] = useState(false);

  // Check existing Supabase Auth session
  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setIsAuthenticated(true);
        setAdminEmail(data.session.user.email || "");
      }
      setAuthChecked(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session?.user));
      setAdminEmail(session?.user?.email || "");
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [inqList, appList, instRes] = await Promise.all([
        fetchAdminInquiries(),
        fetchAdminApplications(),
        queryCleanedInstructors({ search: instSearch, page: instPage, pageSize: 15 }),
      ]);
      setInquiries(inqList);
      setApplications(appList);
      setInstructors(instRes.items);
      setTotalInstructors(instRes.categoryCounts.all ?? instRes.total);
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
  }, [instSearch, instPage, toast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated, loadDashboardData]);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
      toast({ title: "관리자 로그인 성공", description: `${loginEmail} 계정으로 접속했습니다.` });
    } catch (err: any) {
      toast({
        title: "로그인 실패",
        description: err?.message || "이메일 또는 비밀번호를 확인해 주세요.",
        variant: "destructive",
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setAdminEmail("");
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
      await loadDashboardData();
      setSelectedApp(null);
      toast({
        title:
          nextStatus === "approved"
            ? "강사 승인 및 DB 등록 완료"
            : `신청 상태 변경 (${APP_STATUS_META[nextStatus].label})`,
        description: res.approvedInstructorId
          ? `${app.applicantName} 강사가 강사 목록(ID #${res.approvedInstructorId})에 즉시 등록되었습니다.`
          : undefined,
      });
    } catch (err: any) {
      toast({ title: "처리 실패", description: err?.message, variant: "destructive" });
    }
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
        primaryCategories:
          editState.primaryCategories.length > 0
            ? editState.primaryCategories
            : ["leadership-comm"],
        lectureTopics: splitLines(editState.lectureTopicsText),
        education: splitLines(editState.educationText),
        career: splitLines(editState.careerText),
        externalActivities: splitLines(editState.externalActivitiesText),
        publications: splitLines(editState.publicationsText),
        etc: editState.etc.trim() || null,
        isFeatured: editState.isFeatured,
        isNew: editState.isNew,
        isPublished: editState.isPublished,
      });

      toast({
        title: editState.id ? "강사 정보 수정 완료" : "신규 강사 등록 완료",
        description: `${saved.name} 강사 (ID #${saved.id})가 저장되었습니다.`,
      });
      setEditModalOpen(false);
      await loadDashboardData();
    } catch (err: any) {
      toast({ title: "저장 실패", description: err?.message, variant: "destructive" });
    } finally {
      setSavingInstructor(false);
    }
  };

  // ================= AUTH LOGIN VIEW =================
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-sm text-muted-foreground">인증 상태 확인 중...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="text-center">
            <div className="w-12 h-12 rounded-xl bg-[#0C4DA2] text-white flex items-center justify-center font-bold text-xl mx-auto mb-3 shadow-md">
              EBC
            </div>
            <h1 className="text-2xl font-bold text-foreground">운영진 관리자 콘솔</h1>
            <p className="text-sm text-muted-foreground mt-1">
              강사 관리 · 섭외 문의 · 강사 등록 승인 백오피스
            </p>
          </div>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#0C4DA2]" />
                {isSupabaseConfigured ? "Supabase 관리자 로그인" : "로컬 테스트 미리보기 모드"}
              </CardTitle>
              <CardDescription>
                {isSupabaseConfigured
                  ? "Supabase Auth에 등록된 운영진 계정으로 로그인하세요."
                  : "현재 Supabase 환경변수가 미설정 상태입니다. 로컬 테스트 모드로 모든 어드민 기능을 체험할 수 있습니다."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isSupabaseConfigured ? (
                <form onSubmit={handleSupabaseLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">관리자 이메일</label>
                    <Input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@ebcedu.co.kr"
                      data-testid="admin-login-email"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">비밀번호</label>
                    <Input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      data-testid="admin-login-password"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                    data-testid="admin-login-submit"
                  >
                    {loginLoading ? "로그인 중..." : "로그인"}
                  </Button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 leading-relaxed">
                    <strong>실서버 연동 안내:</strong> `.env.local` 또는 Vercel 환경변수에{" "}
                    <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>를 설정하면
                    자동으로 Supabase Auth 로그인 및 실 DB 모드로 전환됩니다.
                  </div>
                  <Button
                    type="button"
                    onClick={() => {
                      setIsAuthenticated(true);
                      setAdminEmail("local-preview@ebcedu.local");
                    }}
                    className="w-full bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                    data-testid="admin-local-enter"
                  >
                    로컬 테스트 모드로 입장하기
                  </Button>
                </div>
              )}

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

  const newInquiryCount = inquiries.filter((i) => i.status === "new").length;
  const confirmedCount = inquiries.filter((i) => i.status === "confirmed").length;
  const pendingAppCount = applications.filter(
    (a) => a.status === "submitted" || a.status === "under_review",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-[#0C4DA2] text-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-bold text-lg tracking-tight hover:opacity-90">
              EBCedu <span className="font-normal text-white/80 text-sm">Admin</span>
            </Link>
            <Badge
              className={
                isSupabaseConfigured
                  ? "bg-emerald-500/20 text-emerald-100 border-emerald-300/30 text-[11px]"
                  : "bg-amber-400/20 text-amber-100 border-amber-300/30 text-[11px]"
              }
            >
              <Database className="w-3 h-3 mr-1" />
              {isSupabaseConfigured ? "Supabase 실연동" : "로컬 테스트 모드"}
            </Badge>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs text-white/80 hidden md:inline">{adminEmail}</span>
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/15"
              onClick={loadDashboardData}
              disabled={loadingData}
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/15"
              asChild
            >
              <Link to="/">사이트 보기</Link>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/15 hover:bg-white/25 text-white border-0"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-1" />
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">전체 등록 강사</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {totalInstructors.toLocaleString()}명
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#0C4DA2]/10 text-[#0C4DA2] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">신규 접수 문의</p>
                <p className="text-2xl font-bold text-blue-700 mt-1">{newInquiryCount}건</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Inbox className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">출강 확정 건수</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{confirmedCount}건</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">강사 승인 대기</p>
                <p className="text-2xl font-bold text-amber-700 mt-1">{pendingAppCount}건</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Management Tabs */}
        <Tabs defaultValue="inquiries" className="space-y-4">
          <TabsList className="bg-white border border-border p-1 h-auto flex-wrap justify-start">
            <TabsTrigger value="inquiries" className="data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white">
              강의 섭외 문의 ({inquiries.length})
            </TabsTrigger>
            <TabsTrigger value="applications" className="data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white">
              신규 강사 등록 신청 ({applications.length})
            </TabsTrigger>
            <TabsTrigger value="instructors" className="data-[state=active]:bg-[#0C4DA2] data-[state=active]:text-white">
              강사 마스터 관리 ({totalInstructors.toLocaleString()})
            </TabsTrigger>
          </TabsList>

          {/* ================= TAB 1: INQUIRIES ================= */}
          <TabsContent value="inquiries" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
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
                            · {inq.contactName} / {inq.contactPhone}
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
                          <SelectTrigger className="w-[125px] h-9 text-xs bg-white">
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

          {/* ================= TAB 2: INSTRUCTOR APPLICATIONS ================= */}
          <TabsContent value="applications" className="space-y-3">
            {applications.length === 0 ? (
              <Card className="p-10 text-center text-muted-foreground">
                접수된 신규 강사 등록 신청이 없습니다.
              </Card>
            ) : (
              applications.map((app) => (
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
                        <span>연락처: {app.phone}</span>
                        <span>이메일: {app.email}</span>
                        {app.expectedFeeNote && <span>희망 강사료: {app.expectedFeeNote}</span>}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {app.categoryIds.map((cid) => {
                          const cat = PRIMARY_CATEGORIES.find((c) => c.id === cid);
                          return cat ? (
                            <Badge key={cid} variant="secondary" className="text-[11px]">
                              {cat.name}
                            </Badge>
                          ) : null;
                        })}
                        {app.lectureTopics.slice(0, 3).map((t, i) => (
                          <Badge key={i} variant="outline" className="text-[11px]">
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

          {/* ================= TAB 3: INSTRUCTORS MASTER ================= */}
          <TabsContent value="instructors" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-96">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={instSearch}
                  onChange={(e) => {
                    setInstSearch(e.target.value);
                    setInstPage(1);
                  }}
                  placeholder="강사명, 소속, 강의주제 검색..."
                  className="pl-9 bg-white"
                />
              </div>

              <Button
                className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                onClick={() => {
                  setEditState(EMPTY_EDIT_STATE);
                  setEditModalOpen(true);
                }}
                data-testid="admin-add-instructor"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                신규 강사 등록
              </Button>
            </div>

            <Card className="bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-border text-xs text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">강사명 / 소속</th>
                      <th className="py-3 px-4">8대 대분류</th>
                      <th className="py-3 px-4">상태</th>
                      <th className="py-3 px-4 text-right">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {instructors.map((inst) => (
                      <tr key={inst.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                          #{inst.id}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={inst.photoUrl}
                              alt={inst.name}
                              onError={(e) => {
                                e.currentTarget.src = "/images/instructors/placeholder.webp";
                              }}
                              className="w-9 h-10 rounded object-cover object-top bg-slate-100 border border-border"
                            />
                            <div>
                              <div className="font-semibold text-foreground">{inst.name}</div>
                              <div className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                                {inst.affiliation || "-"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {inst.primaryCategories.slice(0, 2).map((slug) => (
                              <Badge key={slug} variant="secondary" className="text-[11px]">
                                {getPrimaryCategory(slug)?.shortName || slug}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-1">
                            {inst.isFeatured && (
                              <Badge className="bg-[#0C4DA2] text-white text-[10px]">추천</Badge>
                            )}
                            {inst.isNew && (
                              <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">
                                신규
                              </Badge>
                            )}
                            {!inst.isFeatured && !inst.isNew && (
                              <span className="text-xs text-muted-foreground">일반</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs"
                              onClick={() => {
                                setEditState(toEditState(inst));
                                setEditModalOpen(true);
                              }}
                            >
                              <Pencil className="w-3.5 h-3.5 mr-1" />
                              수정
                            </Button>
                            <Button size="sm" variant="ghost" className="h-8 text-xs" asChild>
                              <Link to={`/instructor/${inst.id}`}>보기</Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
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
        </Tabs>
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
                  <div>교육 대상 / 인원: {selectedInquiry.targetAudience} / {selectedInquiry.expectedHeadcount ? `${selectedInquiry.expectedHeadcount}명` : "미입력"}</div>
                  <div>희망 일정 / 방식: {selectedInquiry.preferredDate || "미정"} / {selectedInquiry.locationOrFormat || "-"}</div>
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
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          {selectedApp && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedApp.applicantName} 강사 등록 지원서</DialogTitle>
                <DialogDescription>
                  {selectedApp.affiliation || "소속 미입력"} · {selectedApp.phone} · {selectedApp.email}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div>
                  <div className="text-xs font-semibold text-muted-foreground mb-1">대표 강의 주제</div>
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
                    <div className="text-xs font-semibold text-muted-foreground mb-1">출강/대외활동</div>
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

      {/* Instructor Add / Edit Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editState.id ? `강사 정보 수정 (#${editState.id})` : "신규 강사 등록"}
            </DialogTitle>
            <DialogDescription>
              강사 프로필 정보를 입력·수정하면 즉시 강사소개 페이지에 반영됩니다.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveInstructor} className="space-y-4 text-sm">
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

            <div>
              <label className="text-xs font-semibold block mb-1.5">8대 대분류 (복수 선택)</label>
              <div className="flex flex-wrap gap-1.5">
                {PRIMARY_CATEGORIES.map((cat) => {
                  const selected = editState.primaryCategories.includes(cat.slug);
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => {
                        const next = selected
                          ? editState.primaryCategories.filter((s) => s !== cat.slug)
                          : [...editState.primaryCategories, cat.slug];
                        setEditState({ ...editState, primaryCategories: next });
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs border ${
                        selected
                          ? "bg-[#0C4DA2] text-white border-[#0C4DA2]"
                          : "bg-white text-foreground border-border"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">대표 강의 주제 (줄바꿈 구분)</label>
              <Textarea
                value={editState.lectureTopicsText}
                onChange={(e) => setEditState({ ...editState, lectureTopicsText: e.target.value })}
                className="min-h-[70px]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">주요 경력 (줄바꿈 구분)</label>
              <Textarea
                value={editState.careerText}
                onChange={(e) => setEditState({ ...editState, careerText: e.target.value })}
                className="min-h-[90px]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">학력 (줄바꿈 구분)</label>
                <Textarea
                  value={editState.educationText}
                  onChange={(e) => setEditState({ ...editState, educationText: e.target.value })}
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

            <div className="flex flex-wrap gap-6 pt-2 border-t border-border">
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Switch
                  checked={editState.isFeatured}
                  onCheckedChange={(v) => setEditState({ ...editState, isFeatured: v })}
                />
                이달의 추천강사
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Switch
                  checked={editState.isNew}
                  onCheckedChange={(v) => setEditState({ ...editState, isNew: v })}
                />
                신규강사 뱃지
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Switch
                  checked={editState.isPublished}
                  onCheckedChange={(v) => setEditState({ ...editState, isPublished: v })}
                />
                홈페이지 공개
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>
                취소
              </Button>
              <Button
                type="submit"
                disabled={savingInstructor}
                className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
              >
                {savingInstructor ? "저장 중..." : "저장하기"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
