import { useLocation } from "wouter";
import { useDocumentHead } from "@/hooks/use-document-head";
import InquiryForm from "@/components/inquiry-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function Inquiry() {
  const [, setLocation] = useLocation();
  
  useDocumentHead({
    title: "문의하기 | 이비씨에듀",
    description: "전문 교육과 강사진에 대한 문의사항을 남겨주시면 빠르게 답변드리겠습니다."
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-muted/30 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/")}
            className="mb-4"
            data-testid="button-back-home"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            홈으로 돌아가기
          </Button>
          
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              문의하기
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              궁금한 사항이나 상담 요청이 있으시면 언제든지 문의해주세요. 
              전문 상담원이 빠르게 답변드리겠습니다.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <InquiryForm 
          inquiryType="general" 
          onSuccess={() => {
            setTimeout(() => setLocation("/"), 3000);
          }}
        />
      </div>
    </div>
  );
}