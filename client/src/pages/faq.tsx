import { useDocumentHead } from "@/hooks/use-document-head";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Phone, Mail, Clock } from "lucide-react";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";

const faqData = [
  {
    category: "수강 신청 및 과정",
    items: [
      {
        question: "수강 신청은 어떻게 하나요?",
        answer: "홈페이지 상단의 '수강신청' 버튼을 클릭하거나, 원하는 과정에서 '수강신청' 버튼을 눌러 신청서를 작성해주시면 됩니다. 담당자가 24시간 내에 연락드립니다."
      },
      {
        question: "강의는 온라인과 오프라인 중 어떤 방식으로 진행되나요?",
        answer: "과정에 따라 다릅니다. 대부분의 과정은 온라인과 오프라인 모두 제공되며, 수강생의 선호에 따라 선택할 수 있습니다. 각 과정 상세페이지에서 확인 가능합니다."
      },
      {
        question: "수강료 결제 방법은 어떻게 되나요?",
        answer: "신용카드, 계좌이체, 무통장입금이 가능합니다. 분할결제도 지원하며, 기업 교육의 경우 별도 견적을 제공해드립니다."
      },
      {
        question: "강의 시작 전 취소나 환불이 가능한가요?",
        answer: "강의 시작 7일 전까지는 100% 환불이 가능합니다. 그 이후에는 환불 규정에 따라 차등 적용되며, 자세한 내용은 고객센터로 문의해주세요."
      }
    ]
  },
  {
    category: "강사 및 교육 내용",
    items: [
      {
        question: "강사진의 경력과 자격은 어떻게 되나요?",
        answer: "모든 강사는 해당 분야에서 5년 이상의 실무 경험을 보유하고 있으며, 대기업이나 유명 스타트업에서의 실무 경험이 있습니다. 강사 프로필에서 자세한 경력을 확인할 수 있습니다."
      },
      {
        question: "실습 위주의 수업인가요?",
        answer: "네, 이론보다는 실무 중심의 교육을 지향합니다. 실제 프로젝트를 기반으로 한 실습과 포트폴리오 제작에 중점을 둡니다."
      },
      {
        question: "수료증이나 자격증을 받을 수 있나요?",
        answer: "모든 과정 수료 시 수료증을 발급해드립니다. 일부 과정은 관련 자격증 취득을 도와드리며, 자격증 시험 접수도 지원합니다."
      }
    ]
  },
  {
    category: "기술 지원 및 기타",
    items: [
      {
        question: "온라인 수업 참여를 위한 기술적 요구사항은 무엇인가요?",
        answer: "안정적인 인터넷 연결과 웹캠, 마이크가 필요합니다. Windows 10 이상 또는 macOS 10.14 이상을 권장합니다. 자세한 기술 요구사항은 수강 안내서에서 확인할 수 있습니다."
      },
      {
        question: "수업을 놓쳤을 때 보충 수업이 있나요?",
        answer: "모든 수업은 녹화되어 복습용으로 제공됩니다. 또한 개별 보충 수업이나 1:1 멘토링도 별도로 신청 가능합니다."
      },
      {
        question: "취업 지원 서비스가 있나요?",
        answer: "네, 포트폴리오 첨삭, 면접 준비, 이력서 작성 지도 등 종합적인 취업 지원 서비스를 제공합니다. 또한 협력 기업들의 채용 정보도 우선적으로 안내해드립니다."
      },
      {
        question: "기업 교육도 진행하나요?",
        answer: "기업 맞춤형 교육 과정을 제공합니다. 기업의 니즈에 맞춘 커리큘럼 설계와 강사 파견이 가능하며, 별도 상담을 통해 진행됩니다."
      }
    ]
  }
];

export default function FAQ() {
  useDocumentHead({
    title: "자주 묻는 질문 | 이비씨에듀",
    description: "이비씨에듀에 대한 자주 묻는 질문과 답변을 확인하세요. 수강신청, 강사진, 교육과정에 대한 모든 궁금증을 해결해드립니다."
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      {/* Header */}
      <div className="bg-muted/30 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              자주 묻는 질문
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              궁금한 사항이나 문의사항을 빠르게 찾아보세요.<br />
              아래에서 답변을 찾을 수 없다면 언제든지 문의해주세요.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-8">
          {faqData.map((category, categoryIndex) => (
            <Card key={categoryIndex} className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl text-primary">
                  {category.category}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  {category.items.map((item, itemIndex) => (
                    <AccordionItem 
                      key={itemIndex} 
                      value={`${categoryIndex}-${itemIndex}`}
                      data-testid={`faq-item-${categoryIndex}-${itemIndex}`}
                    >
                      <AccordionTrigger className="text-left hover:text-primary transition-colors">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Section */}
        <Card className="mt-12 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              추가 문의가 있으신가요?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium">전화 문의</div>
                  <div>02-6263-0487</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium">이메일 문의</div>
                  <div>sdhankr@gmail.com</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium">운영 시간</div>
                  <div>평일 09:00 - 18:00</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}