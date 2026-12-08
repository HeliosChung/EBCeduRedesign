import { useState, useEffect } from "react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Clock,
  Users,
  Briefcase,
  TrendingUp,
  BookHeart,
  Cpu,
  CheckCircle,
  ArrowRight,
  Monitor,
  Star,
} from "lucide-react";
import { Link, useSearch, useLocation } from "wouter";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import {
  company,
  programs,
  businessPillars,
  getProgramFallbackUrl,
  type Program,
  type PillarKey,
} from "@/data";

const pillarIcons: Record<PillarKey, typeof Briefcase> = {
  hrd: Briefcase,
  "ax-consulting": TrendingUp,
  "kgab-senior": BookHeart,
  "publishing-sw": Cpu,
};

const pillarBadgeColors: Record<PillarKey, string> = {
  hrd: "bg-blue-100 text-blue-800 border-blue-200",
  "ax-consulting": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "kgab-senior": "bg-amber-100 text-amber-900 border-amber-200",
  "publishing-sw": "bg-purple-100 text-purple-800 border-purple-200",
};

function ProgramCard({ program }: { program: Program }) {
  const [imgSrc, setImgSrc] = useState(program.imageUrl);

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
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge
            className={`${pillarBadgeColors[program.category]} border text-xs`}
            data-testid={`badge-category-${program.id}`}
          >
            {program.categoryLabel}
          </Badge>
          {program.isPopular === "true" && (
            <Badge variant="secondary" className="bg-accent text-accent-foreground text-xs">
              핵심 대표 과정
            </Badge>
          )}
        </div>

        <h3 className="text-xl font-bold text-foreground leading-snug" data-testid={`title-${program.id}`}>
          {program.title}
        </h3>

        <p
          className="text-muted-foreground text-sm leading-relaxed mt-1"
          data-testid={`description-${program.id}`}
        >
          {program.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0 flex flex-col flex-1">
        <div className="space-y-4 flex-1">
          <div className="space-y-1.5 text-xs sm:text-sm bg-muted/50 rounded-lg p-3">
            <div className="flex items-center text-foreground">
              <Clock className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
              <span data-testid={`duration-${program.id}`}>{program.duration}</span>
            </div>
            <div className="flex items-center text-muted-foreground">
              <Users className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
              <span>{program.target}</span>
            </div>
            <div className="flex items-center text-muted-foreground">
              <Monitor className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
              <span>{program.delivery}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-xs text-foreground">핵심 특징</h4>
            <ul className="space-y-1.5">
              {program.features.map((feature, index) => (
                <li key={index} className="flex items-start text-xs text-muted-foreground">
                  <CheckCircle className="w-3.5 h-3.5 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border">
            <h4 className="font-semibold text-xs text-foreground">주요 모듈</h4>
            <div className="flex flex-wrap gap-1.5">
              {program.curriculum.map((mod, idx) => (
                <span
                  key={idx}
                  className="text-[11px] px-2 py-0.5 bg-muted rounded text-muted-foreground"
                >
                  {mod}
                </span>
              ))}
            </div>
          </div>
        </div>

        <Button asChild className="w-full mt-6" data-testid={`button-apply-${program.id}`}>
          <Link to={`/inquiry?programId=${program.id}&type=${program.category}`}>
            맞춤 제안 · 출강 문의
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Programs() {
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const urlParams = new URLSearchParams(searchString);
  const pillarParam = urlParams.get("pillar");

  const validPillars = businessPillars.map((p) => p.id);
  const initialTab =
    pillarParam && validPillars.includes(pillarParam as PillarKey) ? pillarParam : "all";
  const [selectedCategory, setSelectedCategory] = useState<string>(initialTab);

  useEffect(() => {
    if (pillarParam && validPillars.includes(pillarParam as PillarKey)) {
      setSelectedCategory(pillarParam);
    } else if (!pillarParam) {
      setSelectedCategory("all");
    }
  }, [pillarParam]);

  const handleTabChange = (val: string) => {
    setSelectedCategory(val);
    if (val === "all") {
      setLocation("/programs");
    } else {
      setLocation(`/programs?pillar=${val}`);
    }
  };

  useDocumentHead({
    title: `사업영역 및 프로그램 | ${company.brandName}`,
    description:
      "기업교육·HRD(리더십·조직활성화·산업안전보건교육), 경영·소상공인·지역 서점 AX 컨설팅, 시니어 K-GAB 평생교육, 출판 및 AI·SW 개발 프로그램을 확인하세요.",
  });

  const popularPrograms = programs.filter((p) => p.isPopular === "true");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Page Hero */}
      <div className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>

          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              4대 핵심 사업 · 프로그램
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
              기업·공공기관·소상공인·시니어 현장의 필요에 맞춰 설계된
              {company.brandName}의 교육·컨설팅·출판·SW 솔루션 라인업입니다.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Tabs value={selectedCategory} onValueChange={handleTabChange}>
          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-2 sm:grid-cols-5 h-auto gap-1 p-1 mb-10">
            <TabsTrigger
              value="all"
              className="py-2.5 px-2 text-xs sm:text-sm whitespace-nowrap"
              data-testid="tab-all"
            >
              전체 ({programs.length})
            </TabsTrigger>
            {businessPillars.map((pillar) => (
              <TabsTrigger
                key={pillar.id}
                value={pillar.id}
                className="py-2.5 px-2 text-xs sm:text-sm whitespace-nowrap"
                data-testid={`tab-${pillar.id}`}
              >
                {pillar.shortTitle}
              </TabsTrigger>
            ))}
          </TabsList>

          {selectedCategory === "all" && popularPrograms.length > 0 && (
            <div className="mb-14">
              <div className="flex items-center mb-6">
                <Star className="w-6 h-6 text-accent mr-3" />
                <h2 className="text-2xl font-bold text-foreground">핵심 대표 프로그램</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="section-popular">
                {popularPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </div>
          )}

          <TabsContent value="all">
            <h2 className="text-2xl font-bold text-foreground mb-6">전체 사업 프로그램</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="section-all">
              {programs.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          </TabsContent>

          {businessPillars.map((pillar) => {
            const categoryList = programs.filter((program) => program.category === pillar.id);
            const Icon = pillarIcons[pillar.id];
            return (
              <TabsContent key={pillar.id} value={pillar.id}>
                <div className="bg-muted/40 rounded-xl p-6 mb-8 border border-border">
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold text-foreground">{pillar.title}</h2>
                  </div>
                  <p className="text-muted-foreground text-sm sm:text-base">{pillar.description}</p>
                </div>
                <div
                  className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                  data-testid={`section-${pillar.id}`}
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
