import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Send, CheckCircle, AlertCircle, Check } from "lucide-react";
import type { Instructor, Program } from "@/data";

// 전화번호 형식 검증 함수
const phoneRegex = /^010-?\d{3,4}-?\d{4}$/;
const formatPhoneNumber = (value: string) => {
  const numbers = value.replace(/[^\d]/g, "");

  if (numbers.length <= 3) return numbers;

  if (numbers.startsWith("010") && numbers.length <= 11) {
    if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  }

  return numbers;
};

const inquiryFormSchema = z.object({
  name: z
    .string()
    .min(1, "이름은 필수 입력 항목입니다")
    .min(2, "이름은 최소 2글자 이상 입력해주세요")
    .max(50, "이름은 50글자를 초과할 수 없습니다")
    .regex(/^[가-힣a-zA-Z\s]+$/, "이름은 한글, 영문, 공백만 입력 가능합니다"),
  email: z
    .string()
    .min(1, "이메일 주소는 필수 입력 항목입니다")
    .email("유효한 이메일 주소를 입력해주세요 (예: name@domain.com)"),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || phoneRegex.test(val.replace(/[^\d]/g, "")), {
      message: "올바른 휴대폰 번호를 입력해주세요 (예: 010-1234-5678)",
    }),
  inquiryType: z.enum(["general", "consultation", "reservation"]),
  subject: z
    .string()
    .min(1, "제목은 필수 입력 항목입니다")
    .min(5, "제목은 최소 5글자 이상 입력해주세요")
    .max(100, "제목은 100글자를 초과할 수 없습니다"),
  message: z
    .string()
    .min(1, "문의 내용은 필수 입력 항목입니다")
    .min(10, "문의 내용은 최소 10글자 이상 입력해주세요")
    .max(2000, "문의 내용은 2000글자를 초과할 수 없습니다"),
});

type InquiryFormData = z.infer<typeof inquiryFormSchema>;

interface InquiryFormProps {
  instructor?: Instructor;
  program?: Program;
  inquiryType?: "general" | "consultation" | "reservation";
  onSuccess?: () => void;
}

export default function InquiryForm({
  instructor,
  program,
  inquiryType = "general",
  onSuccess,
}: InquiryFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [botField, setBotField] = useState("");
  const [emailValidationState, setEmailValidationState] = useState<"idle" | "valid" | "invalid">("idle");
  const [phoneValidationState, setPhoneValidationState] = useState<"idle" | "valid" | "invalid">("idle");
  const { toast } = useToast();

  const getDefaultSubject = () => {
    if (program) {
      return `${program.title} 수강신청 문의`;
    }
    if (instructor) {
      return `${instructor.name} 강사님께 문의`;
    }
    return "";
  };

  const getDefaultMessage = () => {
    if (program) {
      return `안녕하세요. ${program.title} 과정에 대해 수강신청을 희망합니다.\n\n다음 정보를 알려주시면 감사하겠습니다:\n- 수강 일정\n- 등록 절차\n- 준비사항\n\n감사합니다.`;
    }
    if (instructor) {
      return `안녕하세요. ${instructor.name} 강사님의 강의에 관심이 있어 문의드립니다.\n\n자세한 상담을 부탁드립니다.\n\n감사합니다.`;
    }
    return "";
  };

  const form = useForm<InquiryFormData>({
    resolver: zodResolver(inquiryFormSchema),
    mode: "onChange",
    defaultValues: {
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

  const inquiryTypeLabelMap: Record<InquiryFormData["inquiryType"], string> = {
    general: "일반 문의",
    consultation: "무료 상담",
    reservation: "강의 예약",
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
        params.append("name", data.name);
        params.append("email", data.email);
        params.append("phone", data.phone || "");
        params.append("inquiryType", data.inquiryType);
        params.append("programTitle", program?.title || "");
        params.append("instructorName", instructor?.name || "");
        params.append("subject", data.subject);
        params.append("message", data.message);

        const response = await fetch("/__forms.html", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: params.toString(),
        });

        if (!response.ok) {
          throw new Error("문의 전송 중 오류가 발생했습니다.");
        }
      } else {
        const endpoint = customEndpoint || "https://formsubmit.co/ajax/sdhankr@gmail.com";
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `[이비씨에듀 ${inquiryTypeLabelMap[data.inquiryType]}] ${data.subject}`,
            _template: "table",
            _captcha: "false",
            _honey: botField,
            이름: data.name,
            email: data.email,
            연락처: data.phone || "미입력",
            문의유형: inquiryTypeLabelMap[data.inquiryType],
            희망과정: program?.title || "해당 없음",
            문의강사: instructor?.name || "해당 없음",
            제목: data.subject,
            문의내용: data.message,
          }),
        });

        if (!response.ok) {
          throw new Error("문의 전송 중 오류가 발생했습니다. 이메일(sdhankr@gmail.com)로 직접 문의해 주세요.");
        }
      }

      setIsSubmitted(true);
      toast({
        title: "문의가 성공적으로 전송되었습니다",
        description: "빠른 시일 내에 답변드리겠습니다.",
      });
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: "문의 전송 실패",
        description: error?.message || "잠시 후 다시 시도하거나 sdhankr@gmail.com으로 문의해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card className="max-w-md mx-auto" data-testid="inquiry-success">
        <CardContent className="p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">문의가 전송되었습니다</h3>
          <p className="text-muted-foreground mb-4">
            빠른 시일 내에 담당자가 연락드리겠습니다.
          </p>
          <Button
            onClick={() => {
              form.reset();
              setIsSubmitted(false);
            }}
            variant="outline"
            data-testid="button-new-inquiry"
          >
            새 문의 작성
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto" data-testid="inquiry-form">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Send className="w-5 h-5 mr-2" />
          {program
            ? `${program.title} 수강신청`
            : instructor
              ? `${instructor.name} 강사님께 문의하기`
              : inquiryType === "consultation"
                ? "무료 상담 신청"
                : inquiryType === "reservation"
                  ? "강의 예약 문의"
                  : "일반 문의"}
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
            className="space-y-6"
          >
            {/* Netlify Forms 필수 hidden 필드 및 스팸 방지 Honeypot */}
            <input type="hidden" name="form-name" value="inquiry" />
            <input type="hidden" name="inquiryType" value={form.watch("inquiryType")} />
            <input type="hidden" name="programTitle" value={program?.title || ""} />
            <input type="hidden" name="instructorName" value={instructor?.name || ""} />
            <p className="hidden" aria-hidden="true">
              <label>
                Don&apos;t fill this out if you&apos;re human:{" "}
                <input
                  name="bot-field"
                  value={botField}
                  onChange={(e) => setBotField(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      이름
                      <span className="text-red-500 font-medium" aria-label="필수 입력">
                        *
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="홍길동"
                        autoComplete="name"
                        {...field}
                        data-testid="input-name"
                        className={
                          form.formState.errors.name
                            ? "border-red-500 focus:border-red-500"
                            : ""
                        }
                      />
                    </FormControl>
                    <FormMessage className="text-red-600 text-sm flex items-center gap-1" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      이메일
                      <span className="text-red-500 font-medium" aria-label="필수 입력">
                        *
                      </span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="email"
                          placeholder="hongildong@email.com"
                          autoComplete="email"
                          {...field}
                          data-testid="input-email"
                          className={`pr-10 ${
                            emailValidationState === "valid"
                              ? "border-green-500 focus:border-green-500"
                              : emailValidationState === "invalid" ||
                                  form.formState.errors.email
                                ? "border-red-500 focus:border-red-500"
                                : ""
                          }`}
                        />
                        {emailValidationState === "valid" && (
                          <Check className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-500" />
                        )}
                        {emailValidationState === "invalid" && (
                          <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-red-500" />
                        )}
                      </div>
                    </FormControl>
                    <FormMessage className="text-red-600 text-sm flex items-center gap-1" />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      연락처
                      <span className="text-muted-foreground text-sm">(선택)</span>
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
                          className={`pr-10 ${
                            phoneValidationState === "valid"
                              ? "border-green-500 focus:border-green-500"
                              : phoneValidationState === "invalid" ||
                                  form.formState.errors.phone
                                ? "border-red-500 focus:border-red-500"
                                : ""
                          }`}
                        />
                        {phoneValidationState === "valid" && field.value && (
                          <Check className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-500" />
                        )}
                        {phoneValidationState === "invalid" && field.value && (
                          <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-red-500" />
                        )}
                      </div>
                    </FormControl>
                    <FormDescription className="text-sm text-muted-foreground">
                      010으로 시작하는 휴대폰 번호를 입력하세요.
                    </FormDescription>
                    <FormMessage className="text-red-600 text-sm flex items-center gap-1" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="inquiryType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>문의 유형</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-inquiry-type">
                          <SelectValue placeholder="문의 유형 선택" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="general">일반 문의</SelectItem>
                        <SelectItem value="consultation">무료 상담</SelectItem>
                        <SelectItem value="reservation">강의 예약</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    제목
                    <span className="text-red-500 font-medium" aria-label="필수 입력">
                      *
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="문의 제목을 구체적으로 입력해주세요"
                      autoComplete="off"
                      {...field}
                      data-testid="input-subject"
                      className={
                        form.formState.errors.subject
                          ? "border-red-500 focus:border-red-500"
                          : ""
                      }
                    />
                  </FormControl>
                  <FormDescription className="text-sm text-muted-foreground">
                    {field.value ? `${field.value.length}/100` : "0/100"} 글자
                  </FormDescription>
                  <FormMessage className="text-red-600 text-sm flex items-center gap-1" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    문의 내용
                    <span className="text-red-500 font-medium" aria-label="필수 입력">
                      *
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={
                        "궁금한 내용을 자세히 입력해주세요\n\n예시:\n- 문의하고 싶은 구체적인 내용\n- 희망하는 일정이나 조건\n- 추가로 알고 싶은 정보"
                      }
                      className={`min-h-[120px] resize-none ${
                        form.formState.errors.message
                          ? "border-red-500 focus:border-red-500"
                          : ""
                      }`}
                      {...field}
                      data-testid="textarea-message"
                    />
                  </FormControl>
                  <FormDescription className="text-sm text-muted-foreground flex justify-between">
                    <span>구체적으로 작성해주시면 더 정확한 답변을 드릴 수 있습니다.</span>
                    <span>{field.value ? `${field.value.length}/2000` : "0/2000"} 글자</span>
                  </FormDescription>
                  <FormMessage className="text-red-600 text-sm flex items-center gap-1" />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => form.reset()}
                data-testid="button-reset"
              >
                초기화
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-w-[100px]"
                data-testid="button-submit"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    전송 중...
                  </div>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    문의하기
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
