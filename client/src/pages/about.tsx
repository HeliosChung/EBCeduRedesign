import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Target,
  Award,
  Sparkles,
  Globe,
  Quote,
  Building2,
  Calendar,
  MapPin,
  Phone,
  Mail,
  FileText,
  CheckCircle2,
} from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import KgabAutobiographySection from "@/components/kgab-autobiography-section";
import { useDocumentHead } from "@/hooks/use-document-head";
import { company, historyMilestones, clientRecords, businessPillars } from "@/data";

const coreValues = [
  {
    icon: Target,
    title: "성과중심",
    titleEn: "Performance",
    description:
      "단순한 지식 전달을 넘어, 교육과 컨설팅이 조직과 개인의 실질적인 행동 변화와 현업 성과로 이어지도록 설계합니다.",
    descriptionEn:
      "Going beyond knowledge transfer, we design every program and consulting engagement to deliver measurable workplace performance.",
  },
  {
    icon: Award,
    title: "전문화",
    titleEn: "Specialization",
    description:
      "HRD·산업안전, 경영·소상공인 AX, 시니어 K-GAB 평생교육, 출판·AI SW 각 영역의 검증된 전문가들이 깊이 있는 솔루션을 제공합니다.",
    descriptionEn:
      "Verified specialists across HRD, industrial safety, SMB AX consulting, senior K-GAB education, and AI/SW solutions deliver deep expertise.",
  },
  {
    icon: Sparkles,
    title: "차별화",
    titleEn: "Difference",
    description:
      "획일적인 기성 과정이 아닌, 고객사의 업종·대상·현장 이슈에 맞춘 커리큘럼과 자체 개발 교재·디지털 도구로 차별화된 가치를 만듭니다.",
    descriptionEn:
      "Rather than one-size-fits-all courses, we create distinct value with custom curricula, proprietary textbooks, and tailored digital tools.",
  },
  {
    icon: Globe,
    title: "세계화 · 미래지향",
    titleEn: "Globalization",
    description:
      "1997년 글로벌 벤치마킹과 해외 선진 교육 방법론 도입에서 출발한 개방적 시각으로, AI 시대에 부합하는 최신 교육·업무 혁신을 선도합니다.",
    descriptionEn:
      "Rooted in global benchmarking since 1997, we connect international best practices with AI-era educational and business innovation.",
  },
];

export default function AboutPage() {
  const [language, setLanguage] = useState<"ko" | "en">("ko");

  useDocumentHead({
    title: `회사소개 | ${company.brandName}`,
    description: `${company.heritageLabel} · ${company.openedDateLabel} 개업. ${company.tagline} ${company.brandName}의 인사말, 연혁, 핵심가치 및 사업자 정보를 소개합니다.`,
  });

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <PageUtilityLinks />
        </div>

        {/* 헤더 + 한/영 토글 */}
        <div className="text-center mb-12">
          <div className="flex flex-wrap justify-center items-center gap-4 mb-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
              {language === "ko" ? "회사소개" : `About ${company.brandNameEn}`}
            </h1>
            <div className="flex gap-2">
              <Button
                variant={language === "ko" ? "default" : "outline"}
                size="sm"
                onClick={() => setLanguage("ko")}
                data-testid="button-language-ko"
              >
                한국어
              </Button>
              <Button
                variant={language === "en" ? "default" : "outline"}
                size="sm"
                onClick={() => setLanguage("en")}
                data-testid="button-language-en"
              >
                English
              </Button>
            </div>
          </div>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {language === "ko"
              ? `${company.brandName}는 ${company.heritageLabel}의 성과지향 HRD 철학을 계승하여, 기업교육·AX 컨설팅·시니어 K-GAB 평생교육·출판 및 AI·SW 개발을 아우르는 전문 기업입니다.`
              : `${company.brandNameEn} builds upon EBC's performance-oriented HRD heritage since ${company.heritageYear}, delivering corporate training, SMB & bookstore AX consulting, K-GAB senior lifelong education, publishing, and AI/SW solutions.`}
          </p>
        </div>

        {/* 대표 인사말 */}
        <Card className="mb-12" data-testid="ceo-message-section">
          <CardContent className="p-6 sm:p-8 lg:p-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Quote className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {language === "ko" ? `${company.representativeTitle} 인사말` : "Message from the Leadership"}
                </h2>
                <p className="text-muted-foreground">
                  {language === "ko"
                    ? `${company.brandName} ${company.representativeTitle} ${company.representativeName}`
                    : `${company.representativeTitleEn} ${company.representativeNameEn}, ${company.brandNameEn}`}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-base sm:text-lg leading-relaxed text-foreground/90">
              {language === "ko" ? (
                <>
                  <p>
                    안녕하십니까? {company.brandName} {company.representativeTitle}{" "}
                    <strong>{company.representativeName}</strong>입니다.
                  </p>
                  <p>
                    {company.brandName}는 1997년 EBC(Executive Business Consulting) 출범 이래
                    <strong> 성과지향적인 교육훈련과 실전 컨설팅의 책임</strong>을 다하기 위해
                    걸어왔습니다. 삼성그룹, 금융권, 교보문고, KOTRA 등 국내 대표 기업과 기관에서
                    검증된 교육·역량평가 노하우는 오늘날 {company.brandName}의 가장 단단한 뿌리입니다.
                  </p>
                  <p>
                    기업의 성과 향상은 조직 구성원의 변화된 의식, 태도, 그리고 시대에 맞는 역량에서
                    비롯됩니다. 저희는 <strong>성과중심(Performance) · 전문화(Specialization) ·
                    차별화(Difference) · 세계화(Globalization)</strong>의 4대 가치를 바탕으로,
                    전통적인 기업교육·HRD와 산업안전보건교육을 넘어 소상공인·지역 서점의 AI 디지털
                    전환(AX) 컨설팅, 초고령사회를 위한 시니어 평생교육(K-GAB 지시적 자서전),
                    그리고 전문서적 출판 및 AI 교육·업무 SW 개발로 영역을 확장해 나가고 있습니다.
                  </p>
                  <p>
                    현장의 고민을 가장 가까이에서 듣고, 실질적인 결과물로 보답하는 든든한 파트너가
                    되겠습니다. 성과와 변화를 진정으로 원하시는 기업·기관·개인 곁에{" "}
                    {company.brandName}가 늘 함께하겠습니다. 감사합니다.
                  </p>
                  <div className="pt-4">
                    <p className="text-right font-semibold text-foreground">
                      {company.brandName} {company.representativeTitle}{" "}
                      <span className="text-primary">{company.representativeName}</span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Greetings. I am <strong>{company.representativeNameEn}</strong>,{" "}
                    {company.representativeTitleEn} of {company.brandNameEn}.
                  </p>
                  <p>
                    Since the launch of EBC (Executive Business Consulting) in{" "}
                    {company.heritageYear}, we have remained committed to{" "}
                    <strong>performance-driven corporate education and practical consulting</strong>.
                    Our track record across leading enterprises, financial institutions, and public
                    organizations forms the solid foundation of {company.brandNameEn} today.
                  </p>
                  <p>
                    Guided by our four core values —{" "}
                    <strong>Performance, Specialization, Difference, and Globalization</strong> — we
                    now unite four core pillars: Corporate HRD &amp; Industrial Safety Training,
                    Management &amp; Local Bookstore AX Consulting, Senior Lifelong Education
                    (K-GAB Guided Autobiography), and Specialized Publishing &amp; AI/SW Development.
                  </p>
                  <p>
                    We promise to stand beside every organization and individual seeking meaningful
                    growth, delivering tailored solutions backed by real field results. Thank you.
                  </p>
                  <div className="pt-4">
                    <p className="text-right font-semibold text-foreground">
                      {company.representativeTitleEn} of {company.brandNameEn},{" "}
                      <span className="text-primary">{company.representativeNameEn}</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* EBC 4대 핵심가치 */}
        <div className="mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8" data-testid="core-values-title">
            {language === "ko" ? "이비씨에듀 4대 핵심가치" : "Our Four Core Values"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreValues.map((value, index) => {
              const IconComponent = value.icon;
              return (
                <Card
                  key={index}
                  className="hover:shadow-md transition-shadow"
                  data-testid={`value-card-${index}`}
                >
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg text-foreground mb-1">
                      {language === "ko" ? value.title : value.titleEn}
                    </h3>
                    <Badge variant="secondary" className="text-xs mb-3">
                      {language === "ko" ? value.titleEn : value.title}
                    </Badge>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {language === "ko" ? value.description : value.descriptionEn}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <Separator className="my-12" />

        {/* 연혁 (1997 EBC 출범 / 2015 이비씨에듀 개업 ~ 현재) */}
        <div className="mb-12" data-testid="history-section">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              {language === "ko" ? "주요 연혁" : "History & Milestones"}
            </h2>
            <p className="text-muted-foreground">
              {language === "ko"
                ? `${company.heritageLabel} · ${company.openedDateLabel} ${company.brandName} 개업`
                : `EBC Heritage since ${company.heritageYear} · EBC Edu established ${company.openedDate}`}
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {historyMilestones.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <Badge variant="outline" className="font-semibold text-primary border-primary/40">
                      {item.period}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-3">
                    {language === "ko" ? item.title : item.titleEn}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {(language === "ko" ? item.details : item.detailsEn).map((line, i) => (
                      <li key={i} className="flex items-start">
                        <CheckCircle2 className="w-4 h-4 text-primary mr-2 mt-0.5 flex-shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Separator className="my-12" />

        {/* 특화 직영 프로그램 · 정승일 박사 K-GAB AI 자서전 쓰기 과정 */}
        <div className="mb-12">
          <KgabAutobiographySection embedded />
        </div>

        <Separator className="my-12" />

        {/* 주요 고객사 수행 실적 요약 */}
        <div className="mb-12" data-testid="about-clients-section">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-8">
            {language === "ko" ? "주요 고객사 및 수행 실적" : "Key Clients & Track Record"}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {clientRecords.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-5">
                  <Badge variant="secondary" className="text-xs mb-2">
                    {c.sector}
                  </Badge>
                  <div className="font-bold text-foreground mb-1">{c.clientName}</div>
                  <div className="text-xs text-primary font-medium">{c.projectTitle}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Separator className="my-12" />

        {/* 공식 사업자 정보 & 사업 영역 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <Card data-testid="company-info-section">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4 text-foreground flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                {language === "ko" ? "사업자 정보" : "Business Information"}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2">
                  <span className="text-muted-foreground">
                    {language === "ko" ? "상호" : "Company Name"}
                  </span>
                  <span className="font-semibold text-right">
                    {language === "ko"
                      ? `${company.legalName} (${company.businessTypeLabel})`
                      : `${company.legalNameEn} (${company.businessTypeLabelEn})`}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2">
                  <span className="text-muted-foreground">
                    {language === "ko" ? company.representativeTitle : company.representativeTitleEn}
                  </span>
                  <span className="font-semibold">
                    {language === "ko" ? company.representativeName : company.representativeNameEn}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {language === "ko" ? "사업자등록번호" : "Business Reg. No."}
                  </span>
                  <span className="font-semibold">{company.businessRegistrationNumber}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2">
                  <span className="text-muted-foreground">
                    {language === "ko" ? "출범 / 개업일" : "Heritage / Established"}
                  </span>
                  <span className="font-semibold text-right">
                    {language === "ko"
                      ? `${company.heritageYear}년 EBC 출범 / ${company.openedDateLabel} 개업`
                      : `EBC ${company.heritageYear} / Est. ${company.openedDate}`}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    {language === "ko" ? "대표전화 · FAX" : "Tel / Fax"}
                  </span>
                  <span className="font-semibold">{company.contact.phone}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    {language === "ko" ? "이메일" : "Email"}
                  </span>
                  <span className="font-semibold">{company.contact.email}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground flex items-center gap-1 flex-shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                    {language === "ko" ? "소재지" : "Address"}
                  </span>
                  <span className="font-medium text-right">
                    {language === "ko" ? company.address : company.addressEn}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="business-scope-section">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4 text-foreground flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                {language === "ko" ? "등록 사업 종목 및 4대 핵심 사업" : "Registered Scope & Core Pillars"}
              </h3>
              <div className="space-y-4 text-sm">
                <div>
                  <div className="font-semibold text-foreground mb-2">
                    {language === "ko" ? "사업자등록 업태 · 종목" : "Registered Business Scope"}
                  </div>
                  <ul className="space-y-1.5 text-muted-foreground">
                    {company.businessScopes.map((scope, idx) => (
                      <li key={idx} className="flex items-start">
                        <Badge variant="outline" className="mr-2 text-[11px] flex-shrink-0">
                          {scope.type}
                        </Badge>
                        <span>{scope.item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator />

                <div>
                  <div className="font-semibold text-foreground mb-2">
                    {language === "ko" ? "4대 핵심 사업 축" : "Four Core Pillars"}
                  </div>
                  <ul className="space-y-1.5 text-muted-foreground">
                    {businessPillars.map((pillar) => (
                      <li key={pillar.id} className="flex items-start">
                        <span className="font-bold text-primary mr-2">{pillar.order}.</span>
                        <span>
                          <strong className="text-foreground">{pillar.title}</strong> — {pillar.subtitle}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
