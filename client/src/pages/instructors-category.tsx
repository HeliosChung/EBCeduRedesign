import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  TrendingUp,
  BookHeart,
  Cpu,
  Users,
  BookOpen,
  Award,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  UserPlus,
} from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import {
  company,
  getInstructorsByCategory,
  type Instructor,
  type FocusTrackKey,
} from "@/data";

const categoryConfig = {
  all: {
    title: "전체 대표강사 · 검증 네트워크",
    description: "7대 영역 21점 자체 검증을 통과한 대표 강사진과 주력 분야별 맞춤 섭외 네트워크입니다",
    icon: Users,
    color: "bg-primary text-primary-foreground",
  },
  leadership: {
    title: "① 리더십 · 소통 강사진",
    description: "임원·팀장 코칭, 세대소통, 조직활성화, 비즈니스 협상 및 스피치 현역 전문가",
    icon: Briefcase,
    color: "bg-primary text-primary-foreground",
  },
  "hrd-job": {
    title: "② 직무 · HRD · 안전 강사진",
    description: "산업안전보건·중대재해, BEI 면접관·KPI, AI 결합 문제해결·보고서 및 법정의무 전문가",
    icon: ShieldCheck,
    color: "bg-indigo-600 text-white",
  },
  "ai-trend": {
    title: "③ AI · 경영트렌드 컨설팅단",
    description: "생성형 AI 실무, 기업·소상공인·지역 서점 AX, 경영전략·창의혁신 전문가",
    icon: TrendingUp,
    color: "bg-emerald-600 text-white",
  },
  special: {
    title: "특화 · K-GAB · 출판/SW",
    description: "지시적 자서전(K-GAB) 시니어 평생교육, POD 출판 및 AI 웹앱 개발 전문가",
    icon: BookHeart,
    color: "bg-amber-600 text-white",
  },
  hrd: {
    title: "기업교육 · HRD 교수진",
    description: "리더십, 조직활성화, 산업안전보건교육, HRD·직무 실무 전문가",
    icon: Briefcase,
    color: "bg-primary text-primary-foreground",
  },
  "ax-consulting": {
    title: "경영 · AX 컨설팅단",
    description: "중소기업 경영진단 및 소상공인·지역 서점 디지털 전환(AX) 전문가",
    icon: TrendingUp,
    color: "bg-emerald-600 text-white",
  },
  "kgab-senior": {
    title: "시니어 · K-GAB 강사단",
    description: "지시적 자서전(K-GAB) 교육 설계 및 시니어 평생교육 전문 강사진",
    icon: BookHeart,
    color: "bg-amber-600 text-white",
  },
  "publishing-sw": {
    title: "출판 · AI/SW 개발팀",
    description: "전문서적·POD 출판 기획 및 AI 교육·업무 자동화 소프트웨어 개발",
    icon: Cpu,
    color: "bg-purple-600 text-white",
  },
} as const;

const avatarGradients: Record<FocusTrackKey, string> = {
  leadership: "bg-gradient-to-br from-blue-600 to-blue-800 text-white",
  "hrd-job": "bg-gradient-to-br from-indigo-600 to-slate-800 text-white",
  "ai-trend": "bg-gradient-to-br from-emerald-600 to-teal-800 text-white",
  special: "bg-gradient-to-br from-amber-500 to-orange-700 text-white",
};

function ExpertCategoryCard({ instructor }: { instructor: Instructor }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const config = categoryConfig[instructor.focusTrack] || categoryConfig.leadership;
  const Icon = instructor.category === "publishing-sw" ? Cpu : config.icon;
  const isTier1 = instructor.tier === "tier1_verified";

  return (
    <Card
      className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
      data-testid={`card-instructor-${instructor.id}`}
    >
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge className={`${config.color} text-xs`} data-testid={`category-${instructor.id}`}>
            {instructor.focusTrackLabel}
          </Badge>
          {instructor.ebcVerified && (
            <Badge
              variant="outline"
              className="text-[11px] border-primary/40 text-primary bg-primary/5 inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" />
              {isTier1 ? "EBC-Match 검증 대표" : "검증 네트워크"}
            </Badge>
          )}
        </div>

        <div className="flex flex-col items-center text-center">
          <div
            className={`w-20 h-20 rounded-2xl ${avatarGradients[instructor.focusTrack]} flex items-center justify-center shadow-md mb-4`}
          >
            {isTier1 ? (
              <span className="text-2xl font-bold">{instructor.monogram}</span>
            ) : (
              <Icon className="w-9 h-9" />
            )}
          </div>

          <h3 className="text-xl font-bold text-foreground mb-1" data-testid={`name-${instructor.id}`}>
            {instructor.name}
          </h3>
          <p className="text-sm text-muted-foreground" data-testid={`title-${instructor.id}`}>
            {instructor.title}
          </p>
        </div>
      </CardHeader>

      <CardContent className="pt-0 flex flex-col flex-1">
        <div className="space-y-4 flex-1">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center">
              <Award className="w-4 h-4 mr-1 text-primary" />
              핵심 역량
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {instructor.skills.map((skill, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="text-xs"
                  data-testid={`skill-${instructor.id}-${index}`}
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center">
              <BookOpen className="w-4 h-4 mr-1 text-primary" />
              주요 경력 · 강점
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {instructor.experience.map((exp, index) => (
                <li key={index} data-testid={`experience-${instructor.id}-${index}`}>
                  • {exp}
                </li>
              ))}
            </ul>
          </div>

          <div
            id={`instructor-details-${instructor.id}`}
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isExpanded ? "max-h-96 opacity-100 pt-3 border-t border-border" : "max-h-0 opacity-0"
            }`}
            aria-hidden={!isExpanded}
          >
            {instructor.education.length > 0 && (
              <div className="mb-3">
                <h5 className="text-xs font-semibold text-foreground mb-1 flex items-center">
                  <GraduationCap className="w-3.5 h-3.5 mr-1" />
                  학력 · 전문 배경
                </h5>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {instructor.education.map((edu, index) => (
                    <li key={index}>• {edu}</li>
                  ))}
                </ul>
              </div>
            )}
            {instructor.specializations.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {instructor.specializations.map((spec, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-0.5 bg-muted rounded text-muted-foreground"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto pt-4 space-y-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full text-sm hover:bg-muted min-h-[38px]"
            data-testid={`button-toggle-${instructor.id}`}
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <>
                간략히 보기 <ChevronUp className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                상세 배경 보기 <ChevronDown className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="min-h-[40px]" data-testid={`button-detail-${instructor.id}`} asChild>
              <Link to={`/instructor/${instructor.id}`}>전체 소개</Link>
            </Button>
            <Button className="min-h-[40px]" asChild>
              <Link to={`/inquiry?instructorId=${instructor.id}&type=${instructor.category}`}>
                {isTier1 ? "출강 문의" : "맞춤 섭외"}
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InstructorsCategory() {
  const [matchCategory, params] = useRoute("/instructors/:category");
  const rawCategory = matchCategory ? params?.category?.toLowerCase() : "all";
  const isValidCategory = Boolean(rawCategory && rawCategory in categoryConfig);
  const categoryKey = (isValidCategory ? rawCategory : "all") as keyof typeof categoryConfig;
  const config = categoryConfig[categoryKey];

  useDocumentHead({
    title: `${config.title} | ${company.brandName}`,
    description: `${config.description} - ${company.brandName}`,
  });

  if (!isValidCategory) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-16 text-center">
          <div className="mb-6 flex justify-center">
            <PageUtilityLinks />
          </div>
          <p className="text-lg text-muted-foreground mb-6" data-testid="invalid-category">
            요청하신 전문가 카테고리를 찾을 수 없습니다.
          </p>
          <Button asChild>
            <Link to="/instructors">전체 강사진 보기</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const list = getInstructorsByCategory(categoryKey);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Page Hero */}
      <div className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <div
              className={`w-16 h-16 rounded-2xl ${config.color} flex items-center justify-center flex-shrink-0`}
            >
              <config.icon className="w-8 h-8" />
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                {config.title}
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground">{config.description}</p>
            </div>
          </div>

          {/* Quick Track Switch */}
          <div className="flex flex-wrap justify-center gap-2">
            {(["all", "leadership", "hrd-job", "ai-trend", "special"] as const).map((key) => (
              <Button
                key={key}
                variant={categoryKey === key ? "default" : "outline"}
                size="sm"
                asChild
              >
                <Link to={key === "all" ? "/instructors" : `/instructors/${key}`}>
                  {categoryConfig[key].title}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="instructors-grid">
          {list.map((instructor) => (
            <ExpertCategoryCard key={instructor.id} instructor={instructor} />
          ))}
        </div>
      </main>

      {/* CTA */}
      <div className="bg-muted/30 py-14">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            우리 조직에 딱 맞는 강사·컨설턴트 매칭이 필요하신가요?
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-6">
            교육 주제, 대상, 일정만 알려주시면 24시간 내 검증된 현역 강사 2~3인을 맞춤 추천해 드립니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" asChild data-testid="button-inquiry">
              <Link to="/inquiry">24시간 맞춤 강사 섭외 문의</Link>
            </Button>
            <Button variant="outline" size="lg" asChild data-testid="button-partner">
              <Link to="/inquiry?type=partner">
                <UserPlus className="w-4 h-4 mr-2" />
                파트너 강사 등록 · 프로필 업데이트
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
