import { Briefcase, TrendingUp, BookHeart, Cpu, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { businessPillars, type BusinessPillar, type PillarKey } from "@/data";

const pillarIcons: Record<PillarKey, typeof Briefcase> = {
  hrd: Briefcase,
  "ax-consulting": TrendingUp,
  "kgab-senior": BookHeart,
  "publishing-sw": Cpu,
};

const accentStyles: Record<
  BusinessPillar["accentColor"],
  { badge: string; iconBg: string; border: string; check: string }
> = {
  primary: {
    badge: "bg-primary/10 text-primary",
    iconBg: "bg-primary text-primary-foreground",
    border: "hover:border-primary/50",
    check: "text-primary",
  },
  emerald: {
    badge: "bg-emerald-100 text-emerald-800",
    iconBg: "bg-emerald-600 text-white",
    border: "hover:border-emerald-500/50",
    check: "text-emerald-600",
  },
  amber: {
    badge: "bg-amber-100 text-amber-900",
    iconBg: "bg-amber-600 text-white",
    border: "hover:border-amber-500/50",
    check: "text-amber-600",
  },
  purple: {
    badge: "bg-purple-100 text-purple-800",
    iconBg: "bg-purple-600 text-white",
    border: "hover:border-purple-500/50",
    check: "text-purple-600",
  },
};

export default function BusinessPillarsSection() {
  return (
    <section id="business" className="py-20 bg-background" data-testid="section-business-pillars">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm">
            CORE BUSINESS
          </Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            이비씨에듀 4대 핵심 사업 영역
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            교육컨설팅 · 출판 · 소프트웨어 개발 역량을 하나로 결합해
            기업·공공기관·소상공인·시니어의 지속 가능한 성장을 지원합니다
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {businessPillars.map((pillar) => {
            const Icon = pillarIcons[pillar.id];
            const style = accentStyles[pillar.accentColor];
            return (
              <Card
                key={pillar.id}
                className={`flex flex-col border-2 transition-all duration-300 hover:shadow-lg ${style.border}`}
                data-testid={`card-pillar-${pillar.id}`}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div
                      className={`w-12 h-12 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="secondary" className={`text-xs font-semibold ${style.badge}`}>
                      PILLAR {pillar.order}
                    </Badge>
                  </div>

                  <h3 className="text-2xl font-bold text-foreground">{pillar.title}</h3>
                  <p className="text-sm font-medium text-primary mt-1">{pillar.subtitle}</p>
                </CardHeader>

                <CardContent className="flex flex-col flex-1 pt-0">
                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-5">
                    {pillar.description}
                  </p>

                  <ul className="space-y-2.5 mb-6 flex-1">
                    {pillar.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start text-sm text-foreground">
                        <CheckCircle2
                          className={`w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 ${style.check}`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 border-t border-border space-y-4">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">주요 대상:</span>{" "}
                      {pillar.targetAudience}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <Button asChild variant="outline" className="flex-1">
                        <Link
                          to={`/programs?pillar=${pillar.id}`}
                          data-testid={`button-pillar-programs-${pillar.id}`}
                        >
                          관련 프로그램 보기
                          <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Link>
                      </Button>
                      <Button asChild className="flex-1">
                        <Link
                          to={`/inquiry?type=${pillar.inquiryType}`}
                          data-testid={`button-pillar-inquiry-${pillar.id}`}
                        >
                          맞춤 상담 문의
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
