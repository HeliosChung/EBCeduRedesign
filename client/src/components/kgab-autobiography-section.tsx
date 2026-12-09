import {
  Award,
  BookOpen,
  BookHeart,
  FileCheck2,
  Mic,
  Phone,
  Sparkles,
  Users,
  Video,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { company } from "@/data";
import { cn } from "@/lib/utils";

interface KgabAutobiographySectionProps {
  /** Compact padding when embedded inside a page container like /about or /programs */
  embedded?: boolean;
  className?: string;
}

const PATENTS = [
  {
    no: "특허 출원 1호 · 10-2026-0235494",
    icon: Mic,
    title: "음성 구술 서사 평준화 · 주체적 편집권 인증 · 5차원 생애사 아카이빙",
    summary:
      "제임스 비렌(James E. Birren) 지시적 자서전(GAB) 이론을 AI 파이프라인으로 구현. 음성 구술에서 사건·감각·감정을 추출해 1,200~1,500자로 서사를 평준화하고, 저자 본인의 주체적 퇴고('빨간 펜 3단어 수술' · 원저자 음성 승인)를 통과한 원고를 실물 종이책(POD)으로 출판합니다.",
  },
  {
    no: "특허 출원 2호 · 10-2026-0255126",
    icon: Users,
    title: "무설정 초대 링크 · 한국어 호칭·조사 결합 · 침묵 복원 세대공감 대화 자서전",
    summary:
      "복잡한 앱 설치나 로그인 없이 초대 링크 하나로 가족·세대가 함께 대화하며, 시니어의 말 멈춤(침묵)을 복원하는 누적 구술 및 음향 인터록 기술로 자연스러운 세대공감 대화 자서전을 완성합니다.",
  },
  {
    no: "특허 출원 3호 · 10-2026-0255128",
    icon: Video,
    title: "사진·짧은 영상 멀티모달 장면 산책 · 무서버 온디바이스 영상 자서전 자동 생성",
    summary:
      "옛 사진과 짧은 영상을 보며 추억을 구술하는 2단계 터치 · 단일 행동 유도(HCAI) UX로, 서버 전송 부담 없이 기기 내에서 실물 종이책뿐 아니라 온디바이스 영상 자서전까지 자동 생성합니다.",
  },
];

const CURRICULUM_BLOCKS = [
  {
    block: "BLOCK 01",
    weeks: "1~3주차",
    title: "기반 다지기",
    items: [
      "1주 · 관계 열기: 잊혔던 내 이름 석 자 (프롤로그)",
      "2주 · 뿌리와 줄기: 가계도와 옛집 (사모곡 에세이)",
      "3주 · 땀과 결실: 첫 월급봉투 · 생존 영웅 서사",
    ],
  },
  {
    block: "BLOCK 02",
    weeks: "4~6주차",
    title: "자아의 심화",
    items: [
      "4주 · 나의 길: 가사·돌봄까지 품격 있는 직업사",
      "5주 · 몸의 기록: 신체 지도 · 몸에 바치는 헌사",
      "6주 · 이름 석 자: 누구의 부모가 아닌 독립 자아 선언문",
    ],
  },
  {
    block: "BLOCK 03",
    weeks: "7~8주차",
    title: "치유와 통합",
    items: [
      "7주 · 인생의 사계: 상실과 회복 · 킨츠기 화해록",
      "8주 · 마음의 북극성: 원칙과 섭리 · 좌우명 철학 에세이",
    ],
  },
  {
    block: "BLOCK 04",
    weeks: "9~10주차",
    title: "미래와 완성",
    items: [
      "9주 · 내일의 청사진: 향후 10년 일·놀이·사랑 · 레거시 편지",
      "10주 · 서사의 완성: 에필로그·목차·실물 종이책(POD)·영상 자서전 출판",
    ],
  },
];

const OPERATION_PILLARS = [
  "3:7 황금률 수업 설계 (이론 35분 · 실습·낭독 70분)",
  "심리적 안전망 3불 원칙 (불비판 · 불충고 · 불누설)",
  "수료생 전원 10편 원고(편당 1,200~1,500자) 실물 POD 종이책·ePub3 완성",
  "공공도서관 · 노인복지관 · 평생학습관 · 기업 은퇴설계 · 강사 양성과정 맞춤 운영",
];

export default function KgabAutobiographySection({
  embedded = false,
  className,
}: KgabAutobiographySectionProps) {
  const officePhone = company.contact.phone || "02-6263-0487";

  const content = (
    <div
      className={cn(
        "rounded-2xl border-2 border-[#0C4DA2]/20 bg-gradient-to-br from-[#0C4DA2]/[0.04] via-white to-amber-50/60 shadow-md overflow-hidden max-w-full",
        className,
      )}
      data-testid="section-kgab-flagship"
    >
      {/* Top Executive Header Banner */}
      <div className="bg-gradient-to-r from-[#093574] via-[#0C4DA2] to-[#1558B0] text-white p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge className="bg-amber-400 text-slate-950 hover:bg-amber-400 font-bold text-xs px-3 py-1">
            <Sparkles className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
            특화 직영 프로그램 · 개발자 직강
          </Badge>
          <Badge
            variant="outline"
            className="border-white/35 bg-white/10 text-white text-xs font-semibold px-3 py-1"
          >
            <FileCheck2 className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
            관련 특허 3건 출원
          </Badge>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-snug break-keep">
          K-GAB · AI와 함께하는 자서전 쓰기 과정
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-white/90 leading-relaxed max-w-3xl break-keep">
          제임스 비렌(James E. Birren) 지시적 자서전 이론과 자체 개발 AI 음성 구술·영상 자서전
          특허 파이프라인을 결합해, 글쓰기 경험이 없는 시니어·중장년·은퇴예정자도 10주 만에
          품격 있는 실물 종이책과 영상 자서전을 완성하는 이비씨에듀 독점 직영 과정입니다.
        </p>

        {/* Director & Developer Credentials Strip */}
        <div className="mt-5 rounded-xl bg-white/12 backdrop-blur-xs border border-white/20 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-200 flex items-center justify-center flex-shrink-0">
              <BookHeart className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-amber-200 uppercase tracking-wide">
                주 담당자 및 개발·운영 총괄
              </div>
              <div className="text-base sm:text-lg font-bold text-white leading-snug break-keep">
                정승일 박사{" "}
                <span className="text-sm font-medium text-white/85">
                  (이비씨에듀 이사 · 과정 직접 개발 및 운영)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-white/80 mt-0.5 leading-snug break-keep">
                한양대 경영학 박사 · 연세대 HRD 석사 · 교보생명·교보문고 31년 · 사회복지사 1급 · 평생교육사 · 『AI 자서전 수업』 시리즈 저자
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 flex-shrink-0">
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-white font-medium">
              직접 개발·직강
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-white font-medium">
              10주 표준 · 특강 가능
            </span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 sm:p-7 lg:p-8 space-y-7">
        {/* Core Competitiveness: 3 Patents */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0C4DA2] flex-shrink-0" />
              <h3 className="text-lg sm:text-xl font-bold text-foreground break-keep">
                핵심 경쟁력 · 관련 특허 3건 출원 기반 AI 자서전 집필 프로세스
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#0C4DA2] bg-[#0C4DA2]/10 px-2.5 py-1 rounded-full">
              자체 개발 독점 파이프라인
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {PATENTS.map((patent) => {
              const Icon = patent.icon;
              return (
                <Card
                  key={patent.no}
                  className="w-full min-w-0 bg-white border border-[#0C4DA2]/15 shadow-2xs"
                >
                  <CardContent className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-[#0C4DA2]/10 text-[#0C4DA2] text-xs font-bold"
                      >
                        {patent.no}
                      </Badge>
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-foreground leading-snug break-keep whitespace-normal">
                      {patent.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed break-keep whitespace-normal">
                      {patent.summary}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* 4-Block 10-Week Curriculum Summary */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#0C4DA2] flex-shrink-0" />
              <h3 className="text-lg sm:text-xl font-bold text-foreground break-keep">
                단계별 10주 표준 커리큘럼 요약 (4개 블록 · 10편 완성)
              </h3>
            </div>
            <span className="text-xs text-muted-foreground">
              기관 일정에 맞춰 1일 특강 · 4주 압축 · 10주 정규 맞춤 편성
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 adaptive-grid-2 lg:grid-cols-4 gap-3.5">
            {CURRICULUM_BLOCKS.map((blk) => (
              <div
                key={blk.block}
                className="w-full min-w-0 rounded-xl bg-slate-50/90 border border-border p-4 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold text-[#0C4DA2] tracking-wider">
                    {blk.block}
                  </span>
                  <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {blk.weeks}
                  </span>
                </div>
                <h4 className="text-base font-bold text-foreground mb-2.5 break-keep leading-snug">
                  {blk.title}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground flex-1">
                  {blk.items.map((line, idx) => (
                    <li key={idx} className="leading-snug break-keep whitespace-normal">
                      • {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Operation Quality Points */}
        <div className="rounded-xl bg-white border border-border/80 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
            <Award className="w-4 h-4 text-[#0C4DA2] flex-shrink-0" />
            <span>K-GAB 직영 운영 원칙 및 산출물</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 adaptive-grid-2 gap-2.5">
            {OPERATION_PILLARS.map((point, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-foreground/90 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#0C4DA2] flex-shrink-0 mt-0.5" />
                <span className="break-keep whitespace-normal leading-snug">{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA Buttons (>= 48px HCD touch targets) */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 adaptive-grid-2 gap-3">
          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full h-full min-w-0 min-h-[48px] py-3 px-4 border-2 border-[#0C4DA2] text-[#0C4DA2] hover:bg-[#0C4DA2] hover:text-white active:scale-[0.99] font-bold break-keep whitespace-normal leading-snug touch-manipulation"
            data-testid="button-kgab-call"
          >
            <a href={`tel:${officePhone}`}>
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>섭외 및 과정 문의 · {officePhone}</span>
            </a>
          </Button>

          <Button
            asChild
            size="lg"
            className="w-full h-full min-w-0 min-h-[48px] py-3 px-4 bg-[#0C4DA2] hover:bg-[#093B7E] active:scale-[0.99] text-white font-bold shadow-sm break-keep whitespace-normal leading-snug touch-manipulation"
            data-testid="button-kgab-inquiry"
          >
            <Link to="/inquiry?type=kgab-senior&track=special&programId=kgab-senior-autobiography">
              <span>과정 커리큘럼 문의하기</span>
              <ArrowRight className="w-4 h-4 flex-shrink-0" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <section
      id="kgab-autobiography"
      className="py-16 lg:py-20 bg-background border-b border-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{content}</div>
    </section>
  );
}
