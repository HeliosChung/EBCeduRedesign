import { Button } from "@/components/ui/button";
import { Award, Layers, Building2, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { company } from "@/data";

export default function Hero() {
  return (
    <section id="home" className="gradient-hero py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 text-accent" />
              <span>{company.heritageLabel} · {company.tagline}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight tracking-tight">
              성과로 증명하는<br />
              <span className="text-accent">교육컨설팅 · AX · AI 솔루션</span> 파트너
            </h1>

            <p className="text-lg sm:text-xl text-white/90 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              기업교육·HRD와 산업안전보건교육부터 소상공인·지역 서점 디지털 전환(AX),
              시니어 K-GAB 평생교육, 전문서적 출판 및 AI·SW 개발까지
              조직과 개인의 실질적인 변화를 설계합니다.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button
                asChild
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-8 h-12"
              >
                <Link to="/programs" data-testid="button-explore-courses">
                  4대 핵심 사업 · 프로그램 보기
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/10 backdrop-blur-sm text-white border-white/30 hover:bg-white/20 hover:text-white font-semibold px-8 h-12"
              >
                <Link to="/inquiry" data-testid="button-free-consultation">
                  기업·기관 맞춤 제안 문의
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/20">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-white/15 rounded-xl p-4 text-center">
                  <Award className="h-7 w-7 text-accent mb-2 mx-auto" />
                  <div className="text-white font-bold text-xl" data-testid="stat-heritage">
                    Since 1997
                  </div>
                  <div className="text-white/80 text-xs sm:text-sm mt-1">
                    EBC 출범 · HRD 노하우
                  </div>
                </div>
                <div className="bg-white/15 rounded-xl p-4 text-center">
                  <Layers className="h-7 w-7 text-white mb-2 mx-auto" />
                  <div className="text-white font-bold text-xl" data-testid="stat-pillars">
                    4대 사업 축
                  </div>
                  <div className="text-white/80 text-xs sm:text-sm mt-1">
                    HRD · AX · K-GAB · 출판/SW
                  </div>
                </div>
              </div>
              <div className="bg-white/15 rounded-xl p-5 text-center">
                <Building2 className="h-7 w-7 text-white mb-2 mx-auto" />
                <div className="text-white font-bold text-lg" data-testid="stat-clients">
                  대기업 · 금융권 · 공공기관 수행 실적
                </div>
                <div className="text-white/80 text-xs sm:text-sm mt-1">
                  삼성그룹 · 교보문고 · KOTRA · 웅진 · 주요 금융사·지자체
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
