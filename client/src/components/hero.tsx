import { Button } from "@/components/ui/button";
import { Award, ShieldCheck, Building2, Sparkles, ArrowRight, Phone } from "lucide-react";
import { Link } from "wouter";
import { company } from "@/data";
import { assetUrl } from "@/lib/utils";

export default function Hero() {
  const scrollToMatch = () => {
    const el = document.getElementById("ebc-match");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="gradient-hero py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 max-w-full px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs sm:text-sm font-medium mb-6 break-keep whitespace-normal leading-snug">
              <Sparkles className="w-4 h-4 text-accent flex-shrink-0" />
              <span>{company.heritageLabel} · 기업교육컨설팅 · 검증 강사파견 전문기업</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight tracking-tight">
              검증된 강사, 성과로 증명하는<br />
              <span className="text-accent">기업교육 · 강사파견 · AX</span> 파트너
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              <strong>① 리더십·소통</strong>, <strong>② 직무·HRD·산업안전</strong>,{" "}
              <strong>③ AI·경영트렌드(AX)</strong> 주력 3대 분야를 중심으로 7대 영역 21점
              자체 검증을 거친 전문 강사진을 24시간 내 맞춤 큐레이션합니다.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start">
              <Button
                type="button"
                size="lg"
                onClick={scrollToMatch}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-5 sm:px-7 min-h-[48px] h-auto py-3 whitespace-normal break-keep leading-snug"
                data-testid="button-ebc-match-hero"
              >
                1분 맞춤 강사 · 과정 찾기
                <ArrowRight className="w-4 h-4 ml-1 flex-shrink-0" />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/10 backdrop-blur-sm text-white border-white/30 hover:bg-white/20 hover:text-white font-semibold px-5 sm:px-7 min-h-[48px] h-auto py-3 whitespace-normal break-keep leading-snug"
              >
                <Link to="/inquiry" data-testid="button-free-consultation">
                  24시간 빠른 섭외 · 제안 문의
                </Link>
              </Button>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm text-white/80">
              <a
                href={`tel:${company.contact.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-accent" />
                직통 상담: <strong className="text-white">{company.contact.phone}</strong>
              </a>
              <span>• 영업일 24시간 내 맞춤 제안서 회신</span>
            </div>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 sm:p-7 border border-white/20">
              <div className="bg-white/95 rounded-xl px-3.5 sm:px-4 py-2.5 mb-4 shadow-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
                <picture className="flex items-center flex-shrink-0">
                  <source srcSet={assetUrl("/images/brand/ebcedu-ci.webp")} type="image/webp" />
                  <img
                    src={assetUrl("/images/brand/ebcedu-ci.png")}
                    alt="이비씨에듀(EBC EDU) 공식 CI"
                    className="h-9 sm:h-10 w-auto object-contain select-none"
                  />
                </picture>
                <div className="text-right min-w-0">
                  <div className="text-sm font-bold text-[#0C4DA2] leading-tight break-keep">
                    {company.brandName}
                  </div>
                  <div className="text-[11px] text-slate-500 leading-tight mt-0.5 break-keep">
                    Executive Business Consulting
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 adaptive-grid-2 gap-3 sm:gap-4 mb-4">
                <div className="w-full min-w-0 bg-white/15 rounded-xl p-4 text-center break-keep whitespace-normal leading-snug">
                  <Award className="h-7 w-7 text-accent mb-2 mx-auto" />
                  <div className="text-white font-bold text-xl" data-testid="stat-heritage">
                    Since 1997
                  </div>
                  <div className="text-white/80 text-xs sm:text-sm mt-1 break-keep leading-snug">
                    EBC 출범 · HRD 컨설팅
                  </div>
                </div>
                <div className="w-full min-w-0 bg-white/15 rounded-xl p-4 text-center break-keep whitespace-normal leading-snug">
                  <ShieldCheck className="h-7 w-7 text-white mb-2 mx-auto" />
                  <div className="text-white font-bold text-xl" data-testid="stat-qa">
                    7대 영역 QA
                  </div>
                  <div className="text-white/80 text-xs sm:text-sm mt-1 break-keep leading-snug">
                    21점 자체 검증 강사파견
                  </div>
                </div>
              </div>
              <div className="bg-white/15 rounded-xl p-4 sm:p-5 text-center mb-4 break-keep">
                <Building2 className="h-7 w-7 text-white mb-2 mx-auto" />
                <div className="text-white font-bold text-base sm:text-lg leading-snug" data-testid="stat-clients">
                  대기업 · 금융권 · 공공기관 수행 실적
                </div>
                <div className="text-white/80 text-xs sm:text-sm mt-1 leading-snug">
                  삼성그룹 · 교보문고 · KOTRA · 웅진 · 주요 금융사·지자체
                </div>
              </div>
              <div className="grid grid-cols-3 adaptive-grid-3 gap-2 text-center text-xs text-white/90">
                <Link
                  to="/programs?track=leadership"
                  className="w-full min-w-0 min-h-[44px] flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-lg py-2 px-2 transition-colors font-medium break-keep whitespace-normal leading-snug"
                >
                  ① 리더십·소통
                </Link>
                <Link
                  to="/programs?track=hrd-job"
                  className="w-full min-w-0 min-h-[44px] flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-lg py-2 px-2 transition-colors font-medium break-keep whitespace-normal leading-snug"
                >
                  ② 직무·HRD·안전
                </Link>
                <Link
                  to="/programs?track=ai-trend"
                  className="w-full min-w-0 min-h-[44px] flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-lg py-2 px-2 transition-colors font-medium break-keep whitespace-normal leading-snug"
                >
                  ③ AI·경영트렌드
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
