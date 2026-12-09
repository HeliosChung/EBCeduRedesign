import { useState, useEffect } from "react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { useTextScale } from "@/hooks/use-text-scale";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Clock,
  Users,
  Briefcase,
  ShieldCheck,
  TrendingUp,
  BookHeart,
  CheckCircle,
  ArrowRight,
  Monitor,
  Star,
  Sparkles,
  Tag,
  UserCheck,
} from "lucide-react";
import { Link, useSearch, useLocation } from "wouter";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import KgabAutobiographySection from "@/components/kgab-autobiography-section";
import Footer from "@/components/footer";
import {
  company,
  programs,
  focusTracks,
  getInstructorById,
  getProgramFallbackUrl,
  type Program,
  type FocusTrackKey,
  type PillarKey,
} from "@/data";

const trackIcons: Record<FocusTrackKey, typeof Briefcase> = {
  leadership: Briefcase,
  "hrd-job": ShieldCheck,
  "ai-trend": TrendingUp,
  special: BookHeart,
};

const trackBadgeColors: Record<FocusTrackKey, string> = {
  leadership: "bg-blue-100 text-blue-800 border-blue-200",
  "hrd-job": "bg-indigo-100 text-indigo-800 border-indigo-200",
  "ai-trend": "bg-emerald-100 text-emerald-800 border-emerald-200",
  special: "bg-amber-100 text-amber-900 border-amber-200",
};

const pillarToTrackMap: Record<PillarKey, FocusTrackKey> = {
  hrd: "leadership",
  "ax-consulting": "ai-trend",
  "kgab-senior": "special",
  "publishing-sw": "special",
};

function ProgramCard({ program }: { program: Program }) {
  const [imgSrc, setImgSrc] = useState(program.imageUrl);
  const matchedInstructor = program.instructorId ? getInstructorById(program.instructorId) : undefined;

  return (
    <Card
      className="h-full hover:shadow-lg transition-shadow flex flex-col"
      data-testid={`card-program-${program.id}`}
    >
      <div className="aspect-video overflow-hidden rounded-t-lg bg-muted">
        <img
          src={imgSrc}
          alt={program.title}
          onError={() => setImgSrc(getProgramFallbackUrl(program.title))}
          loading="lazy"
          className="w-full h-full object-cover"
          data-testid={`img-program-${program.id}`}
        />
      </div>

      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <Badge variant="outline" className="text-xs font-mono">
            {program.code}
          </Badge>
          <Badge
            className={`${trackBadgeColors[program.focusTrack]} border text-xs`}
            data-testid={`badge-category-${program.id}`}
          >
            {program.focusTrackLabel}
          </Badge>
          {program.assetGrade === "A" && (
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 text-xs">
              최신 실전 교안
            </Badge>
          )}
          {program.isPopular === "true" && (
            <Badge variant="secondary" className="bg-accent text-accent-foreground text-xs">
              대표 과정
            </Badge>
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-foreground leading-snug" data-testid={`title-${program.id}`}>
          {program.title}
        </h3>

        <p
          className="text-muted-foreground text-sm leading-[1.65] mt-1.5"
          data-testid={`description-${program.id}`}
        >
          {program.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0 flex flex-col flex-1">
        <div className="space-y-4 flex-1">
          <div className="space-y-1.5 text-sm bg-muted/50 rounded-lg p-3">
            <div className="flex items-start text-foreground">
              <Clock className="w-4 h-4 mr-2 mt-1 text-primary flex-shrink-0" />
              <span data-testid={`duration-${program.id}`}>{program.duration}</span>
            </div>
            <div className="flex items-start text-muted-foreground">
              <Users className="w-4 h-4 mr-2 mt-1 text-primary flex-shrink-0" />
              <span>{program.target}</span>
            </div>
            <div className="flex items-start text-muted-foreground">
              <Monitor className="w-4 h-4 mr-2 mt-1 text-primary flex-shrink-0" />
              <span>{program.delivery}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-sm text-foreground">핵심 특징</h4>
            <ul className="space-y-1.5">
              {program.features.map((feature, index) => (
                <li key={index} className="flex items-start text-sm text-muted-foreground leading-[1.65]">
                  <CheckCircle className="w-4 h-4 mr-2 mt-1 text-green-600 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {program.expectedOutcomes.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-border">
              <h4 className="font-semibold text-sm text-foreground flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-primary" />
                기대효과
              </h4>
              <ul className="space-y-1.5">
                {program.expectedOutcomes.map((outcome, index) => (
                  <li key={index} className="text-sm text-muted-foreground leading-[1.65] pl-2.5 border-l-2 border-primary/30">
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1.5 pt-2 border-t border-border">
            <h4 className="font-semibold text-sm text-foreground">주요 모듈</h4>
            <div className="flex flex-wrap gap-1.5">
              {program.curriculum.map((mod, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2.5 py-0.5 bg-muted rounded text-muted-foreground"
                >
                  {mod}
                </span>
              ))}
            </div>
          </div>

          {(program.recommendedInstructorTags.length > 0 || matchedInstructor) && (
            <div className="space-y-1.5 pt-2 border-t border-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-sm text-foreground flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-primary" />
                  추천 강사 태그
                </h4>
                {matchedInstructor &&
                  matchedInstructor.id !== "han-suna" &&
                  matchedInstructor.id !== "jung-seungil" && (
                    <Link
                      to={`/instructor/${matchedInstructor.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      data-testid={`link-instructor-${program.id}`}
                    >
                      <UserCheck className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{matchedInstructor.name}</span>
                    </Link>
                  )}
                {program.id === "kgab-senior-autobiography" && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C4DA2]">
                    <UserCheck className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>정승일 박사 (이비씨에듀 이사 · 직강)</span>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2" data-testid={`tags-instructor-${program.id}`}>
                {program.recommendedInstructorTags.map((tag) => {
                  const tagHref =
                    tag === "K-GAB"
                      ? "/programs?track=special"
                      : `/instructors?q=${encodeURIComponent(tag)}`;
                  return (
                    <Link
                      key={tag}
                      to={tagHref}
                      className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-xs px-3 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground active:scale-[0.98] transition-all font-medium touch-manipulation"
                    >
                      #{tag}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Button
          asChild
          className="w-full mt-6 h-auto min-h-[48px] py-3 whitespace-normal text-center touch-manipulation"
          data-testid={`button-apply-${program.id}`}
        >
          <Link to={`/inquiry?programId=${program.id}&type=${program.category}&track=${program.focusTrack}`}>
            맞춤 제안 · 강사 섭외 문의
            <ArrowRight className="w-4 h-4 ml-2 flex-shrink-0" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Programs() {
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const { scale } = useTextScale();
  const programGridClass =
    scale === 130 ? "grid md:grid-cols-2 gap-6" : "grid md:grid-cols-2 lg:grid-cols-3 gap-6";
  const urlParams = new URLSearchParams(searchString);
  const trackParam = urlParams.get("track");
  const pillarParam = urlParams.get("pillar");

  const validTracks = focusTracks.map((t) => t.id);

  const resolveInitialTab = () => {
    if (trackParam && validTracks.includes(trackParam as FocusTrackKey)) {
      return trackParam;
    }
    if (pillarParam && pillarParam in pillarToTrackMap) {
      return pillarToTrackMap[pillarParam as PillarKey];
    }
    return "all";
  };

  const [selectedTrack, setSelectedTrack] = useState<string>(resolveInitialTab);

  useEffect(() => {
    setSelectedTrack(resolveInitialTab());
  }, [trackParam, pillarParam]);

  const handleTabChange = (val: string) => {
    setSelectedTrack(val);
    if (val === "all") {
      setLocation("/programs");
    } else {
      setLocation(`/programs?track=${val}`);
    }
  };

  useDocumentHead({
    title: `2026 기업교육과정 · 프로그램 | ${company.brandName}`,
    description:
      "리더십·소통, 직무·HRD·산업안전보건, 생성형 AI·AX 컨설팅, 시니어 K-GAB, 뇌과학 인지건강 특강 및 출판·SW까지 이비씨에듀의 2026 표준 교육과정 라인업을 확인하세요.",
  });

  const popularPrograms = programs.filter((p) => p.isPopular === "true");

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      {/* Page Hero */}
      <div className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>

          <div className="text-center">
            <Badge variant="secondary" className="mb-3 px-4 py-1 text-xs sm:text-sm bg-primary/10 text-primary">
              2026 STANDARD CURRICULUM CATALOG
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              주력 3대 분야 · {programs.length}대 대표 교육과정
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
              기업·공공기관·소상공인 현장에서 바로 성과로 이어지도록 설계된{" "}
              {company.brandName}의 2026 표준 교육·컨설팅·강사파견 프로그램입니다.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Tabs value={selectedTrack} onValueChange={handleTabChange}>
          <TabsList className="grid w-full max-w-4xl mx-auto grid-cols-2 adaptive-grid-2 sm:grid-cols-3 lg:grid-cols-5 h-auto gap-2 p-2 mb-10">
            <TabsTrigger
              value="all"
              className="w-full h-full min-w-0 min-h-[48px] py-2.5 px-2 text-xs sm:text-sm break-keep whitespace-normal text-center leading-snug touch-manipulation"
              data-testid="tab-all"
            >
              전체 ({programs.length})
            </TabsTrigger>
            {focusTracks.map((track) => (
              <TabsTrigger
                key={track.id}
                value={track.id}
                className="w-full h-full min-w-0 min-h-[48px] py-2.5 px-2 text-xs sm:text-sm break-keep whitespace-normal text-center leading-snug touch-manipulation"
                data-testid={`tab-${track.id}`}
              >
                {track.shortLabel}
              </TabsTrigger>
            ))}
          </TabsList>

          {selectedTrack === "all" && popularPrograms.length > 0 && (
            <div className="mb-14">
              <div className="flex items-center mb-6">
                <Star className="w-6 h-6 text-accent mr-3" />
                <h2 className="text-2xl font-bold text-foreground">2026 핵심 대표 과정</h2>
              </div>
              <div className={programGridClass} data-testid="section-popular">
                {popularPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </div>
          )}

          <TabsContent value="all">
            <div className="mb-12">
              <KgabAutobiographySection embedded />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-6">전체 교육 · 컨설팅 과정 ({programs.length})</h2>
            <div className={programGridClass} data-testid="section-all">
              {programs.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          </TabsContent>

          {focusTracks.map((track) => {
            const categoryList = programs.filter((program) => program.focusTrack === track.id);
            const Icon = trackIcons[track.id];
            return (
              <TabsContent key={track.id} value={track.id}>
                <div className="bg-muted/40 rounded-xl p-6 mb-8 border border-border">
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold text-foreground">{track.label}</h2>
                  </div>
                  <p className="text-muted-foreground text-sm sm:text-base">{track.description}</p>
                </div>
                {track.id === "special" && (
                  <div className="mb-10">
                    <KgabAutobiographySection embedded />
                  </div>
                )}
                <div
                  className={programGridClass}
                  data-testid={`section-${track.id}`}
                >
                  {categoryList.map((program) => (
                    <ProgramCard key={program.id} program={program} />
                  ))}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
