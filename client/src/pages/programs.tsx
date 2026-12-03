import { useState, useEffect } from "react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Users, Star, BookOpen, CheckCircle, ArrowRight, X } from "lucide-react";
import { Link, useSearch, useLocation } from "wouter";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import { programs, getProgramFallbackUrl, type Program } from "@/data";

const categoryIcons = {
  IT: BookOpen,
  Business: Users,
  Design: Star,
};

const categoryNames = {
  IT: "IT & 프로그래밍",
  Business: "비즈니스 & 마케팅",
  Design: "디자인 & 크리에이티브",
};

const levelNames: Record<Program["level"], string> = {
  Beginner: "입문",
  Intermediate: "중급",
  Advanced: "고급",
};

const levelColors = {
  Beginner: "bg-green-100 text-green-800 border-green-200",
  Intermediate: "bg-blue-100 text-blue-800 border-blue-200",
  Advanced: "bg-purple-100 text-purple-800 border-purple-200",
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
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-semibold mb-2" data-testid={`title-${program.id}`}>
              {program.title}
            </h3>
            {program.isPopular === "true" && (
              <Badge variant="secondary" className="bg-accent text-accent-foreground mb-2">
                인기 과정
              </Badge>
            )}
          </div>
          <Badge
            className={`${levelColors[program.level]} border flex-shrink-0`}
            data-testid={`level-${program.id}`}
          >
            {levelNames[program.level]}
          </Badge>
        </div>

        <p
          className="text-muted-foreground text-sm leading-relaxed"
          data-testid={`description-${program.id}`}
        >
          {program.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0 flex flex-col flex-1">
        <div className="space-y-4 flex-1">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-muted-foreground">
              <Clock className="w-4 h-4 mr-1" />
              <span data-testid={`duration-${program.id}`}>{program.duration}</span>
            </div>
            <div className="text-lg font-bold text-primary" data-testid={`price-${program.id}`}>
              {program.price}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-sm">주요 특징:</h4>
            <ul className="space-y-1">
              {program.features.slice(0, 3).map((feature, index) => (
                <li key={index} className="flex items-center text-xs text-muted-foreground">
                  <CheckCircle className="w-3 h-3 mr-2 text-green-500 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Button asChild className="w-full mt-6" data-testid={`button-apply-${program.id}`}>
          <Link to={`/inquiry?programId=${program.id}`}>
            수강신청
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Programs() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const searchString = useSearch();
  const [, setLocation] = useLocation();

  const urlParams = new URLSearchParams(searchString);
  const levelFilter = urlParams.get("level")?.toLowerCase() || null;
  const popularOnly = urlParams.get("popular") === "true";

  useEffect(() => {
    if (levelFilter || popularOnly) {
      setSelectedCategory("all");
    }
  }, [levelFilter, popularOnly]);

  useDocumentHead({
    title: "교육 프로그램 | 이비씨에듀",
    description:
      "IT, 비즈니스, 디자인 분야의 전문 교육 프로그램을 만나보세요. 실무 중심의 커리큘럼과 최고의 강사진이 함께합니다.",
  });

  const applyQueryFilters = (list: Program[]) => {
    return list.filter((program) => {
      if (levelFilter && program.level.toLowerCase() !== levelFilter) {
        return false;
      }
      if (popularOnly && program.isPopular !== "true") {
        return false;
      }
      return true;
    });
  };

  const basePrograms = applyQueryFilters(programs);
  const categories = Array.from(new Set(programs.map((p) => p.category)));
  const popularPrograms = programs.filter((p) => p.isPopular === "true");
  const hasQueryFilter = Boolean(levelFilter || popularOnly);

  const activeFilterLabel = popularOnly
    ? "인기 과정"
    : levelFilter === "beginner"
      ? "입문 과정"
      : levelFilter === "intermediate"
        ? "중급 과정"
        : levelFilter === "advanced"
          ? "고급 과정"
          : null;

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
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
              교육 프로그램
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              실무 중심의 체계적인 커리큘럼으로 전문성을 키워보세요. 각 분야의 전문가와 함께하는
              특별한 학습 경험을 제공합니다.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {hasQueryFilter && activeFilterLabel && (
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm">
              선택된 필터: {activeFilterLabel} ({basePrograms.length}개)
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/programs")}
              data-testid="button-clear-filter"
            >
              <X className="w-4 h-4 mr-1" />
              전체 과정 보기
            </Button>
          </div>
        )}

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-2 sm:grid-cols-4 h-auto gap-1 p-1 mb-8">
            <TabsTrigger
              value="all"
              className="py-2 px-3 text-xs sm:text-sm whitespace-nowrap"
              data-testid="tab-all"
            >
              전체
            </TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                className="py-2 px-3 text-xs sm:text-sm whitespace-nowrap"
                data-testid={`tab-${category.toLowerCase()}`}
              >
                {categoryNames[category] || category}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Popular Programs */}
          {selectedCategory === "all" && !hasQueryFilter && popularPrograms.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center mb-6">
                <Star className="w-6 h-6 text-accent mr-3" />
                <h2 className="text-2xl font-bold text-foreground">인기 과정</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="section-popular">
                {popularPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </div>
          )}

          <TabsContent value="all">
            {!hasQueryFilter && (
              <h2 className="text-2xl font-bold text-foreground mb-6">전체 교육 과정</h2>
            )}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="section-all">
              {basePrograms.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          </TabsContent>

          {categories.map((category) => {
            const categoryList = basePrograms.filter((program) => program.category === category);
            const Icon = categoryIcons[category];
            return (
              <TabsContent key={category} value={category}>
                <div className="mb-6">
                  <div className="flex items-center mb-4">
                    <Icon className="w-6 h-6 text-primary mr-3" />
                    <h2 className="text-2xl font-bold text-foreground">
                      {categoryNames[category]}
                    </h2>
                  </div>
                </div>
                {categoryList.length > 0 ? (
                  <div
                    className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                    data-testid={`section-${category.toLowerCase()}`}
                  >
                    {categoryList.map((program) => (
                      <ProgramCard key={program.id} program={program} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    선택하신 조건에 해당하는 과정이 없습니다.
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
