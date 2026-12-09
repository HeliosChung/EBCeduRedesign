import { useState } from "react";
import {
  Briefcase,
  TrendingUp,
  BookHeart,
  Brain,
  Cpu,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  ShieldCheck,
  UserPlus,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import {
  instructors as instructorList,
  focusTracks,
  getProgramsByIds,
  type Instructor,
  type FocusTrackKey,
} from "@/data";

const trackVisuals: Record<
  FocusTrackKey,
  { badgeBg: string; avatarBg: string; titleColor: string; buttonClass: string; icon: typeof Briefcase }
> = {
  leadership: {
    badgeBg: "bg-primary/10 text-primary",
    avatarBg: "bg-gradient-to-br from-blue-600 to-blue-800 text-white",
    titleColor: "text-primary",
    buttonClass: "border-primary text-primary hover:bg-primary hover:text-primary-foreground",
    icon: Briefcase,
  },
  "hrd-job": {
    badgeBg: "bg-indigo-100 text-indigo-800",
    avatarBg: "bg-gradient-to-br from-indigo-600 to-slate-800 text-white",
    titleColor: "text-indigo-700",
    buttonClass: "border-indigo-600 text-indigo-700 hover:bg-indigo-600 hover:text-white",
    icon: ShieldCheck,
  },
  "ai-trend": {
    badgeBg: "bg-emerald-100 text-emerald-800",
    avatarBg: "bg-gradient-to-br from-emerald-600 to-teal-800 text-white",
    titleColor: "text-emerald-700",
    buttonClass: "border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white",
    icon: TrendingUp,
  },
  special: {
    badgeBg: "bg-amber-100 text-amber-900",
    avatarBg: "bg-gradient-to-br from-amber-500 to-orange-700 text-white",
    titleColor: "text-amber-700",
    buttonClass: "border-amber-600 text-amber-700 hover:bg-amber-600 hover:text-white",
    icon: BookHeart,
  },
};

function ExpertCard({ instructor }: { instructor: Instructor }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const style = trackVisuals[instructor.focusTrack] || trackVisuals.leadership;
  const Icon =
    instructor.id === "network-neuroscience"
      ? Brain
      : instructor.category === "publishing-sw"
        ? Cpu
        : style.icon;
  const isTier1 = instructor.tier === "tier1_verified";
  const linkedPrograms = getProgramsByIds(instructor.programIds).slice(0, 2);

  return (
    <Card
      className="instructor-card bg-card rounded-xl border border-border transition-all duration-300 hover:shadow-lg flex flex-col"
      data-testid={`card-instructor-${instructor.id}`}
    >
      <CardContent className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-4">
          <Badge variant="secondary" className={`text-xs ${style.badgeBg}`}>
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

        <div className="flex flex-col items-center text-center mb-4">
          <div
            className={`w-20 h-20 rounded-2xl ${style.avatarBg} flex items-center justify-center shadow-md mb-4`}
            data-testid={`avatar-instructor-${instructor.id}`}
          >
            {isTier1 ? (
              <span className="text-2xl font-bold tracking-tight">{instructor.monogram}</span>
            ) : (
              <Icon className="w-9 h-9" />
            )}
          </div>

          <h4
            className="text-xl font-bold text-card-foreground mb-1"
            data-testid={`text-name-${instructor.id}`}
          >
            {instructor.name}
          </h4>
          <p
            className={`text-sm font-medium ${style.titleColor}`}
            data-testid={`text-title-${instructor.id}`}
          >
            {instructor.title}
          </p>
        </div>

        <div
          className="text-sm text-muted-foreground space-y-1.5 mb-4"
          data-testid={`text-experience-${instructor.id}`}
        >
          {instructor.experience.map((exp, index) => (
            <p key={index} className="leading-snug">
              • {exp}
            </p>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center mb-3">
          {instructor.skills.map((skill, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="px-2.5 py-0.5 rounded-full text-xs font-medium"
              data-testid={`badge-skill-${instructor.id}-${index}`}
            >
              {skill}
            </Badge>
          ))}
        </div>

        {linkedPrograms.length > 0 && (
          <div className="bg-muted/40 rounded-lg p-3 mb-2 text-left border border-border/60">
            <div className="text-[11px] font-semibold text-foreground mb-1">대표 연계 과정</div>
            <ul className="space-y-1 text-xs text-muted-foreground">
              {linkedPrograms.map((p) => (
                <li key={p.id} className="break-keep whitespace-normal leading-snug">
                  · [{p.code}] {p.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 확장 상세 정보 */}
        <div
          id={`instructor-details-${instructor.id}`}
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? "max-h-96 opacity-100 mt-3 pt-3 border-t border-border" : "max-h-0 opacity-0"
          }`}
          aria-hidden={!isExpanded}
        >
          <div className="space-y-3 text-left">
            {instructor.education.length > 0 && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1 flex items-center">
                  <GraduationCap className="w-3.5 h-3.5 mr-1" />
                  학력 · 전문 배경
                </h5>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {instructor.education.slice(0, 2).map((edu, index) => (
                    <li key={index}>• {edu}</li>
                  ))}
                </ul>
              </div>
            )}
            {instructor.representativeTopics.length > 0 && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">주력 강의 · 컨설팅 주제</h5>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {instructor.representativeTopics.slice(0, 2).map((topic, index) => (
                    <li key={index}>• {topic}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto pt-4 space-y-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full text-sm hover:bg-muted min-h-[48px] touch-manipulation"
            data-testid={`button-toggle-${instructor.id}`}
            aria-expanded={isExpanded}
            aria-controls={`instructor-details-${instructor.id}`}
          >
            {isExpanded ? (
              <>
                간략히 보기 <ChevronUp className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                주요 배경 보기 <ChevronDown className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>

          <div className="grid grid-cols-2 adaptive-grid-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className={`w-full h-full min-w-0 border-2 min-h-[48px] break-keep whitespace-normal leading-snug touch-manipulation ${style.buttonClass}`}
              asChild
              data-testid={`button-detail-${instructor.id}`}
            >
              <Link to={`/instructor/${instructor.id}`}>상세 소개</Link>
            </Button>
            <Button
              size="sm"
              className="w-full h-full min-w-0 min-h-[48px] break-keep whitespace-normal leading-snug touch-manipulation"
              asChild
            >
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

const EXCLUDED_PUBLIC_INSTRUCTOR_IDS = new Set(["han-suna", "jung-seungil"]);

export default function InstructorSection() {
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const { isAdmin } = useAdminAuth();

  const visibleInstructors = instructorList.filter(
    (item) => !EXCLUDED_PUBLIC_INSTRUCTOR_IDS.has(item.id),
  );

  const filtered =
    selectedTrack === "all"
      ? visibleInstructors
      : visibleInstructors.filter((item) => item.focusTrack === selectedTrack);

  const tier1List = filtered.filter((item) => item.tier === "tier1_verified");
  const tier2List = filtered.filter((item) => item.tier === "tier2_network");

  return (
    <section id="instructors" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm">
            VERIFIED INSTRUCTORS &amp; SPECIALIST NETWORK
          </Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            주력 3대 분야 검증 강사진 · 맞춤 큐레이션 네트워크
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
            사전 게재 확인을 완료한 핵심 대표 강사진(Tier 1)과 1997년 이래 축적된 분야별 검증
            협력 강사 네트워크(Tier 2)를 투명하고 안전하게 운영합니다.
          </p>
        </div>

        {/* Strict Admin-Only Global Quick Dispatch Bar on Home (0 DOM nodes when !isAdmin) */}
        {isAdmin && (
          <div
            data-testid="home-admin-instructor-bar"
            className="mb-8 rounded-xl border-2 border-amber-300 bg-amber-50/85 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-amber-500 text-white inline-flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-amber-950 break-keep">
                  관리자 모드 활성 · 전체 강사 연락처 열람 · 즉시 수정 · 고객 SNS 공유 가능
                </div>
                <p className="text-xs text-amber-900/80 break-keep mt-0.5">
                  강사 검색 화면에서 어떤 강사를 열어도 연락처·강사료·음성메모·SNS 공유 버튼이 즉시 표시됩니다.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto flex-shrink-0">
              <Button
                asChild
                size="sm"
                className="flex-1 sm:flex-initial min-h-[48px] bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
              >
                <Link to="/instructors">강사 검색 · SNS 즉시 공유</Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="flex-1 sm:flex-initial min-h-[48px] bg-white border-amber-300 text-amber-950 hover:bg-amber-100"
              >
                <Link to="/admin">관리자 콘솔</Link>
              </Button>
            </div>
          </div>
        )}

        {/* Option B Track Filter Tabs */}
        <div className="mb-10">
          <Tabs value={selectedTrack} onValueChange={setSelectedTrack}>
            <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-2 adaptive-grid-2 sm:grid-cols-5 h-auto gap-1.5 p-1.5">
              <TabsTrigger
                value="all"
                className="w-full min-w-0 min-h-[44px] py-2.5 px-2 text-xs sm:text-sm break-keep whitespace-normal leading-snug text-center"
              >
                전체 ({visibleInstructors.length})
              </TabsTrigger>
              {focusTracks.map((t) => (
                <TabsTrigger
                  key={t.id}
                  value={t.id}
                  className="w-full min-w-0 min-h-[44px] py-2.5 px-2 text-xs sm:text-sm break-keep whitespace-normal leading-snug text-center"
                  data-testid={`instructor-tab-${t.id}`}
                >
                  {t.shortLabel}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Tier 1: Core Verified Flagship Instructors */}
        {tier1List.length > 0 && (
          <div className="mb-12" data-testid="section-leaders">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-2xl font-bold text-foreground">
                  핵심 대표 강사진 · 수석 컨설턴트
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  사전 협의 및 프로필 최신화가 완료된 이비씨에듀 핵심 직강·총괄 리더십입니다.
                </p>
              </div>
              <Button variant="outline" asChild data-testid="button-view-all-experts">
                <Link to="/instructors">
                  전체 강사진 보기
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {tier1List.map((leader) => (
                <ExpertCard key={leader.id} instructor={leader} />
              ))}
            </div>
          </div>
        )}

        {/* Tier 2: Verified Specialist Networks */}
        {tier2List.length > 0 && (
          <div className="mb-14" data-testid="section-networks">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-2xl font-bold text-foreground">
                  분야별 검증 협력 강사진 (1:1 맞춤 섭외 큐레이션)
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  강사님 개인의 초상권·성명권 보호 원칙에 따라 사전 동의 전 실명·사진을 무단 게시하지 않으며,
                  섭외 문의 시 24시간 내 최적의 현역 검증 강사 2~3인의 공식 프로필을 제안해 드립니다.
                </p>
              </div>
              <Button variant="outline" asChild data-testid="button-view-all-experts">
                <Link to="/instructors">
                  전체 강사진 보기
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tier2List.map((group) => (
                <ExpertCard key={group.id} instructor={group} />
              ))}
            </div>
          </div>
        )}

        {/* Partner Instructor Recruitment Banner (Priority Gaps: AI/AX & Safety/Compliance) */}
        <Card
          className="bg-muted/50 border-2 border-dashed border-primary/30"
          data-testid="banner-partner-recruit"
        >
          <CardContent className="p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <Badge className="bg-primary text-primary-foreground text-xs">
                <UserPlus className="w-3.5 h-3.5 mr-1 inline" />
                2026 검증 파트너 강사 상시 등록 (등록비 0원)
              </Badge>
              <h3 className="text-xl sm:text-2xl font-bold text-foreground">
                AI 실무·AX 및 산업안전·법정의무 분야 현역 강사님을 모십니다
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                기존 이비씨에듀 협력 강사님의 프로필 최신화는 물론,{" "}
                <strong className="text-foreground">생성형 AI 자동화·제조 AX 실무 강사</strong> 및{" "}
                <strong className="text-foreground">산업안전보건·중대재해·법정의무(공인노무사/안전전문가)</strong>{" "}
                파트너 강사님의 등록을 환영합니다. 등록 비용은 없으며, 출강 의뢰 발생 시 사전 협의를 거쳐 매칭합니다.
              </p>
            </div>
            <Button asChild size="lg" className="font-semibold flex-shrink-0 w-full lg:w-auto">
              <Link to="/inquiry?type=partner" data-testid="button-partner-apply">
                강사 등록 · 프로필 업데이트
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
