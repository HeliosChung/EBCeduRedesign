import { useMemo, useState } from "react";
import { Building2, Landmark, GraduationCap, Library, ChevronDown, ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ClientLogoBadge from "@/components/client-logo-badge";
import { clientRecords, type ClientTrackRecord } from "@/data";
import { cn } from "@/lib/utils";

type Sector = ClientTrackRecord["sector"];
type Filter = "전체" | Sector;

const FILTERS: Filter[] = ["전체", "대기업", "금융권", "공공·정부", "유통·대학"];
const INITIAL_COUNT = 8;

const sectorMeta: Record<Sector, { icon: typeof Building2; badgeClass: string }> = {
  대기업: { icon: Building2, badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  금융권: { icon: Landmark, badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  "공공·정부": { icon: Library, badgeClass: "bg-amber-100 text-amber-900 border-amber-200" },
  "유통·대학": { icon: GraduationCap, badgeClass: "bg-purple-100 text-purple-800 border-purple-200" },
};

const processSteps = [
  { step: "STEP 01", title: "현황 진단 · 니즈 분석", desc: "기업·기관의 업종, 직급, 현장 이슈를 사전 인터뷰 및 진단 도구로 파악합니다." },
  { step: "STEP 02", title: "맞춤 설계 · 전문가 매칭", desc: "검증된 커리큘럼과 분야별 최적 강사·컨설턴트·개발 인력을 조합해 제안합니다." },
  { step: "STEP 03", title: "현장 실행 · 실습 중심 운영", desc: "이론 주입에 그치지 않고 사례·실습·액션플랜·SW/도서 결과물이 남도록 운영합니다." },
  { step: "STEP 04", title: "성과 피드백 · 사후 지원", desc: "교육품질 체크리스트 기반 결과 보고와 사후 정착·후속 컨설팅을 지원합니다." },
];

export function ClientRecordCard({ record }: { record: ClientTrackRecord }) {
  const [open, setOpen] = useState(false);
  const meta = sectorMeta[record.sector];
  const Icon = meta.icon;
  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-expanded={open}
      className={cn(
        "group w-full min-w-0 min-h-[48px] cursor-pointer touch-manipulation text-left rounded-xl border bg-card p-3 sm:p-4",
        "flex flex-col items-center gap-2 transition-all active:scale-[0.99] hover:shadow-md",
        open ? "border-primary/60 shadow-md" : "border-border",
      )}
      data-testid={`card-client-${record.id}`}
    >
      <Badge className={`${meta.badgeClass} border text-[11px] self-start`}>
        <Icon className="w-3 h-3 mr-1 flex-shrink-0" />
        {record.sectorBadge || record.sector}
      </Badge>
      <div className="flex h-14 w-full items-center justify-center">
        <ClientLogoBadge id={record.id} label={record.clientName} />
      </div>
      <h3 className="w-full text-center text-sm sm:text-base font-bold text-foreground break-keep whitespace-normal leading-snug">
        {record.clientName}
      </h3>
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
        {open ? "접기" : "진행과정 보기"}
        <ChevronDown className={cn("w-4 h-4 transition-transform", open && "rotate-180")} />
      </span>
      <div
        className={cn(
          "grid w-full transition-all duration-300 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden min-h-0">
          <div className="mt-1 pt-3 border-t border-border space-y-2.5 text-left">
            <div>
              <div className="text-[11px] font-bold text-muted-foreground">교육 과정명</div>
              <p className="text-sm sm:text-base font-bold text-primary leading-snug break-keep whitespace-normal">
                {record.projectTitle}
              </p>
            </div>
            <div>
              <div className="text-[11px] font-bold text-muted-foreground">세부 수행 내용</div>
              <p className="text-sm sm:text-base text-foreground/90 leading-relaxed break-keep whitespace-normal">
                {record.summary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function ClientsSection() {
  const [filter, setFilter] = useState<Filter>("전체");
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(
    () => (filter === "전체" ? clientRecords : clientRecords.filter((r) => r.sector === filter)),
    [filter],
  );
  const limited = filter === "전체" && !showAll;
  const visible = limited ? filtered.slice(0, INITIAL_COUNT) : filtered;
  const extra = filtered.length - INITIAL_COUNT;

  return (
    <section id="clients" className="py-16 sm:py-20 bg-muted/40" data-testid="section-clients">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-10">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm">
            TRACK RECORD
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3 break-keep">
            주요 고객사 및 검증된 수행 실적
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto break-keep">
            로고를 누르면 해당 기관과 진행한 교육 과정과 수행 내용을 확인할 수 있습니다
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-6" role="tablist" aria-label="수행실적 분야 필터">
          {FILTERS.map((f) => {
            const count = f === "전체" ? clientRecords.length : clientRecords.filter((r) => r.sector === f).length;
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(f);
                  setShowAll(false);
                }}
                className={cn(
                  "min-h-[44px] min-w-[44px] px-4 rounded-full border text-sm font-semibold cursor-pointer touch-manipulation transition-colors",
                  active ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border hover:bg-muted",
                )}
                data-testid={`filter-client-${f}`}
              >
                {f}
                {f === "전체" ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-start adaptive-grid-2 mb-6">
          {visible.map((record) => (
            <ClientRecordCard key={record.id} record={record} />
          ))}
        </div>

        {filter === "전체" && extra > 0 && (
          <div className="flex justify-center mb-14">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="min-h-[48px] px-6 rounded-full border border-primary text-primary font-semibold text-sm sm:text-base cursor-pointer touch-manipulation active:scale-[0.99] hover:bg-primary/5 inline-flex items-center gap-1.5"
              data-testid="button-clients-more"
            >
              {showAll ? "수행실적 접기" : `전체 수행실적 더보기 (${extra}개 추가)`}
              <ChevronDown className={cn("w-4 h-4 transition-transform", showAll && "rotate-180")} />
            </button>
          </div>
        )}
        {!(filter === "전체" && extra > 0) && <div className="mb-14" />}

        {/* 4-Step Execution Process */}
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-8 lg:p-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            <span className="text-sm font-semibold text-primary">EBC EXECUTION PROCESS</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-center text-foreground mb-8 break-keep">
            이비씨에듀의 맞춤형 교육 · 컨설팅 수행 프로세스
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((item) => (
              <div key={item.step} className="space-y-2 min-w-0">
                <div className="text-xs font-bold text-primary tracking-wider">{item.step}</div>
                <div className="text-base font-bold text-foreground break-keep">{item.title}</div>
                <p className="text-sm text-muted-foreground leading-relaxed break-keep">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
