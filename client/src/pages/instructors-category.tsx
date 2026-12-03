import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Code,
  TrendingUp,
  Palette,
  Users,
  MapPin,
  BookOpen,
  Award,
  ChevronDown,
  ChevronUp,
  User,
  GraduationCap,
} from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import {
  getInstructorsByCategory,
  getAvatarFallbackUrl,
  type Instructor,
} from "@/data";

const categoryConfig = {
  all: {
    title: "전체 강사진",
    description: "IT, 비즈니스, 디자인 각 분야의 검증된 전문 강사진을 한눈에 만나보세요",
    icon: Users,
    color: "bg-primary text-primary-foreground",
    dbCategory: "all",
  },
  it: {
    title: "IT & 프로그래밍",
    description: "최신 기술 트렌드를 이끄는 IT 분야 전문 강사진",
    icon: Code,
    color: "bg-primary text-primary-foreground",
    dbCategory: "IT",
  },
  business: {
    title: "비즈니스 & 마케팅",
    description: "실무 경험이 풍부한 비즈니스 분야 전문가들",
    icon: TrendingUp,
    color: "bg-accent text-accent-foreground",
    dbCategory: "Business",
  },
  design: {
    title: "디자인 & 크리에이티브",
    description: "창의적 사고와 실무 능력을 겸비한 디자인 전문가들",
    icon: Palette,
    color: "bg-purple-600 text-white",
    dbCategory: "Design",
  },
} as const;

const categoryKeys = {
  IT: "it",
  Business: "business",
  Design: "design",
} as const;

function InstructorCard({ instructor }: { instructor: Instructor }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTouched, setIsTouched] = useState(false);
  const [imgSrc, setImgSrc] = useState(instructor.imageUrl);
  const categoryKey = categoryKeys[instructor.category];
  const config = categoryConfig[categoryKey];

  const handleTouchStart = () => setIsTouched(true);
  const handleTouchEnd = () => setTimeout(() => setIsTouched(false), 150);

  const getHoverTooltipContent = () => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <User className="w-4 h-4" />
        <span className="font-medium">{instructor.name}</span>
      </div>
      <div className="flex items-center gap-2">
        <Award className="w-4 h-4" />
        <span className="text-sm">{instructor.category} 전문가</span>
      </div>
      {instructor.education && instructor.education.length > 0 && (
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4" />
          <span className="text-sm">{instructor.education[0]}</span>
        </div>
      )}
    </div>
  );

  return (
    <TooltipProvider>
      <Card
        className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
        data-testid={`card-instructor-${instructor.id}`}
      >
        <CardHeader className="pb-4">
          <div className="flex flex-col items-center text-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="relative group/img cursor-pointer select-none mb-4"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  style={{ touchAction: "manipulation" }}
                >
                  <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-white shadow-lg">
                    <img
                      src={imgSrc}
                      alt={instructor.name}
                      onError={() => setImgSrc(getAvatarFallbackUrl(instructor.name))}
                      loading="lazy"
                      className={`w-full h-full object-cover transition-transform duration-300 
                        group-hover:scale-110 
                        ${isTouched ? "scale-110" : ""}`}
                      data-testid={`img-instructor-${instructor.id}`}
                      draggable={false}
                    />
                  </div>
                  <div
                    className={`absolute inset-0 rounded-full bg-black/10 transition-opacity duration-300 flex items-center justify-center 
                    opacity-0 group-hover/img:opacity-100 
                    ${isTouched ? "opacity-100" : ""}`}
                  >
                    <User className="w-6 h-6 text-white" />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                {getHoverTooltipContent()}
              </TooltipContent>
            </Tooltip>

            <h3
              className="text-xl font-bold text-foreground mb-1"
              data-testid={`name-${instructor.id}`}
            >
              {instructor.name}
            </h3>
            <p className="text-muted-foreground mb-3" data-testid={`title-${instructor.id}`}>
              {instructor.title}
            </p>

            <Badge className={`${config.color} mb-2`} data-testid={`category-${instructor.id}`}>
              <config.icon className="w-3 h-3 mr-1" />
              {config.title}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-0 flex flex-col flex-1">
          <div className="space-y-4 flex-1">
            {/* Skills */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center">
                <Award className="w-4 h-4 mr-1" />
                전문 분야
              </h4>
              <div className="flex flex-wrap gap-2">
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

            {/* Experience Preview */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center">
                <BookOpen className="w-4 h-4 mr-1" />
                주요 경력
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                {instructor.experience.slice(0, 2).map((exp, index) => (
                  <li
                    key={index}
                    className="flex items-start"
                    data-testid={`experience-${instructor.id}-${index}`}
                  >
                    <MapPin className="w-3 h-3 mt-1 mr-2 flex-shrink-0" />
                    <span>{exp}</span>
                  </li>
                ))}
                {instructor.experience.length > 2 && (
                  <li className="text-xs text-muted-foreground/70">
                    외 {instructor.experience.length - 2}개 경력
                  </li>
                )}
              </ul>
            </div>

            {/* Specializations */}
            {instructor.specializations && instructor.specializations.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">특화 분야</h4>
                <div className="flex flex-wrap gap-2">
                  {instructor.specializations.slice(0, 3).map((spec, index) => (
                    <span
                      key={index}
                      className="text-xs px-2 py-1 bg-muted rounded text-muted-foreground"
                      data-testid={`specialization-${instructor.id}-${index}`}
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 확장 가능한 상세 정보 섹션 */}
            <div
              id={`instructor-details-${instructor.id}`}
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
              aria-hidden={!isExpanded}
            >
              <div className="mt-4 pt-4 border-t border-border space-y-3">
                {instructor.education && instructor.education.length > 0 && (
                  <div>
                    <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center">
                      <GraduationCap className="w-4 h-4 mr-1" />
                      학력
                    </h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {instructor.education.slice(0, 2).map((edu, index) => (
                        <li key={index}>• {edu}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {instructor.teachingHistory && instructor.teachingHistory.length > 0 && (
                  <div>
                    <h5 className="text-sm font-semibold text-foreground mb-2">강의 경력</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {instructor.teachingHistory.slice(0, 2).map((history, index) => (
                        <li key={index}>• {history}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-auto pt-4 space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full text-sm hover:bg-muted transition-colors py-3 min-h-[44px]"
              data-testid={`button-toggle-${instructor.id}`}
              aria-expanded={isExpanded}
              aria-controls={`instructor-details-${instructor.id}`}
              aria-label={isExpanded ? "상세 정보 숨기기" : "상세 정보 보기"}
              style={{ touchAction: "manipulation" }}
            >
              {isExpanded ? (
                <>
                  간략히 보기 <ChevronUp className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  더 자세히 보기 <ChevronDown className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>

            <Button
              className="w-full py-3 min-h-[44px]"
              data-testid={`button-detail-${instructor.id}`}
              asChild
              style={{ touchAction: "manipulation" }}
            >
              <Link to={`/instructor/${instructor.id}`}>전체 프로필 보기</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

export default function InstructorsCategory() {
  const [matchCategory, params] = useRoute("/instructors/:category");
  const rawCategory = matchCategory ? params?.category?.toLowerCase() : "all";
  const isValidCategory = Boolean(rawCategory && rawCategory in categoryConfig);
  const categoryKey = (isValidCategory ? rawCategory : "all") as keyof typeof categoryConfig;
  const config = categoryConfig[categoryKey];

  useDocumentHead({
    title: `${config.title} | 이비씨에듀`,
    description: `${config.description}. 실무 경험이 풍부한 ${config.title} 전문 강사들을 만나보세요.`,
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
            요청하신 강사진 카테고리를 찾을 수 없습니다.
          </p>
          <Button asChild>
            <Link to="/instructors">전체 강사진 보기</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const instructors = getInstructorsByCategory(config.dbCategory);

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
              <h1 className="text-3xl lg:text-5xl font-bold text-foreground mb-2">
                {config.title}
              </h1>
              <p className="text-lg lg:text-xl text-muted-foreground">{config.description}</p>
            </div>
          </div>

          {/* Category Quick Switch */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {(["all", "it", "business", "design"] as const).map((key) => (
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

          <div className="text-center">
            <p className="text-lg text-muted-foreground">
              총 <span className="font-semibold text-foreground">{instructors.length}명</span>의
              전문 강사가 여러분을 기다리고 있습니다
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {instructors.length > 0 ? (
          <div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            data-testid="instructors-grid"
          >
            {instructors.map((instructor) => (
              <InstructorCard key={instructor.id} instructor={instructor} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12" data-testid="empty-instructors">
            <config.icon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">등록된 강사가 없습니다</h3>
            <p className="text-muted-foreground">
              {config.title} 분야의 강사가 곧 추가될 예정입니다.
            </p>
          </div>
        )}
      </main>

      {/* CTA Section */}
      <div className="bg-muted/30 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            {config.title} 강의에 관심이 있으시나요?
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            전문 강사와 함께 실무 역량을 키워보세요
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild data-testid="button-programs">
              <Link to="/programs">강의 프로그램 보기</Link>
            </Button>
            <Button variant="outline" size="lg" asChild data-testid="button-inquiry">
              <Link to="/inquiry">강의 문의하기</Link>
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
