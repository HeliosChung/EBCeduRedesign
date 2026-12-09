import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import {
  Send,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Users,
  Calendar,
  Building2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import ExecutiveContactPill from "@/components/executive-contact-pill";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { company, type Instructor, type Program, type PillarKey } from "@/data";
import { PRIMARY_CATEGORIES, getPrimaryCategory } from "@/data/taxonomy";
import {
  submitLectureInquiry,
  type CleanedInstructor,
  type LectureInquiryPayload,
} from "@/services/api";

export type InquiryCategory =
  | PillarKey
  | "instructor_booking"
  | "curriculum"
  | "unlisted_request"
  | "urgent"
  | "partner"
  | "general"
  | "qna";

const phoneRegex = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;

const formatPhoneNumber = (value: string) => {
  const numbers = value.replace(/[^\d]/g, "");
  if (numbers.length <= 3) return numbers;
  if (numbers.startsWith("02")) {
    if (numbers.length <= 5) return `${numbers.slice(0, 2)}-${numbers.slice(2)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 2)}-${numbers.slice(2, 5)}-${numbers.slice(5)}`;
    return `${numbers.slice(0, 2)}-${numbers.slice(2, 6)}-${numbers.slice(6, 10)}`;
  }
  if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
  return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
};

const stepInquirySchema = z.object({
  // Step 1: 교육 개요
  inquiryType: z.enum([
    "instructor_booking",
    "curriculum",
    "unlisted_request",
    "urgent",
    "general",
    "qna",
  ]),
  topicOrCategory: z.string().min(1, "희망 교육 분야를 선택해 주세요"),
  unlistedInstructorName: z.string().max(100).optional(),
  targetAudience: z.string().min(1, "교육 대상을 선택해 주세요"),
  expectedHeadcount: z
    .string()
    .optional()
    .refine((v) => !v || (/^\d+$/.test(v) && Number(v) > 0 && Number(v) <= 100000), {
      message: "예상 인원은 1 이상의 숫자로 입력해 주세요",
    }),

  // Step 2: 일정 · 예산 · 상세 요청
  preferredDate: z.string().optional(),
  locationOrFormat: z.string().min(1, "진행 형태 또는 지역을 선택/입력해 주세요"),
  budgetRange: z.string().min(1, "예상 예산 범위를 선택해 주세요"),
  message: z
    .string()
    .min(10, "상세 요청 내용은 최소 10자 이상 입력해 주세요")
    .max(2000, "상세 요청 내용은 2,000자 이내로 입력해 주세요"),

  // Step 3: 담당자 연락처 · 개인정보 동의
  companyName: z
    .string()
    .min(2, "기업/기관명을 2자 이상 입력해 주세요")
    .max(80, "기업/기관명은 80자 이내로 입력해 주세요"),
  department: z.string().max(60).optional(),
  contactName: z
    .string()
    .min(2, "담당자 성함을 2자 이상 입력해 주세요")
    .max(50, "성함은 50자 이내로 입력해 주세요"),
  contactPhone: z
    .string()
    .min(1, "연락처는 필수 입력 항목입니다")
    .refine((val) => phoneRegex.test(val.replace(/[^\d]/g, "")), {
      message: "올바른 연락처를 입력해 주세요 (예: 010-1234-5678 또는 02-1234-5678)",
    }),
  contactEmail: z
    .string()
    .min(1, "회신 받을 이메일은 필수 입력 항목입니다")
    .email("유효한 이메일 주소를 입력해 주세요"),
  privacyAgreed: z.boolean().refine((v) => v === true, {
    message: "개인정보 수집 및 이용에 동의해 주세요",
  }),
});

type StepInquiryFormData = z.infer<typeof stepInquirySchema>;

const STEPS = [
  { id: 1, title: "교육 개요", subtitle: "분야 · 강사 · 대상 · 인원", icon: Users },
  { id: 2, title: "일정 · 예산", subtitle: "일정 · 방식 · 예산 · 상세내용", icon: Calendar },
  { id: 3, title: "담당자 정보", subtitle: "연락처 · 개인정보 동의", icon: Building2 },
] as const;

const AUDIENCE_OPTIONS = [
  "임원 / 경영진",
  "팀장 / 중간관리자",
  "실무자 / 대리·과장급",
  "신입사원 / 주니어",
  "영업 / CS 현장직",
  "전 임직원 (특강/워크숍)",
  "공공기관 / 지자체 / 대학",
];

const BUDGET_OPTIONS = [
  "100만 원 미만 (단기 특강)",
  "100만 ~ 200만 원",
  "200만 ~ 300만 원",
  "300만 ~ 500만 원",
  "500만 원 이상 (다회차/워크숍)",
  "협의 후 결정 (제안서 확인 필요)",
];

const FORMAT_OPTIONS = [
  "오프라인 출강 (서울·수도권)",
  "오프라인 출강 (지방/연수원)",
  "온라인 실시간 (Zoom / Teams)",
  "온·오프라인 하이브리드",
  "추후 협의",
];

function mapInitialInquiryType(raw?: InquiryCategory): LectureInquiryPayload["inquiryType"] {
  if (raw === "unlisted_request" || raw === "urgent" || raw === "curriculum" || raw === "qna" || raw === "general") {
    return raw;
  }
  return "instructor_booking";
}

interface InquiryFormProps {
  instructor?: Instructor;
  cleanedInstructor?: CleanedInstructor | null;
  instructorNameParam?: string;
  categoryParam?: string;
  program?: Program;
  inquiryType?: InquiryCategory;
  trackLabel?: string;
  audienceLabel?: string;
  durationLabel?: string;
  onSuccess?: () => void;
}

export default function InquiryForm({
  instructor,
  cleanedInstructor,
  instructorNameParam,
  categoryParam,
  program,
  inquiryType = "instructor_booking",
  trackLabel,
  audienceLabel,
  durationLabel,
  onSuccess,
}: InquiryFormProps) {
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [botField, setBotField] = useState("");
  const [selectedCleaned, setSelectedCleaned] = useState<CleanedInstructor | null>(
    cleanedInstructor || null,
  );
  const { toast } = useToast();

  const initialCategoryName =
    (categoryParam && getPrimaryCategory(categoryParam)?.name) ||
    (cleanedInstructor?.primaryCategories[0] &&
      getPrimaryCategory(cleanedInstructor.primaryCategories[0])?.name) ||
    trackLabel ||
    "리더십·커뮤니케이션";

  const initialInstructorName =
    cleanedInstructor?.name || instructor?.name || instructorNameParam || "";

  const buildInitialMessage = () => {
    const lines: string[] = [];
    if (program) {
      lines.push(`[${program.code}] ${program.title} 과정 맞춤 제안 및 견적을 요청드립니다.`);
    } else if (initialInstructorName) {
      lines.push(`${initialInstructorName} 강사님 출강 가능 여부 및 맞춤 제안서를 요청드립니다.`);
    }
    if (durationLabel) {
      lines.push(`희망 교육 시간: ${durationLabel}`);
    }
    return lines.join("\n");
  };

  const form = useForm<StepInquiryFormData>({
    resolver: zodResolver(stepInquirySchema),
    mode: "onChange",
    defaultValues: {
      inquiryType: mapInitialInquiryType(inquiryType),
      topicOrCategory: initialCategoryName,
      unlistedInstructorName:
        !cleanedInstructor && initialInstructorName ? initialInstructorName : "",
      targetAudience: audienceLabel || "팀장 / 중간관리자",
      expectedHeadcount: "",
      preferredDate: "",
      locationOrFormat: "오프라인 출강 (서울·수도권)",
      budgetRange: "협의 후 결정 (제안서 확인 필요)",
      message: buildInitialMessage(),
      companyName: "",
      department: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      privacyAgreed: false,
    },
  });

  const handleNextStep = async () => {
    const stepFields: Record<number, Array<keyof StepInquiryFormData>> = {
      1: ["inquiryType", "topicOrCategory", "targetAudience", "expectedHeadcount"],
      2: ["locationOrFormat", "budgetRange", "message"],
    };
    const fieldsToValidate = stepFields[step] || [];
    const valid = await form.trigger(fieldsToValidate);
    if (valid) {
      setStep((s) => Math.min(3, s + 1));
    }
  };

  const onSubmit = async (data: StepInquiryFormData) => {
    setIsSubmitting(true);
    try {
      const preferredIds = selectedCleaned ? [selectedCleaned.id] : [];
      const res = await submitLectureInquiry({
        inquiryType: data.inquiryType,
        companyName: data.companyName,
        department: data.department,
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        preferredInstructorIds: preferredIds,
        preferredInstructorNames: selectedCleaned ? [selectedCleaned.name] : [],
        unlistedInstructorName: data.unlistedInstructorName,
        programId: program?.id,
        programTitle: program ? `[${program.code}] ${program.title}` : undefined,
        topicOrCategory: data.topicOrCategory,
        targetAudience: data.targetAudience,
        expectedHeadcount: data.expectedHeadcount ? Number(data.expectedHeadcount) : undefined,
        preferredDate: data.preferredDate,
        locationOrFormat: data.locationOrFormat,
        budgetRange: data.budgetRange,
        message: data.message,
        privacyAgreed: data.privacyAgreed,
        sourcePage: window.location.pathname + window.location.search,
        botField,
      });

      setSubmittedRef(res.referenceId);
      toast({
        title: "섭외 문의가 정상 접수되었습니다",
        description: `접수번호 ${res.referenceId} · 영업일 기준 24시간 내 담당자가 회신드립니다.`,
      });
      onSuccess?.();
    } catch (err: any) {
      toast({
        title: "문의 접수 실패",
        description:
          err?.message || `잠시 후 다시 시도하거나 ${company.contact.email}로 직접 문의해 주세요.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <Card data-testid="inquiry-success" className="border-[#0C4DA2]/30">
        <CardContent className="p-8 sm:p-10 text-center">
          <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
          <Badge className="bg-[#0C4DA2]/10 text-[#0C4DA2] mb-3 font-mono">
            접수번호: {submittedRef}
          </Badge>
          <h3 className="text-2xl font-bold mb-2">강의 · 강사 섭외 문의가 접수되었습니다</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
            입력하신 교육 조건을 바탕으로 영업일 기준 24시간 이내에 최적의 강사 프로필과 맞춤 제안서를 회신해 드리겠습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => {
                form.reset();
                setStep(1);
                setSubmittedRef(null);
              }}
              data-testid="button-new-inquiry"
            >
              추가 문의 작성하기
            </Button>
            <Button className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white" asChild>
              <Link to="/instructors">강사 목록 계속 둘러보기</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="inquiry-form" className="shadow-sm border-border/80">
      <CardHeader className="border-b border-border/60 bg-slate-50/70 pb-5 space-y-4">
        {/* Executive Direct Contact Slim Pill Bar */}
        <ExecutiveContactPill variant="inquiry" />

        <CardTitle className="flex items-center text-xl">
          <Send className="w-5 h-5 mr-2 text-[#0C4DA2] flex-shrink-0" />
          단계별 강의 · 강사 섭외 문의서
        </CardTitle>

        {/* 3-Step Visual Stepper */}
        <ol className="grid grid-cols-3 adaptive-grid-3 gap-2 sm:gap-3" aria-label="문의 작성 단계">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const isCurrent = step === item.id;
            const isDone = step > item.id;
            return (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (item.id < step) setStep(item.id);
                  }}
                  disabled={item.id > step}
                  className={`w-full min-w-0 min-h-[44px] text-left rounded-xl p-2.5 sm:p-3 border transition-all break-keep whitespace-normal leading-snug ${
                    isCurrent
                      ? "bg-[#0C4DA2] text-white border-[#0C4DA2] shadow-sm"
                      : isDone
                        ? "bg-white text-foreground border-[#0C4DA2]/40 hover:border-[#0C4DA2] cursor-pointer"
                        : "bg-white/60 text-muted-foreground border-border opacity-70 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold min-w-0">
                    <span
                      className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center text-[11px] ${
                        isCurrent
                          ? "bg-white text-[#0C4DA2]"
                          : isDone
                            ? "bg-[#0C4DA2] text-white"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.id}
                    </span>
                    <Icon className="w-3.5 h-3.5 hidden sm:inline flex-shrink-0" />
                    <span className="break-keep whitespace-normal leading-snug">{item.title}</span>
                  </div>
                  <p
                    className={`text-[11px] mt-1 break-keep whitespace-normal leading-snug hidden sm:block ${
                      isCurrent ? "text-white/80" : "text-muted-foreground"
                    }`}
                  >
                    {item.subtitle}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        {/* Selected Instructor Banner */}
        {selectedCleaned && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#0C4DA2]/5 border border-[#0C4DA2]/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={selectedCleaned.photoUrl}
                alt={selectedCleaned.name}
                onError={(e) => {
                  e.currentTarget.src = "/images/instructors/placeholder.webp";
                }}
                className="w-11 h-12 rounded-lg object-cover object-top bg-white border border-border flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0C4DA2]">선택된 희망 강사</div>
                <div className="font-bold text-sm text-foreground truncate">
                  {selectedCleaned.name} 강사
                  {selectedCleaned.affiliation && (
                    <span className="font-normal text-muted-foreground ml-1.5">
                      · {selectedCleaned.affiliation}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 flex-shrink-0"
              onClick={() => setSelectedCleaned(null)}
              aria-label="선택 강사 해제"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Honeypot anti-spam hidden field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="ebc-website-hp">
                Leave this field blank
                <input
                  id="ebc-website-hp"
                  name="website"
                  type="text"
                  value={botField}
                  onChange={(e) => setBotField(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </div>

            {/* ================= STEP 1 ================= */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="inquiryType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          문의 유형 <span className="text-red-500">*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-inquiry-type">
                              <SelectValue placeholder="문의 유형 선택" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="instructor_booking">강사 섭외 · 출강 문의</SelectItem>
                            <SelectItem value="curriculum">기업교육 커리큘럼 맞춤 설계</SelectItem>
                            <SelectItem value="unlisted_request">미등록 강사 · 명사 섭외 요청</SelectItem>
                            <SelectItem value="urgent">긴급 업무 협조 / 단기 섭외</SelectItem>
                            <SelectItem value="qna">교육 운영 일반 Q&amp;A</SelectItem>
                            <SelectItem value="general">기타 제휴 · 일반 문의</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="topicOrCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          희망 교육 분야 (8대 대분류) <span className="text-red-500">*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="교육 분야 선택" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {PRIMARY_CATEGORIES.map((cat) => (
                              <SelectItem key={cat.slug} value={cat.name}>
                                {cat.name}
                              </SelectItem>
                            ))}
                            <SelectItem value="복합/미정 (추천 요청)">복합 / 미정 (추천 요청)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="targetAudience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          교육 대상 <span className="text-red-500">*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-audience">
                              <SelectValue placeholder="교육 대상 선택" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {AUDIENCE_OPTIONS.map((opt) => (
                              <SelectItem key={opt} value={opt}>
                                {opt}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="expectedHeadcount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          예상 인원 (명) <span className="text-muted-foreground text-xs">(선택)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            placeholder="예: 40"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-headcount"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="unlistedInstructorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        추가 희망 강사명 / 미등록 강사명{" "}
                        <span className="text-muted-foreground text-xs">(선택)</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="특정 희망 강사가 있거나 비교 추천을 원하시면 성함을 입력해 주세요"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-unlisted-instructor"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* ================= STEP 2 ================= */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="preferredDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          희망 교육 일정 <span className="text-muted-foreground text-xs">(선택)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-preferred-date"
                          />
                        </FormControl>
                        <FormDescription className="text-xs">
                          미정인 경우 비워두셔도 됩니다.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="locationOrFormat"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          진행 방식 / 지역 <span className="text-red-500">*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-format">
                              <SelectValue placeholder="진행 방식 선택" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {FORMAT_OPTIONS.map((opt) => (
                              <SelectItem key={opt} value={opt}>
                                {opt}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="budgetRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        예상 예산 범위 <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-budget">
                            <SelectValue placeholder="예산 범위 선택" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BUDGET_OPTIONS.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        상세 요청 사항 <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="교육 배경, 기대 효과, 희망 시간(예: 2시간 특강 / 1일 워크숍), 참고 사항을 남겨주세요."
                          className="min-h-[150px] resize-y"
                          {...field}
                          data-testid="textarea-message"
                        />
                      </FormControl>
                      <FormDescription className="text-xs flex justify-between">
                        <span>구체적으로 남겨주실수록 정확한 후보 강사 추천이 가능합니다.</span>
                        <span>{field.value?.length || 0}/2000</span>
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* ================= STEP 3 ================= */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          기업 / 기관명 <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="예: (주)○○기업 / ○○공단"
                            {...field}
                            data-testid="input-organization"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          부서 / 직급 <span className="text-muted-foreground text-xs">(선택)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="예: HRD팀 매니저"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          담당자 성함 <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="홍길동"
                            autoComplete="name"
                            {...field}
                            data-testid="input-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          연락처 <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="010-1234-5678"
                            autoComplete="tel"
                            {...field}
                            onChange={(e) =>
                              form.setValue("contactPhone", formatPhoneNumber(e.target.value), {
                                shouldValidate: true,
                              })
                            }
                            data-testid="input-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="contactEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        회신 받을 이메일 <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="hrd@company.co.kr"
                          autoComplete="email"
                          {...field}
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Privacy Consent Box */}
                <FormField
                  control={form.control}
                  name="privacyAgreed"
                  render={({ field }) => (
                    <FormItem className="rounded-xl border border-border bg-slate-50 p-4 space-y-2">
                      <div className="flex items-start gap-3">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(checked === true)}
                            data-testid="checkbox-privacy"
                            className="mt-0.5"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-snug">
                          <FormLabel className="text-sm font-semibold cursor-pointer flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-[#0C4DA2]" />
                            개인정보 수집 및 이용 동의 <span className="text-red-500">(필수)</span>
                          </FormLabel>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            수집 항목: 기업/기관명, 담당자명, 연락처, 이메일, 문의 내용 · 이용 목적: 강의·강사 섭외 상담 및 제안서 회신 · 보유 기간: 상담 완료 후 3년 ({" "}
                            <Link to="/privacy" className="text-[#0C4DA2] underline">
                              개인정보처리방침 보기
                            </Link>
                            )
                          </p>
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-border/60">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  이전 단계
                </Button>
              ) : (
                <div className="text-xs text-muted-foreground">1 / 3 단계</div>
              )}

              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold px-6"
                  data-testid="button-next-step"
                >
                  다음 단계
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold min-w-[160px]"
                  data-testid="button-submit"
                >
                  {isSubmitting ? "접수 중..." : "섭외 문의 접수하기"}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
