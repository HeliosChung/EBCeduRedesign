import { useDocumentHead } from "@/hooks/use-document-head";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Phone, Mail, Clock } from "lucide-react";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import { company } from "@/data";

const faqData = [
  {
    category: "기업교육 · HRD · 산업안전보건교육",
    items: [
      {
        question: "기업·기관 맞춤형 출강 및 강사 매칭은 어떻게 진행되나요?",
        answer:
          "문의 페이지나 대표전화로 대상 직급, 인원, 교육 주제, 희망 일정을 알려주시면 사전 니즈 진단 후 최적의 커리큘럼과 검증된 전문 강사 프로필·견적서를 제안해 드립니다.",
      },
      {
        question: "산업안전보건교육도 현장 맞춤형으로 진행 가능한가요?",
        answer:
          "네. 관리감독자 및 근로자 대상 법정·현장 안전보건교육을 업종별 사고 사례, 위험성 평가 이해, 작업 전 안전점검(TBM) 소통 중심으로 실효성 있게 구성해 출강합니다.",
      },
      {
        question: "사전 진단이나 역량평가(Assessment Center) 컨설팅도 의뢰할 수 있나요?",
        answer:
          "가능합니다. 교보문고 임원 평가센터 및 KOTRA 아카데미 표준화 수행 경험을 바탕으로 조직 역량모델링, 진단 도구 설계, 육성체계 수립까지 프로젝트 단위로 지원합니다.",
      },
    ],
  },
  {
    category: "경영 · 소상공인 · 지역 서점 AX 컨설팅",
    items: [
      {
        question: "IT 지식이 부족한 소상공인·지역 서점도 AX(디지털 전환) 컨설팅을 받을 수 있나요?",
        answer:
          "물론입니다. 복잡한 전문 용어 없이 현장에서 바로 활용할 수 있는 생성형 AI 홍보 콘텐츠 제작, 고객관리(CRM), 업무 자동화 워크플로우를 1:1 눈높이에 맞춰 구축해 드립니다.",
      },
      {
        question: "컨설팅은 단기 진단과 장기 프로젝트 모두 가능한가요?",
        answer:
          "1회 현황 진단·실무 코칭부터 4~8주 밀착 실행 컨설팅까지 사업장 규모와 예산에 맞춰 유연하게 설계합니다.",
      },
    ],
  },
  {
    category: "시니어 평생교육(K-GAB) · 출판 · AI/SW 개발",
    items: [
      {
        question: "공공도서관·노인복지관 등에서 K-GAB AI 자서전 수업을 개설하고 싶습니다.",
        answer:
          "지자체·도서관·복지관·평생학습관 대상 10주 정규 과정(주 1회 120분) 또는 특강 형태로 출강합니다. 스마트폰 음성 구술과 AI 필사 지원으로 글쓰기 부담을 낮추고, 수료생 전원 실물 종이책(POD) 발간과 출판기념회까지 연계할 수 있습니다.",
      },
      {
        question: "기관 교재 출판(POD)이나 맞춤형 AI 웹앱·업무 SW 개발도 의뢰할 수 있나요?",
        answer:
          "네. 이비씨에듀는 출판 및 소프트웨어 개발·시스템 구축 업종을 정식 등록해 운영 중입니다. 소량 POD 단행본·교재 제작부터 AI 기반 교육 웹앱, 업무 자동화 도구 구축까지 원스톱으로 지원합니다.",
      },
    ],
  },
  {
    category: "견적 · 계약 · 세금계산서 안내",
    items: [
      {
        question: "전자세금계산서 발행 및 공공기관 계약 서류 구비가 가능한가요?",
        answer: `네. ${company.legalName}는 ${company.businessTypeLabel}(사업자등록번호 ${company.businessRegistrationNumber})로서 전자세금계산서 정식 발행과 사업자등록증·통장사본·제안서·결과보고서 등 기업·공공기관 행정 서류를 완비해 제공합니다.`,
      },
      {
        question: "빠른 상담은 어디로 연락하면 되나요?",
        answer: `대표전화·팩스 ${company.contact.phone} 또는 이메일 ${company.contact.email}로 연락 주시거나, 홈페이지 [문의] 페이지를 이용해 주시면 영업일 기준 빠르게 회신드립니다.`,
      },
    ],
  },
];

export default function FAQ() {
  useDocumentHead({
    title: `자주 묻는 질문 | ${company.brandName}`,
    description: `${company.brandName}의 기업교육·HRD, 경영·AX 컨설팅, K-GAB 시니어 교육, 출판·AI SW 개발 및 세금계산서 안내 FAQ입니다.`,
  });

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      <div className="bg-muted/30 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">자주 묻는 질문</h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              기업교육·컨설팅·K-GAB·출판 및 AI/SW 개발 의뢰와 관련해 자주 문의하시는 내용을
              정리했습니다.
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <div className="space-y-8">
          {faqData.map((category, categoryIndex) => (
            <Card key={categoryIndex} className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl text-primary">{category.category}</CardTitle>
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

        <Card className="mt-12 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              추가 문의가 있으신가요?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <div className="font-medium text-foreground">대표전화 · FAX</div>
                  <a href={`tel:${company.contact.phone}`} className="hover:underline">
                    {company.contact.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <div className="font-medium text-foreground">이메일 문의</div>
                  <a href={`mailto:${company.contact.email}`} className="hover:underline">
                    {company.contact.email}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <div className="font-medium text-foreground">운영 시간</div>
                  <div>{company.contact.hours}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
