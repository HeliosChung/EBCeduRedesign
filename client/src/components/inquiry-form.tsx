import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertInquirySchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Send, CheckCircle } from "lucide-react";
import type { InsertInquiry, Instructor, Program } from "@shared/schema";

const inquiryFormSchema = insertInquirySchema.extend({
  email: z.string().email("올바른 이메일 주소를 입력해주세요"),
  name: z.string().min(2, "이름은 최소 2글자 이상 입력해주세요"),
  subject: z.string().min(5, "제목은 최소 5글자 이상 입력해주세요"),
  message: z.string().min(10, "내용은 최소 10글자 이상 입력해주세요"),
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
  onSuccess 
}: InquiryFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  // Generate default subject and message based on context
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
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: getDefaultSubject(),
      message: getDefaultMessage(),
      instructorId: instructor?.id || program?.instructorId || null,
      inquiryType: inquiryType,
    },
  });

  const createInquiryMutation = useMutation({
    mutationFn: async (data: InsertInquiry) => {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create inquiry");
      }
      
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries"] });
      toast({
        title: "문의가 성공적으로 전송되었습니다",
        description: "빠른 시일 내에 답변드리겠습니다.",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "문의 전송 실패",
        description: error.message || "잠시 후 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InquiryFormData) => {
    createInquiryMutation.mutate(data);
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
            onClick={() => setIsSubmitted(false)}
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
                : "일반 문의"
          }
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이름 *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="홍길동" 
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이메일 *</FormLabel>
                    <FormControl>
                      <Input 
                        type="email"
                        placeholder="hongildong@email.com" 
                        {...field} 
                        data-testid="input-email"
                      />
                    </FormControl>
                    <FormMessage />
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
                    <FormLabel>연락처</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="010-1234-5678" 
                        {...field} 
                        value={field.value || ""}
                        data-testid="input-phone"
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
                    <FormLabel>문의 유형</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                  <FormLabel>제목 *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="문의 제목을 입력해주세요" 
                      {...field} 
                      data-testid="input-subject"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>내용 *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="궁금한 내용을 자세히 입력해주세요"
                      className="min-h-[120px]"
                      {...field} 
                      data-testid="textarea-message"
                    />
                  </FormControl>
                  <FormMessage />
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
                disabled={createInquiryMutation.isPending}
                className="min-w-[100px]"
                data-testid="button-submit"
              >
                {createInquiryMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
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