import { ShieldCheck, CheckCircle2, ClipboardCheck, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { qaRubric, dispatchSteps, qaGuarantees } from "@/data";

export default function QaGuaranteeSection() {
  return (
    <section
      id="qa-standard"
      className="py-20 bg-muted/30 border-y border-border"
      data-testid="section-qa-guarantee"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm bg-primary/10 text-primary">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5 inline" />
            EBC-MATCH QUALITY ASSURANCE
          </Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            7대 영역 21점 자체 검증 · 4단계 품질보증 파견
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
            단순 강사 알선이 아닙니다. 이비씨에듀 자체 강사 선발·출강 품질 관리 기준(총 21점 중
            15점 이상 통과)을 충족한 검증 강사진만 고객사에 맞춤 큐레이션합니다.
          </p>
        </div>

        {/* 4-Step Dispatch Process */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {dispatchSteps.map((item) => (
            <Card key={item.step} className="bg-card border border-border">
              <CardContent className="p-5">
                <Badge variant="secondary" className="mb-3 text-xs font-mono text-primary bg-primary/10">
                  {item.step}
                </Badge>
                <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 7-Domain 21-Point Rubric + 3 Guarantees */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <Card className="lg:col-span-7 bg-card border border-border">
            <CardContent className="p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-bold text-foreground">
                    자체 강사 검증 7대 영역 (21점 척도)
                  </h3>
                </div>
                <Badge variant="outline" className="text-xs">
                  각 3점 · 15점 이상 통과 시 추천 풀 등재
                </Badge>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {qaRubric.map((domain) => (
                  <div
                    key={domain.order}
                    className="p-3 rounded-lg bg-muted/50 border border-border/70"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-foreground">
                        {domain.order}. {domain.title}
                      </span>
                      <span className="text-xs font-bold text-primary">{domain.points}점</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-snug">
                      {domain.description}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground mt-4">
                ※ 본 기준은 이비씨에듀 내부 강사 선발 및 출강 품질 관리를 위한 자체 운영 평가 척도입니다.
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 bg-primary text-primary-foreground border-0 flex flex-col">
            <CardContent className="p-6 sm:p-7 flex flex-col flex-1">
              <Badge className="w-fit mb-4 bg-white/15 text-white border-white/25 text-xs">
                B2B 교육담당자 3대 안심 보증
              </Badge>
              <h3 className="text-2xl font-bold mb-5 leading-snug">
                실패 없는 기업교육을 위한<br />이비씨에듀의 약속
              </h3>
              <div className="space-y-4 flex-1">
                {qaGuarantees.map((g, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-sm sm:text-base text-white">{g.title}</div>
                      <p className="text-xs sm:text-sm text-white/85 leading-relaxed mt-0.5">
                        {g.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                asChild
                size="lg"
                className="w-full mt-6 bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
              >
                <Link to="/inquiry">
                  24시간 내 검증 강사 제안 받기
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
