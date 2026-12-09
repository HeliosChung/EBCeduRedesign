import { useState, useEffect } from "react";
import {
  Lock,
  PhoneCall,
  Mail,
  MapPin,
  Banknote,
  CalendarCheck2,
  CalendarX2,
  FileText,
  Pencil,
  Save,
  X,
  Eye,
  EyeOff,
  UserCog,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import {
  WEEKDAYS,
  FEE_TIER_OPTIONS,
  TAX_TYPE_OPTIONS,
  getInstructorPrivateInfo,
  upsertInstructorPrivateInfo,
  upsertAdminInstructor,
  type CleanedInstructor,
  type InstructorPrivateInfo,
  type Weekday,
  type FeeTier,
  type TaxType,
} from "@/services/api";
import AdminClientShareButton from "@/components/admin-client-share-button";
import AdminMemoAssistant, { type MemoAssistantPatch } from "@/components/admin-memo-assistant";
import { prependAdminMemoSummary } from "@/lib/admin-memo-parser";

interface AdminInstructorPrivatePanelProps {
  instructor: CleanedInstructor;
  initialEditMode?: boolean;
  onSaved?: (info: InstructorPrivateInfo) => void;
  onInstructorUpdated?: (updated: CleanedInstructor) => void;
}

interface InlineProfileDraft {
  name: string;
  affiliation: string;
  lectureTopicsText: string;
  careerText: string;
  isHidden: boolean;
}

function makeProfileDraft(inst: CleanedInstructor): InlineProfileDraft {
  return {
    name: inst.name || "",
    affiliation: inst.affiliation || "",
    lectureTopicsText: (inst.lectureTopics || []).join("\n"),
    careerText: (inst.career || []).join("\n"),
    isHidden: Boolean(inst.isHidden || inst.isPublished === false),
  };
}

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

function makeEmptyPrivateInfo(instructorId: number): InstructorPrivateInfo {
  return {
    instructorId,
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
}

export default function AdminInstructorPrivatePanel({
  instructor,
  initialEditMode = false,
  onSaved,
  onInstructorUpdated,
}: AdminInstructorPrivatePanelProps) {
  const { isAdmin } = useAdminAuth();
  const instructorId = instructor.id;
  const instructorName = instructor.name;
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(initialEditMode);
  const [saving, setSaving] = useState(false);
  const [info, setInfo] = useState<InstructorPrivateInfo>(() =>
    makeEmptyPrivateInfo(instructorId),
  );
  const [draft, setDraft] = useState<InstructorPrivateInfo>(() =>
    makeEmptyPrivateInfo(instructorId),
  );
  const [profileDraft, setProfileDraft] = useState<InlineProfileDraft>(() =>
    makeProfileDraft(instructor),
  );

  useEffect(() => {
    setProfileDraft(makeProfileDraft(instructor));
  }, [instructor]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    setLoading(true);
    setEditing(initialEditMode);
    getInstructorPrivateInfo(instructorId).then((loaded) => {
      if (!cancelled) {
        const next = loaded || makeEmptyPrivateInfo(instructorId);
        setInfo(next);
        setDraft(next);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [instructorId, initialEditMode, isAdmin]);

  // Strict defense-in-depth DOM guard for unauthenticated visitors
  if (!isAdmin) return null;

  const toggleDay = (day: Weekday, target: "available" | "unavailable") => {
    setDraft((prev) => {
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

  const handleApplyMemoPatch = (patch: MemoAssistantPatch) => {
    setDraft((prev) => {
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

  const handleSave = async () => {
    const trimmedName = profileDraft.name.trim();
    if (!trimmedName) {
      toast({
        title: "강사명을 입력해 주세요",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const splitLines = (text: string) =>
        text
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);

      const updatedInstructor = await upsertAdminInstructor({
        id: instructor.id,
        name: trimmedName,
        affiliation: profileDraft.affiliation.trim(),
        photoUrl: instructor.photoUrl,
        hasOriginalPhoto: instructor.hasOriginalPhoto,
        primaryCategories:
          instructor.primaryCategories.length > 0
            ? instructor.primaryCategories
            : ["leadership-comm"],
        subCategories: instructor.subCategories || [],
        lectureTopics: splitLines(profileDraft.lectureTopicsText),
        education: instructor.education || [],
        career: splitLines(profileDraft.careerText),
        externalActivities: instructor.externalActivities || [],
        publications: instructor.publications || [],
        etc: instructor.etc || "",
        isFeatured: instructor.isFeatured,
        isNew: instructor.isNew,
        isHidden: profileDraft.isHidden,
        isPublished: !profileDraft.isHidden,
      });

      const saved = await upsertInstructorPrivateInfo(draft);
      setInfo(saved);
      setDraft(saved);
      setProfileDraft(makeProfileDraft(updatedInstructor));
      setEditing(false);
      onSaved?.(saved);
      onInstructorUpdated?.(updatedInstructor);
      toast({
        title: "프로필 및 관리자 정보가 저장되었습니다",
        description: `${updatedInstructor.name} 강사의 프로필·연락처·단가·노출 설정이 즉시 반영되었습니다.`,
      });
    } catch (err: any) {
      toast({
        title: "저장 실패",
        description: err?.message || "잠시 후 다시 시도해 주세요.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const feeTierLabel =
    FEE_TIER_OPTIONS.find((opt) => opt.value === info.feeTier)?.label || "";
  const taxTypeLabel =
    TAX_TYPE_OPTIONS.find((opt) => opt.value === info.taxType)?.label || "";

  const hasAnyInfo = Boolean(
    info.phone ||
      info.email ||
      info.region ||
      info.feeStandard ||
      info.feeTier ||
      info.availableDays.length > 0 ||
      info.unavailableDays.length > 0 ||
      info.adminNotes,
  );

  const telHref = info.phone ? `tel:${info.phone.replace(/[^\d+]/g, "")}` : "";

  return (
    <section
      aria-label="관리자 전용 섭외 연락처 및 단가 일정"
      data-testid="admin-private-panel"
      className="rounded-xl border-2 border-amber-300 bg-amber-50/75 p-4 space-y-3.5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-amber-200/80">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-amber-500 text-white inline-flex items-center justify-center flex-shrink-0">
            <Lock className="w-4 h-4" />
          </span>
          <div>
            <div className="text-xs font-extrabold text-amber-950 tracking-tight">
              [관리자 전용 · 섭외 연락처 및 단가·일정]
            </div>
            <div className="text-[11px] text-amber-800/80">
              비로그인 일반 방문자에게는 절대 표시되지 않습니다
            </div>
          </div>
        </div>

        {!editing ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setDraft(info);
              setProfileDraft(makeProfileDraft(instructor));
              setEditing(true);
            }}
            className="bg-white border-amber-300 text-amber-950 hover:bg-amber-100 text-xs min-h-[48px]"
            data-testid="admin-private-edit-btn"
          >
            <Pencil className="w-3.5 h-3.5 mr-1" />
            프로필 정보 수정
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setDraft(info);
                setProfileDraft(makeProfileDraft(instructor));
                setEditing(false);
              }}
              className="bg-white text-xs min-h-[48px]"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              취소
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={handleSave}
              className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white text-xs min-h-[48px]"
              data-testid="admin-private-save-btn"
            >
              <Save className="w-3.5 h-3.5 mr-1" />
              {saving ? "저장 중..." : "저장"}
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-20 rounded-lg bg-amber-100/60 animate-pulse" />
      ) : editing ? (
        /* ================= UNIFIED INLINE EDIT MODE ================= */
        <div className="space-y-4 text-xs" data-testid="admin-inline-edit-form">
          {/* Section 1: Public Profile Quick Edit (No /admin redirect needed) */}
          <div className="rounded-lg bg-white/95 border border-amber-200 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/60">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#0C4DA2]">
                <UserCog className="w-4 h-4 flex-shrink-0" />
                <span>공개 프로필 빠른 수정 (오탈자 · 노출 상태)</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfileDraft((prev) => ({ ...prev, isHidden: !prev.isHidden }))
                }
                data-testid="admin-inline-visibility-toggle"
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                  profileDraft.isHidden
                    ? "bg-red-50 text-red-700 border-red-300"
                    : "bg-emerald-50 text-emerald-800 border-emerald-300"
                }`}
              >
                {profileDraft.isHidden ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    일반 화면 숨김
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    일반 화면 노출 중
                  </>
                )}
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-foreground block mb-1">강사명 *</label>
                <Input
                  value={profileDraft.name}
                  onChange={(e) =>
                    setProfileDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="강사 성명"
                  className="bg-white"
                  data-testid="admin-inline-name-input"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground block mb-1">소속 · 현직</label>
                <Input
                  value={profileDraft.affiliation}
                  onChange={(e) =>
                    setProfileDraft((prev) => ({ ...prev, affiliation: e.target.value }))
                  }
                  placeholder="현직 소속/직함"
                  className="bg-white"
                  data-testid="admin-inline-affiliation-input"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-foreground block mb-1">
                  대표 강의주제 (줄바꿈 구분)
                </label>
                <Textarea
                  value={profileDraft.lectureTopicsText}
                  onChange={(e) =>
                    setProfileDraft((prev) => ({
                      ...prev,
                      lectureTopicsText: e.target.value,
                    }))
                  }
                  className="bg-white min-h-[76px]"
                  data-testid="admin-inline-topics-input"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground block mb-1">
                  주요 경력 (줄바꿈 구분)
                </label>
                <Textarea
                  value={profileDraft.careerText}
                  onChange={(e) =>
                    setProfileDraft((prev) => ({ ...prev, careerText: e.target.value }))
                  }
                  className="bg-white min-h-[76px]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Admin Private Recruiting Info */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-amber-950 block mb-1">휴대전화 (원터치 발신)</label>
              <Input
                value={draft.phone}
                onChange={(e) =>
                  setDraft({ ...draft, phone: formatPhoneInput(e.target.value) })
                }
                placeholder="010-1234-5678"
                className="bg-white"
                data-testid="admin-private-phone-input"
              />
            </div>
            <div>
              <label className="font-semibold text-amber-950 block mb-1">섭외 이메일</label>
              <Input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                placeholder="instructor@domain.com"
                className="bg-white"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-amber-950 block mb-1">거주 / 활동 지역</label>
              <Input
                value={draft.region}
                onChange={(e) => setDraft({ ...draft, region: e.target.value })}
                placeholder="예: 서울·수도권 / 부산"
                className="bg-white"
              />
            </div>
            <div>
              <label className="font-semibold text-amber-950 block mb-1">강사료 구간</label>
              <Select
                value={draft.feeTier || "none"}
                onValueChange={(v) =>
                  setDraft({ ...draft, feeTier: v === "none" ? "" : (v as FeeTier) })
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
              <label className="font-semibold text-amber-950 block mb-1">정산 / 세무 구분</label>
              <Select
                value={draft.taxType || "none"}
                onValueChange={(v) =>
                  setDraft({ ...draft, taxType: v === "none" ? "" : (v as TaxType) })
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
            <label className="font-semibold text-amber-950 block mb-1">강사료 상세 기준</label>
            <Input
              value={draft.feeStandard}
              onChange={(e) => setDraft({ ...draft, feeStandard: e.target.value })}
              placeholder="예: 시간당 40만 원 / 2시간 70만 원 (지방 교통비 별도)"
              className="bg-white"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-emerald-800 block mb-1.5">
                강의 가능 요일 (터치 선택)
              </label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const active = draft.availableDays.includes(day);
                  return (
                    <button
                      key={`av-${day}`}
                      type="button"
                      onClick={() => toggleDay(day, "available")}
                      className={`min-h-[44px] min-w-[44px] rounded-lg border font-bold text-xs transition-colors ${
                        active
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white text-foreground border-border hover:border-emerald-400"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="font-semibold text-red-700 block mb-1.5">
                강의 불가 요일 (터치 선택)
              </label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const active = draft.unavailableDays.includes(day);
                  return (
                    <button
                      key={`un-${day}`}
                      type="button"
                      onClick={() => toggleDay(day, "unavailable")}
                      className={`min-h-[44px] min-w-[44px] rounded-lg border font-bold text-xs transition-colors ${
                        active
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-foreground border-border hover:border-red-300"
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
            <label className="font-semibold text-amber-950 block">
              섭외 히스토리 메모 · 음성 받아쓰기 · 카톡 자동 정리
            </label>
            <AdminMemoAssistant
              currentNotes={draft.adminNotes}
              onApplyPatch={handleApplyMemoPatch}
            />
            <Textarea
              value={draft.adminNotes}
              onChange={(e) => setDraft({ ...draft, adminNotes: e.target.value })}
              placeholder="최근 출강 피드백, 강의 스타일, 담당 매니저 특이사항 등을 기록하세요."
              className="bg-white min-h-[100px]"
            />
          </div>
        </div>
      ) : !hasAnyInfo ? (
        /* ================= EMPTY VIEW ================= */
        <div className="text-xs text-amber-900/80 py-2">
          아직 등록된 관리자 섭외 정보가 없습니다. 우측 <strong>[섭외 정보 입력]</strong> 버튼을 눌러
          연락처, 활동 지역, 강사료 기준, 가능 요일을 기록해 두세요.
        </div>
      ) : (
        /* ================= READ-ONLY ADMIN VIEW ================= */
        <div className="space-y-3 text-sm">
          {/* Quick Contact Row with One-Tap Mobile tel: CTA */}
          <div className="flex flex-wrap items-center gap-2">
            {info.phone ? (
              <a
                href={telHref}
                data-testid="admin-private-tel-link"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-bold text-sm shadow-sm transition-colors"
              >
                <PhoneCall className="w-4 h-4 flex-shrink-0" />
                <span>{info.phone} (전화 걸기)</span>
              </a>
            ) : (
              <Badge variant="outline" className="bg-white text-muted-foreground py-1.5 px-3">
                연락처 미등록
              </Badge>
            )}

            {info.email && (
              <a
                href={`mailto:${info.email}`}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-foreground hover:bg-amber-100/70 text-xs font-medium transition-colors"
              >
                <Mail className="w-4 h-4 text-[#0C4DA2] flex-shrink-0" />
                <span>{info.email}</span>
              </a>
            )}
          </div>

          {/* Region + Fee + Tax Grid */}
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-lg bg-white/90 border border-amber-200/80 p-3 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#0C4DA2] mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-muted-foreground font-medium">거주 · 활동 지역</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {info.region || "미등록"}
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-white/90 border border-amber-200/80 p-3 flex items-start gap-2">
              <Banknote className="w-4 h-4 text-emerald-700 mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-muted-foreground font-medium flex flex-wrap items-center gap-1.5">
                  <span>강사료 기준</span>
                  {feeTierLabel && (
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[11px] px-1.5 py-0">
                      {feeTierLabel}
                    </Badge>
                  )}
                  {taxTypeLabel && (
                    <Badge variant="outline" className="text-[11px] px-1.5 py-0 bg-slate-50">
                      {taxTypeLabel}
                    </Badge>
                  )}
                </div>
                <div className="font-semibold text-foreground mt-0.5 leading-snug">
                  {info.feeStandard || feeTierLabel || "미등록"}
                </div>
              </div>
            </div>
          </div>

          {/* Available / Unavailable Days */}
          <div className="rounded-lg bg-white/90 border border-amber-200/80 p-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                <CalendarCheck2 className="w-3.5 h-3.5" />
                가능 요일:
              </span>
              {info.availableDays.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {info.availableDays.map((d) => (
                    <span
                      key={`v-av-${d}`}
                      className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-muted-foreground">미지정</span>
              )}

              {info.unavailableDays.length > 0 && (
                <>
                  <span className="text-border mx-1">|</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                    <CalendarX2 className="w-3.5 h-3.5" />
                    불가:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {info.unavailableDays.map((d) => (
                      <span
                        key={`v-un-${d}`}
                        className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Admin History Notes */}
          {info.adminNotes && (
            <div className="rounded-lg bg-white/90 border border-amber-200/80 p-3 text-xs">
              <div className="font-semibold text-amber-950 mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                섭외 히스토리 메모
              </div>
              <p className="text-foreground/90 whitespace-pre-line leading-relaxed">
                {info.adminNotes}
              </p>
            </div>
          )}

          {/* Client-Safe SNS Share Button at Bottom of Admin Panel */}
          <div className="pt-2 border-t border-amber-200/80">
            <AdminClientShareButton
              instructor={instructor}
              rawRegion={info.region}
              variant="full"
            />
          </div>
        </div>
      )}

      {/* Even when private info is not yet filled, admin can still share public profile safely */}
      {!loading && !editing && !hasAnyInfo && (
        <div className="pt-2 border-t border-amber-200/80">
          <AdminClientShareButton
            instructor={instructor}
            rawRegion={null}
            variant="full"
          />
        </div>
      )}
    </section>
  );
}
