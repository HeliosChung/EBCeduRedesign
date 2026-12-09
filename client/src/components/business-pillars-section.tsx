import { useState } from "react";
import { Briefcase, TrendingUp, BookHeart, Cpu, CheckCircle2, ArrowRight, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { businessPillars, type BusinessPillar, type PillarKey } from "@/data";
import { cn } from "@/lib/utils";

const pillarIcons: Record<PillarKey, typeof Briefcase> = {
  hrd: Briefcase,
  "ax-consulting": TrendingUp,
  "kgab-senior": BookHeart,
  "publishing-sw": Cpu,
};

const accentStyles: Record<
  BusinessPillar["accentColor"],
  { badge: string; border: string; check: string; text: string }
> = {
  primary: { badge: "bg-primary/10 text-primary", border: "hover:border-primary/50", check: "text-primary", text: "text-primary" },
  emerald: { badge: "bg-emerald-100 text-emerald-800", border: "hover:border-emerald-500/50", check: "text-emerald-600", text: "text-emerald-700" },
  amber: { badge: "bg-amber-100 text-amber-900", border: "hover:border-amber-500/50", check: "text-amber-600", text: "text-amber-700" },
  purple: { badge: "bg-purple-100 text-purple-800", border: "hover:border-purple-500/50", check: "text-purple-600", text: "text-purple-700" },
};

const BRAND = "#0C4DA2";
const ACCENT: Record<PillarKey, string> = {
  hrd: "#38A3FF",
  "ax-consulting": "#10B981",
  "kgab-senior": "#F59E0B",
  "publishing-sw": "#A855F7",
};

/** 120px 커스텀 벡터 배너 (브랜드 #0C4DA2 + 영역별 포인트 컬러) */
function PillarVectorBanner({ id }: { id: PillarKey }) {
  const a = ACCENT[id];
  return (
    <svg
      viewBox="0 0 400 120"
      preserveAspectRatio="xMidYMid slice"
      className="block w-full h-[120px]"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`pg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#082F66" />
          <stop offset="0.6" stopColor={BRAND} />
          <stop offset="1" stopColor={a} stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <rect width="400" height="120" fill={`url(#pg-${id})`} />
      <circle cx="360" cy="14" r="70" fill="#fff" opacity="0.06" />
      <circle cx="30" cy="120" r="60" fill="#fff" opacity="0.05" />

      {id === "hrd" && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={110 + i * 40} y={92 - (i + 1) * 14} width="26" height={(i + 1) * 14} rx="4" fill="#fff" opacity={0.25 + i * 0.15} />
          ))}
          <path d="M118 70 L158 56 L198 60 L238 38 L278 24" fill="none" stroke={a} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="278" cy="24" r="7" fill="#fff" stroke={a} strokeWidth="4" />
          <g fill="#fff">
            <circle cx="52" cy="46" r="10" />
            <path d="M34 82 C34 66 70 66 70 82Z" />
            <circle cx="78" cy="52" r="8" opacity="0.7" />
            <path d="M64 82 C64 70 92 70 92 82Z" opacity="0.7" />
          </g>
        </g>
      )}

      {id === "ax-consulting" && (
        <g>
          <path d="M60 86 L120 62 L170 72 L230 38 L300 30 L350 18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          {[[60, 86], [120, 62], [170, 72], [230, 38], [300, 30], [350, 18]].map(([x, y]) => (
            <circle key={`${x}`} cx={x} cy={y} r="7" fill={a} stroke="#fff" strokeWidth="3" />
          ))}
          <g transform="translate(300 78)" fill="none" stroke="#fff" strokeWidth="4" opacity="0.8">
            <circle r="13" />
            <circle r="5" />
            {[0, 45, 90, 135].map((r) => (
              <line key={r} x1="-19" y1="0" x2="19" y2="0" transform={`rotate(${r})`} strokeLinecap="round" />
            ))}
          </g>
        </g>
      )}

      {id === "kgab-senior" && (
        <g>
          <path d="M120 40 C150 30 180 34 200 48 C220 34 250 30 280 40 V92 C250 82 220 86 200 100 C180 86 150 82 120 92Z" fill="#fff" opacity="0.92" />
          <path d="M200 48 V100" stroke={BRAND} strokeWidth="3" />
          <g stroke={BRAND} strokeWidth="3" strokeLinecap="round" opacity="0.5">
            <path d="M136 54 H184 M136 66 H184 M136 78 H176" />
            <path d="M216 54 H264 M216 66 H264 M216 78 H256" />
          </g>
          <circle cx="320" cy="30" r="14" fill={a} />
          <g stroke={a} strokeWidth="3" strokeLinecap="round">
            <path d="M320 6 V0 M344 30 H352 M296 30 H288 M337 13 L343 7 M303 13 L297 7" />
          </g>
          <g transform="translate(70 70)" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
            <path d="M0 -10 V10" />
            <path d="M-12 -4 V4 M12 -4 V4" opacity="0.7" />
            <path d="M-22 0 V0 M22 0 V0" />
          </g>
        </g>
      )}

      {id === "publishing-sw" && (
        <g>
          <rect x="110" y="22" width="180" height="82" rx="10" fill="#0A1E44" opacity="0.7" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="126" cy="36" r="4" fill="#F87171" />
          <circle cx="140" cy="36" r="4" fill="#FBBF24" />
          <circle cx="154" cy="36" r="4" fill="#34D399" />
          <path d="M150 62 L130 78 L150 94" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M250 62 L270 78 L250 94" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M214 56 L186 100" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <rect x="316" y="34" width="38" height="52" rx="4" fill="#fff" opacity="0.9" />
          <path d="M324 46 H346 M324 56 H346 M324 66 H338" stroke={BRAND} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

function PillarCard({ pillar }: { pillar: BusinessPillar }) {
  const [open, setOpen] = useState(false);
  const Icon = pillarIcons[pillar.id];
  const style = accentStyles[pillar.accentColor];
  return (
    <Card
      className={cn("flex flex-col overflow-hidden border-2 transition-all duration-300 hover:shadow-lg min-w-0", style.border)}
      data-testid={`card-pillar-${pillar.id}`}
    >
      <PillarVectorBanner id={pillar.id} />

      <div className="p-4 sm:p-5 flex flex-col gap-2 min-w-0">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className={cn("text-xs font-semibold", style.badge)}>
            PILLAR {pillar.order}
          </Badge>
          <Icon className={cn("w-4 h-4", style.text)} />
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-foreground break-keep leading-snug">{pillar.title}</h3>
        <p className="text-sm sm:text-base font-medium text-primary break-keep leading-snug">{pillar.subtitle}</p>
        <p className="text-xs sm:text-sm text-muted-foreground break-keep leading-snug">
          <span className="font-semibold text-foreground">주요 대상:</span> {pillar.targetAudience}
        </p>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-2 w-full min-h-[48px] px-4 rounded-lg border border-primary/30 bg-primary/5 text-primary font-semibold text-sm sm:text-base cursor-pointer touch-manipulation active:scale-[0.99] hover:bg-primary/10 inline-flex items-center justify-center gap-1.5"
          data-testid={`button-pillar-toggle-${pillar.id}`}
        >
          {open ? "접기" : "세부 커리큘럼 및 문의 보기"}
          <ChevronDown className={cn("w-4 h-4 transition-transform", open && "rotate-180")} />
        </button>

        <div className={cn("grid transition-all duration-300 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
          <div className="overflow-hidden min-h-0">
            <div className="pt-3 space-y-4">
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed break-keep">{pillar.description}</p>
              <ul className="space-y-2.5">
                {pillar.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start text-sm text-foreground">
                    <CheckCircle2 className={cn("w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0", style.check)} />
                    <span className="break-keep min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button asChild variant="outline" className="flex-1 min-h-[48px] touch-manipulation">
                  <Link to={`/programs?pillar=${pillar.id}`} data-testid={`button-pillar-programs-${pillar.id}`}>
                    관련 프로그램 보기
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Link>
                </Button>
                <Button asChild className="flex-1 min-h-[48px] touch-manipulation">
                  <Link to={`/inquiry?type=${pillar.inquiryType}`} data-testid={`button-pillar-inquiry-${pillar.id}`}>
                    맞춤 상담 문의
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function BusinessPillarsSection() {
  return (
    <section id="business" className="py-16 sm:py-20 bg-background" data-testid="section-business-pillars">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-14">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm">
            CORE BUSINESS
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4 break-keep">
            이비씨에듀 4대 핵심 사업 영역
          </h2>
          <p className="text-base sm:text-xl text-muted-foreground max-w-3xl mx-auto break-keep">
            교육컨설팅 · 출판 · 소프트웨어 개발 역량을 하나로 결합해 기업·공공기관·소상공인·시니어의 지속 가능한 성장을 지원합니다
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 lg:gap-8 items-start">
          {businessPillars.map((pillar) => (
            <PillarCard key={pillar.id} pillar={pillar} />
          ))}
        </div>
      </div>
    </section>
  );
}
