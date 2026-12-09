import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import {
  UserPlus,
  ShieldCheck,
  Award,
  TrendingUp,
  ClipboardCheck,
  CheckCircle2,
  Upload,
  Sparkles,
} from "lucide-react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import { company } from "@/data";
import { PRIMARY_CATEGORIES } from "@/data/taxonomy";
import { submitInstructorApplication } from "@/services/api";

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

const applySchema = z.object({
  applicantName: z.string().min(2, "성함을 2자 이상 입력해 주세요").max(50),
  email: z.string().email("유효한 이메일 주소를 입력해 주세요"),
  phone: z
    .string()
    .min(1, "연락처는 필수입니다")
    .refine((v) => phoneRegex.test(v.replace(/[^\d]/g, "")), {
      message: "올바른 연락처를 입력해 주세요 (예: 010-1234-5678)",
    }),
  affiliation: z.string().max(120).optional(),
  categoryIds: z.array(z.number()).min(1, "최소 1개 이상의 전문 분야(대분류)를 선택해 주세요"),
  lectureTopicsText: z.string().min(4, "대표 강의 주제를 1개 이상 입력해 주세요").max(600),
  education: z.string().max(1000).optional(),
  career: z.string().min(10, "주요 경력을 최소 10자 이상 입력해 주세요").max(3000),
  externalActivities: z.string().max(2000).optional(),
  publications: z.string().max(1500).optional(),
  sampleVideoUrl: z
    .string()
    .optional()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), {
      message: "http:// 또는 https://로 시작하는 URL을 입력해 주세요",
    }),
  expectedFeeNote: z.string().max(200).optional(),
  introduction: z.string().max(2000).optional(),
  privacyAgreed: z.boolean().refine((v) => v === true, {
    message: "개인정보 및 프로필 게재 원칙에 동의해 주세요",
  }),
});

type ApplyFormData = z.infer<typeof applySchema>;

const PROCESS_CARDS = [
  {
    id: "criteria",
    icon: ShieldCheck,
    step: "01. 선발기준",
    title: "EBC-Match 7대 영역 검증",
    desc: "현업 전문성, 기업 출강 실적, 강의 전달력, 커리큘럼 설계 역량 등 7대 항목을 종합 검토합니다.",
  },
  {
    id: "development",
    icon: TrendingUp,
    step: "02. 강사진 육성체계",
    title: "맞춤형 과정 공동 고도화",
    desc: "최신 B2B 트렌드(AI·AX, 리더십, 안전보건)에 맞춘 제안서·교안 고도화를 함께 지원합니다.",
  },
  {
    id: "evaluation",
    icon: Award,
    step: "03. 강사평가",
    title: "투명한 피드백 · 재섭외 관리",
    desc: "출강 종료 후 HRD 담당자 피드백을 공유하여 강사님의 지속적인 재섭외와 브랜딩을 돕습니다.",
  },
  {
    id: "process",
    icon: ClipboardCheck,
    step: "04. 등록절차",
    title: "등록비 0원 · 간편 온라인 신청",
    desc: "지원서 제출 → 담당자 검토(3~5영업일) → 본인 확인 후 프로필 게시 및 맞춤 섭외 매칭.",
  },
];

export default function Apply() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [botField, setBotField] = useState("");
  const [attachmentFileName, setAttachmentFileName] = useState<string>("");
  const { toast } = useToast();

  useDocumentHead({
    title: `강사등록 신청 | ${company.brandName}`,
    description: `${company.brandName} 파트너 강사 등록 안내(선발기준·육성체계·강사평가·등록절차) 및 온라인 지원서 접수 페이지입니다.`,
  });

  const form = useForm<ApplyFormData>({
    resolver: zodResolver(applySchema),
    mode: "onChange",
    defaultValues: {
      applicantName: "",
      email: "",
      phone: "",
      affiliation: "",
      categoryIds: [],
      lectureTopicsText: "",
      education: "",
      career: "",
      externalActivities: "",
      publications: "",
      sampleVideoUrl: "",
      expectedFeeNote: "",
      introduction: "",
      privacyAgreed: false,
    },
  });

  const selectedCategoryIds = form.watch("categoryIds");

  const toggleCategory = (catId: number) => {
    const current = form.getValues("categoryIds");
    const next = current.includes(catId)
      ? current.filter((id) => id !== catId)
      : [...current, catId];
    form.setValue("categoryIds", next, { shouldValidate: true });
  };

  const onSubmit = async (data: ApplyFormData) => {
    setIsSubmitting(true);
    try {
      const topics = data.lectureTopicsText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await submitInstructorApplication({
        applicantName: data.applicantName,
        email: data.email,
        phone: data.phone,
        affiliation: data.affiliation,
        categoryIds: data.categoryIds,
        subcategoryIds: [],
        lectureTopics: topics,
        education: data.education,
        career: data.career,
        externalActivities: data.externalActivities,
        publications: data.publications,
        sampleVideoUrl: data.sampleVideoUrl,
        expectedFeeNote: data.expectedFeeNote,
        introduction: data.introduction,
        attachmentFileName: attachmentFileName || undefined,
        privacyAgreed: data.privacyAgreed,
        botField,
      });

      setSubmittedRef(res.referenceId);
      toast({
        title: "강사 등록 신청이 접수되었습니다",
        description: `접수번호 ${res.referenceId} · 담당자 검토 후 이메일로 안내드립니다.`,
      });
    } catch (err: any) {
      toast({
        title: "신청 접수 실패",
        description: err?.message || "잠시 후 다시 시도해 주세요.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 opacity-90 [&_a]:text-white/90 [&_button]:text-white/90">
            <PageUtilityLinks />
          </div>

          <div className="max-w-3xl">
            <Badge className="bg-white/15 text-white border-white/25 mb-3">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              등록비 0원 · 기존 협력강사 프로필 최신화 환영
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold mb-3">
              이비씨에듀 파트너 강사 등록
            </h1>
            <p className="text-white/85 text-base sm:text-lg leading-relaxed">
              1997년 이래 대기업·금융권·공공기관과 함께해 온 이비씨에듀의 검증 강사 네트워크에 합류하세요.
              제출하신 연락처는 웹에 절대 공개되지 않으며, 섭외 의뢰 발생 시 사전 협의를 거쳐 매칭됩니다.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Policy / Process Sections (matching legacy sub_page #criteria, #development, #evaluation, #process) */}
      <section className="bg-slate-50 border-b border-border py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROCESS_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Card key={card.id} id={card.id} className="bg-white border-border/80">
                  <CardContent className="p-5">
                    <div className="w-10 h-10 rounded-xl bg-[#0C4DA2]/10 text-[#0C4DA2] flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-[#0C4DA2] mb-1">{card.step}</div>
                    <h2 className="font-bold text-foreground mb-1.5">{card.title}</h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Online Application Form */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {submittedRef ? (
          <Card className="border-[#0C4DA2]/30" data-testid="apply-success">
            <CardContent className="p-10 text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
              <Badge className="bg-[#0C4DA2]/10 text-[#0C4DA2] mb-3 font-mono">
                접수번호: {submittedRef}
              </Badge>
              <h2 className="text-2xl font-bold mb-2">강사 등록 신청이 정상 접수되었습니다</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
                내부 검토(3~5영업일) 후 등록 확정 및 프로필 게재 안내를 기재하신 이메일로 회신드립니다.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    form.reset();
                    setAttachmentFileName("");
                    setSubmittedRef(null);
                  }}
                >
                  새 신청서 작성
                </Button>
                <Button className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white" asChild>
                  <Link to="/instructors">강사소개 둘러보기</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm border-border/80" data-testid="apply-form">
            <CardHeader className="border-b border-border/60 bg-slate-50/70">
              <CardTitle className="flex items-center text-xl">
                <UserPlus className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                온라인 강사 등록 신청서
              </CardTitle>
            </CardHeader>

            <CardContent className="p-6 sm:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Honeypot */}
                  <div className="hidden" aria-hidden="true">
                    <input
                      type="text"
                      name="company_url_hp"
                      value={botField}
                      onChange={(e) => setBotField(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {/* Basic Info */}
                  <div>
                    <h3 className="text-sm font-bold text-[#0C4DA2] mb-3 pb-1.5 border-b border-border/60">
                      1. 기본 인적 사항 (연락처 비공개)
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="applicantName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              강사 성명 <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="홍길동" {...field} data-testid="apply-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="affiliation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>현직 (소속 / 직함)</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="예: ○○리더십연구소 대표 / ○○대학교 교수"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              휴대전화 <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="010-1234-5678"
                                {...field}
                                onChange={(e) =>
                                  form.setValue("phone", formatPhoneNumber(e.target.value), {
                                    shouldValidate: true,
                                  })
                                }
                                data-testid="apply-phone"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              이메일 <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="instructor@domain.com"
                                {...field}
                                data-testid="apply-email"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Specialty Categories */}
                  <div>
                    <h3 className="text-sm font-bold text-[#0C4DA2] mb-3 pb-1.5 border-b border-border/60">
                      2. 전문 강의 분야 및 대표 주제
                    </h3>
                    <FormField
                      control={form.control}
                      name="categoryIds"
                      render={() => (
                        <FormItem className="mb-4">
                          <FormLabel>
                            희망 대분류 (복수 선택 가능) <span className="text-red-500">*</span>
                          </FormLabel>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {PRIMARY_CATEGORIES.map((cat) => {
                              const selected = selectedCategoryIds.includes(cat.id);
                              return (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => toggleCategory(cat.id)}
                                  className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full text-xs font-medium border transition-colors inline-flex items-center justify-center ${
                                    selected
                                      ? "bg-[#0C4DA2] text-white border-[#0C4DA2]"
                                      : "bg-white text-foreground border-border hover:border-[#0C4DA2]/50"
                                  }`}
                                  data-testid={`apply-cat-${cat.slug}`}
                                >
                                  {cat.name}
                                </button>
                              );
                            })}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lectureTopicsText"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            대표 강의 주제 <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="대표 강의 주제를 줄바꿈 또는 쉼표(,)로 구분해 입력해 주세요. (예: 신임 팀장 성과 코칭, 생성형 AI 기반 실무 보고서 작성)"
                              className="min-h-[84px]"
                              {...field}
                              data-testid="apply-topics"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Career & Profile */}
                  <div>
                    <h3 className="text-sm font-bold text-[#0C4DA2] mb-3 pb-1.5 border-b border-border/60">
                      3. 약력 · 출강 이력 · 포트폴리오
                    </h3>
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="career"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              주요 경력 <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="현직 및 주요 전직 경력을 연도순으로 입력해 주세요."
                                className="min-h-[110px]"
                                {...field}
                                data-testid="apply-career"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="education"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>학력</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="최종 학력 및 전공"
                                  className="min-h-[80px]"
                                  {...field}
                                  value={field.value || ""}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="externalActivities"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>주요 출강처 · 대외활동</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="주요 출강 기업·공공기관, 방송·자문 이력"
                                  className="min-h-[80px]"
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
                          name="publications"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>주요 저서 · 자격증</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="저서명 / 보유 전문 자격증"
                                  {...field}
                                  value={field.value || ""}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="sampleVideoUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>샘플 강의 영상 URL (YouTube 등)</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="https://youtube.com/..."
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
                          name="expectedFeeNote"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>희망 강사료 기준 (비공개)</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="예: 시간당 30~50만 원 (협의 가능)"
                                  {...field}
                                  value={field.value || ""}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div>
                          <label className="text-sm font-medium leading-none block mb-2">
                            강사 프로필 / 이력서 첨부 (선택)
                          </label>
                          <label className="flex items-center gap-2 px-3.5 min-h-[44px] rounded-md border border-input bg-background text-xs text-muted-foreground cursor-pointer hover:border-[#0C4DA2]/50">
                            <Upload className="w-4 h-4 text-[#0C4DA2] flex-shrink-0" />
                            <span className="truncate">
                              {attachmentFileName || "PDF / DOCX / PPTX 파일 선택"}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.ppt,.pptx,.hwp"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                setAttachmentFileName(file ? file.name : "");
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name="introduction"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>강사 소개 및 특이사항</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="강의 스타일, 강점, 기존 등록 강사의 경우 프로필 수정 요청 사항 등을 자유롭게 적어주세요."
                                className="min-h-[84px]"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormDescription className="text-xs">
                              제출된 신청서는 관리자 승인 절차를 거쳐 `instructors` 마스터 DB에 반영됩니다.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Privacy Consent */}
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
                              data-testid="apply-privacy"
                              className="mt-0.5"
                            />
                          </FormControl>
                          <div className="space-y-1">
                            <FormLabel className="text-sm font-semibold cursor-pointer">
                              개인정보 수집·이용 및 강사 프로필 검토 동의{" "}
                              <span className="text-red-500">(필수)</span>
                            </FormLabel>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              연락처(전화번호·이메일)는 내부 섭외 연락 용도로만 활용되며 홈페이지에 절대 공개되지 않습니다.
                              승인 시 성명·소속·약력·강의주제가 기업교육 제안서 및 강사소개 페이지에 게재될 수 있으며, 언제든 수정·비공개를 요청할 수 있습니다. ({" "}
                              <Link to="/privacy" className="text-[#0C4DA2] underline">
                                개인정보처리방침
                              </Link>
                              )
                            </p>
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => form.reset()}>
                      초기화
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold min-w-[160px]"
                      data-testid="apply-submit"
                    >
                      {isSubmitting ? "신청 접수 중..." : "강사 등록 신청하기"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}
