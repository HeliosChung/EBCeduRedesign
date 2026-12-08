import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { Send, CheckCircle, AlertCircle, Check } from "lucide-react";
import { company, type Instructor, type Program, type PillarKey } from "@/data";

export type InquiryCategory = PillarKey | "general";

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

const inquiryFormSchema = z.object({
  organization: z.string().max(80, "기관/기업명은 80글자를 초과할 수 없습니다").optional(),
  name: z
    .string()
    .min(1, "성함(담당자명)은 필수 입력 항목입니다")
    .min(2, "성함은 최소 2글자 이상 입력해주세요")
    .max(50, "성함은 50글자를 초과할 수 없습니다"),
  email: z
    .string()
    .min(1, "이메일 주소는 필수 입력 항목입니다")
    .email("유효한 이메일 주소를 입력해주세요 (예: name@domain.com)"),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || phoneRegex.test(val.replace(/[^\d]/g, "")), {
      message: "올바른 연락처를 입력해주세요 (예: 010-1234-5678 또는 02-1234-5678)",
    }),
  inquiryType: z.enum(["hrd", "ax-consulting", "kgab-senior", "publishing-sw", "general"]),
  subject: z
    .string()
    .min(1, "제목은 필수 입력 항목입니다")
    .min(4, "제목은 최소 4글자 이상 입력해주세요")
    .max(100, "제목은 100글자를 초과할 수 없습니다"),
  message: z
    .string()
    .min(1, "문의 내용은 필수 입력 항목입니다")
    .min(10, "문의 내용은 최소 10글자 이상 입력해주세요")
    .max(2000, "문의 내용은 2000글자를 초과할 수 없습니다"),
});

type InquiryFormData = z.infer<typeof inquiryFormSchema>;

const inquiryTypeLabelMap: Record<InquiryCategory, string> = {
  hrd: "기업교육 · HRD · 산업안전",
  "ax-consulting": "경영 · 소상공인 · 서점 AX 컨설팅",
  "kgab-senior": "시니어 평생교육 · K-GAB 자서전",
  "publishing-sw": "출판 및 AI 교육·업무 SW 개발",
  general: "일반 문의",
};

interface InquiryFormProps {
  instructor?: Instructor;
  program?: Program;
  inquiryType?: InquiryCategory;
  onSuccess?: () => void;
}

export default function InquiryForm({
  instructor,
  program,
  inquiryType = "hrd",
  onSuccess,
}: InquiryFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [botField, setBotField] = useState("");
  const [emailValidationState, setEmailValidationState] = useState<"idle" | "valid" | "invalid">("idle");
  const [phoneValidationState, setPhoneValidationState] = useState<"idle" | "valid" | "invalid">("idle");
  const { toast } = useToast();

  const getDefaultSubject = () => {
    if (program) return `[${program.categoryLabel}] ${program.title} 맞춤 제안 문의`;
    if (instructor) return `${instructor.name} 출강·컨설팅 문의`;
    return "";
  };

  const getDefaultMessage = () => {
    if (program) {
      return `안녕하세요. ${program.title} 프로그램에 대한 제안 및 견적을 문의드립니다.\n\n- 희망 일정:\n- 대상 및 인원:\n- 요청 사항:\n`;
    }
    if (instructor) {
      return `안녕하세요. ${instructor.name} 관련 출강·컨설팅을 문의드립니다.\n\n- 희망 일정:\n- 대상 및 주제:\n- 요청 사항:\n`;
    }
    return "";
  };

  const form = useForm<InquiryFormData>({
    resolver: zodResolver(inquiryFormSchema),
    mode: "onChange",
    defaultValues: {
      organization: "",
      name: "",
      email: "",
      phone: "",
      subject: getDefaultSubject(),
      message: getDefaultMessage(),
      inquiryType,
    },
  });

  const watchEmail = form.watch("email");
  useEffect(() => {
    if (!watchEmail) {
      setEmailValidationState("idle");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setEmailValidationState(emailRegex.test(watchEmail) ? "valid" : "invalid");
  }, [watchEmail]);

  const watchPhone = form.watch("phone");
  useEffect(() => {
    if (!watchPhone) {
      setPhoneValidationState("idle");
      return;
    }
    setPhoneValidationState(
      phoneRegex.test(watchPhone.replace(/[^\d]/g, "")) ? "valid" : "invalid",
    );
  }, [watchPhone]);

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    form.setValue("phone", formatted, { shouldValidate: true });
  };

  const onSubmit = async (data: InquiryFormData) => {
    setIsSubmitting(true);
    try {
      const isNetlifyHost = window.location.hostname.endsWith(".netlify.app");
      const customEndpoint = import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined;

      if (isNetlifyHost && !customEndpoint) {
        const params = new URLSearchParams();
        params.append("form-name", "inquiry");
        params.append("bot-field", botField);
        params.append("organization", data.organization || "");
        params.append("name", data.name);
        params.append("email", data.email);
        params.append("phone", data.phone || "");
        params.append("inquiryType", inquiryTypeLabelMap[data.inquiryType]);
        params.append("programTitle", program?.title || "");
        params.append("instructorName", instructor?.name || "");
        params.append("subject", data.subject);
        params.append("message", data.message);

        const response = await fetch("/__forms.html", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
        });

        if (!response.ok) {
          throw new Error("문의 전송 중 오류가 발생했습니다.");
        }
      } else {
        const endpoint = customEndpoint || company.inquiry.endpoint;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `[${company.brandName} ${inquiryTypeLabelMap[data.inquiryType]}] ${data.subject}`,
            _template: "table",
            _captcha: "false",
            _honey: botField,
            기관_기업명: data.organization || "미입력",
            담당자명: data.name,
            email: data.email,
            연락처: data.phone || "미입력",
            사업영역: inquiryTypeLabelMap[data.inquiryType],
            희망프로그램: program?.title || "해당 없음",
            관련전문가: instructor?.name || "해당 없음",
            제목: data.subject,
            문의내용: data.message,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `문의 전송 중 오류가 발생했습니다. 이메일(${company.contact.email}) 또는 전화(${company.contact.phone})로 직접 연락해 주세요.`,
          );
        }
      }

      setIsSubmitted(true);
      toast({
        title: "문의가 성공적으로 접수되었습니다",
        description: "담당자가 확인 후 영업일 기준 빠르게 답변드리겠습니다.",
      });
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: "문의 전송 실패",
        description:
          error?.message ||
          `잠시 후 다시 시도하시거나 ${company.contact.email}로 직접 문의해 주세요.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card data-testid="inquiry-success">
        <CardContent className="p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">문의가 성공적으로 접수되었습니다</h3>
          <p className="text-muted-foreground mb-6">
            내용을 확인한 뒤 담당자가 빠르게 회신드리겠습니다.
          </p>
          <Button
            onClick={() => {
              form.reset();
              setIsSubmitted(false);
            }}
            variant="outline"
            data-testid="button-new-inquiry"
          >
            새 문의 작성하기
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="inquiry-form">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <Send className="w-5 h-5 mr-2 text-primary" />
          {program
            ? `${program.title} 문의`
            : instructor
              ? `${instructor.name} 문의`
              : "맞춤 제안 · 상담 문의서"}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form
            name="inquiry"
            method="POST"
            data-netlify="true"
            netlify-honeypot="bot-field"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <input type="hidden" name="form-name" value="inquiry" />
            <input type="hidden" name="inquiryType" value={inquiryTypeLabelMap[form.watch("inquiryType")]} />
            <input type="hidden" name="programTitle" value={program?.title || ""} />
            <input type="hidden" name="instructorName" value={instructor?.name || ""} />
            <p className="hidden" aria-hidden="true">
              <label>
                Don&apos;t fill this out:{" "}
                <input
                  name="bot-field"
                  value={botField}
                  onChange={(e) => setBotField(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="organization"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      기관 / 기업명 <span className="text-muted-foreground text-xs">(선택)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="예: ○○기업 HR팀 / ○○도서관 / ○○서점"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-organization"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="inquiryType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      문의 사업 영역 <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-inquiry-type">
                          <SelectValue placeholder="사업 영역 선택" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="hrd">기업교육 · HRD · 산업안전</SelectItem>
                        <SelectItem value="ax-consulting">경영 · 소상공인 · 서점 AX 컨설팅</SelectItem>
                        <SelectItem value="kgab-senior">시니어 평생교육 · K-GAB 자서전</SelectItem>
                        <SelectItem value="publishing-sw">출판 및 AI 교육·업무 SW 개발</SelectItem>
                        <SelectItem value="general">일반 문의</SelectItem>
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
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      성함 (담당자명) <span className="text-red-500">*</span>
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
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      연락처 <span className="text-muted-foreground text-xs">(선택)</span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="010-1234-5678"
                          autoComplete="tel"
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          data-testid="input-phone"
                          className="pr-10"
                        />
                        {phoneValidationState === "valid" && field.value && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                        )}
                        {phoneValidationState === "invalid" && field.value && (
                          <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    회신 받을 이메일 <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type="email"
                        placeholder="example@company.com"
                        autoComplete="email"
                        {...field}
                        data-testid="input-email"
                        className="pr-10"
                      />
                      {emailValidationState === "valid" && (
                        <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                      )}
                      {emailValidationState === "invalid" && (
                        <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    문의 제목 <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="예: 하반기 팀장 리더십 출강 제안 요청"
                      autoComplete="off"
                      {...field}
                      data-testid="input-subject"
                    />
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground">
                    {field.value ? `${field.value.length}/100` : "0/100"} 글자
                  </FormDescription>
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
                    상세 문의 내용 <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={
                        "교육·컨설팅·출판·SW 개발과 관련해 희망하시는 일정, 대상 인원, 요청 사항 등을 자유롭게 남겨주세요."
                      }
                      className="min-h-[140px] resize-y"
                      {...field}
                      data-testid="textarea-message"
                    />
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground flex justify-between">
                    <span>구체적으로 작성해 주실수록 정확한 제안서 회신이 가능합니다.</span>
                    <span>{field.value ? `${field.value.length}/2000` : "0/2000"} 글자</span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => form.reset()}
                data-testid="button-reset"
              >
                초기화
              </Button>
              <Button type="submit" disabled={isSubmitting} className="min-w-[130px]" data-testid="button-submit">
                {isSubmitting ? "전송 중..." : "문의 전송하기"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
