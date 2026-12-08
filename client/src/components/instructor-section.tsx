import { useState } from "react";
import {
  Briefcase,
  TrendingUp,
  BookHeart,
  Cpu,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { instructors as instructorList, type Instructor, type PillarKey } from "@/data";

const pillarVisuals: Record<
  PillarKey,
  { badgeBg: string; avatarBg: string; titleColor: string; buttonClass: string; icon: typeof Briefcase }
> = {
  hrd: {
    badgeBg: "bg-primary/10 text-primary",
    avatarBg: "bg-gradient-to-br from-blue-600 to-blue-800 text-white",
    titleColor: "text-primary",
    buttonClass: "border-primary text-primary hover:bg-primary hover:text-primary-foreground",
    icon: Briefcase,
  },
  "ax-consulting": {
    badgeBg: "bg-emerald-100 text-emerald-800",
    avatarBg: "bg-gradient-to-br from-emerald-600 to-teal-800 text-white",
    titleColor: "text-emerald-700",
    buttonClass: "border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white",
    icon: TrendingUp,
  },
  "kgab-senior": {
    badgeBg: "bg-amber-100 text-amber-900",
    avatarBg: "bg-gradient-to-br from-amber-500 to-orange-700 text-white",
    titleColor: "text-amber-700",
    buttonClass: "border-amber-600 text-amber-700 hover:bg-amber-600 hover:text-white",
    icon: BookHeart,
  },
  "publishing-sw": {
    badgeBg: "bg-purple-100 text-purple-800",
    avatarBg: "bg-gradient-to-br from-purple-600 to-indigo-800 text-white",
    titleColor: "text-purple-700",
    buttonClass: "border-purple-600 text-purple-700 hover:bg-purple-600 hover:text-white",
    icon: Cpu,
  },
};

function ExpertCard({ instructor }: { instructor: Instructor }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const style = pillarVisuals[instructor.category];
  const Icon = style.icon;

  return (
    <Card
      className="instructor-card bg-card rounded-xl border border-border transition-all duration-300 hover:shadow-lg flex flex-col"
      data-testid={`card-instructor-${instructor.id}`}
    >
      <CardContent className="p-6 flex flex-col flex-1">
        <div className="flex flex-col items-center text-center mb-4">
          <div
            className={`w-20 h-20 rounded-2xl ${style.avatarBg} flex items-center justify-center shadow-md mb-4`}
            data-testid={`avatar-instructor-${instructor.id}`}
          >
            {instructor.roleType === "leader" ? (
              <span className="text-2xl font-bold tracking-tight">{instructor.monogram}</span>
            ) : (
              <Icon className="w-9 h-9" />
            )}
          </div>

          <Badge variant="secondary" className={`mb-2 text-xs ${style.badgeBg}`}>
            {instructor.roleType === "leader" ? "핵심 리더" : "전문가 네트워크"} · {instructor.categoryLabel}
          </Badge>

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

        <div className="flex flex-wrap gap-1.5 justify-center mb-2">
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

        {/* 확장 상세 정보 */}
        <div
          id={`instructor-details-${instructor.id}`}
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? "max-h-96 opacity-100 mt-4 pt-4 border-t border-border" : "max-h-0 opacity-0"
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
            {instructor.teachingHistory.length > 0 && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">주요 수행 영역</h5>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {instructor.teachingHistory.slice(0, 2).map((history, index) => (
                    <li key={index}>• {history}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto pt-5 space-y-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full text-sm hover:bg-muted min-h-[40px]"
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

          <Button
            variant="outline"
            className={`w-full border-2 min-h-[42px] ${style.buttonClass}`}
            asChild
            data-testid={`button-detail-${instructor.id}`}
          >
            <Link to={`/instructor/${instructor.id}`}>상세 소개 보기</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InstructorSection() {
  const leaders = instructorList.filter((item) => item.roleType === "leader");
  const networks = instructorList.filter((item) => item.roleType === "network");

  return (
    <section id="instructors" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm">
            LEADERSHIP &amp; SPECIALIST NETWORK
          </Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            핵심 리더 및 4대 분야 전문가 네트워크
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            현장 경험이 풍부한 핵심 리더십과 1997년 이래 축적된 분야별 검증 강사·컨설턴트·개발
            네트워크가 고객 맞춤형 프로젝트를 수행합니다
          </p>
        </div>

        {/* 핵심 리더 */}
        <div className="mb-14" data-testid="section-leaders">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center">
              <div className="bg-primary text-primary-foreground w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">핵심 리더십</h3>
            </div>
            <Button variant="outline" asChild data-testid="button-view-all-experts">
              <Link to="/instructors">
                전체 전문가 보기
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {leaders.map((leader) => (
              <ExpertCard key={leader.id} instructor={leader} />
            ))}
          </div>
        </div>

        {/* 4대 사업 분야별 전문 네트워크 */}
        <div data-testid="section-networks">
          <h3 className="text-2xl font-bold text-foreground mb-6">
            4대 사업 분야별 전문 강사 · 컨설턴트 네트워크
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {networks.map((group) => (
              <ExpertCard key={group.id} instructor={group} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
