import { Building2, Landmark, GraduationCap, ClipboardCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { clientRecords, type ClientTrackRecord } from "@/data";

const sectorMeta: Record<
  ClientTrackRecord["sector"],
  { icon: typeof Building2; badgeClass: string }
> = {
  대기업: {
    icon: Building2,
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  금융권: {
    icon: Landmark,
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  "공공·유통·대학": {
    icon: GraduationCap,
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
};

const processSteps = [
  {
    step: "STEP 01",
    title: "현황 진단 · 니즈 분석",
    desc: "기업·기관의 업종, 직급, 현장 이슈를 사전 인터뷰 및 진단 도구로 파악합니다.",
  },
  {
    step: "STEP 02",
    title: "맞춤 설계 · 전문가 매칭",
    desc: "검증된 커리큘럼과 분야별 최적 강사·컨설턴트·개발 인력을 조합해 제안합니다.",
  },
  {
    step: "STEP 03",
    title: "현장 실행 · 실습 중심 운영",
    desc: "이론 주입을 넘어 사례·실습·액션플랜·SW/도서 결과물이 남도록 운영합니다.",
  },
  {
    step: "STEP 04",
    title: "성과 피드백 · 지속 지원",
    desc: "교육품질 체크리스트 기반 결과 보고와 사후 정착·후속 컨설팅을 지원합니다.",
  },
];

export default function ClientsSection() {
  return (
    <section
      id="clients"
      className="py-20 bg-muted/40"
      data-testid="section-clients"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm">
            TRACK RECORD
          </Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            주요 고객사 및 검증된 수행 실적
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            1997년 EBC 출범 이래 국내 대표 대기업·금융기관·공공기관·대학과 함께
            실질적인 성과 창출 프로젝트를 수행해 왔습니다
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {clientRecords.map((record) => {
            const meta = sectorMeta[record.sector];
            const Icon = meta.icon;
            return (
              <Card
                key={record.id}
                className="h-full hover:shadow-md transition-shadow"
                data-testid={`card-client-${record.id}`}
              >
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge className={`${meta.badgeClass} border text-xs`}>
                      <Icon className="w-3 h-3 mr-1" />
                      {record.sector}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1.5">
                    {record.clientName}
                  </h3>
                  <p className="text-sm font-semibold text-primary mb-2.5 leading-snug">
                    {record.projectTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed flex-1">
                    {record.summary}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 4-Step Execution Process */}
        <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            <span className="text-sm font-semibold text-primary">EBC EXECUTION PROCESS</span>
          </div>
          <h3 className="text-2xl font-bold text-center text-foreground mb-8">
            이비씨에듀 맞춤형 교육 · 컨설팅 수행 프로세스
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((item) => (
              <div key={item.step} className="space-y-2">
                <div className="text-xs font-bold text-primary tracking-wider">{item.step}</div>
                <div className="text-base font-bold text-foreground">{item.title}</div>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
