import { Button } from "@/components/ui/button";
import { Users, Star, GraduationCap } from "lucide-react";
import { Link } from "wouter";

export default function Hero() {
  return (
    <section id="home" className="gradient-hero py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              전문 교육의<br />
              <span className="text-accent">새로운 기준</span>
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              최고의 강사진과 체계적인 커리큘럼으로<br />
              여러분의 성공을 이끌어갑니다
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button asChild>
                <Link 
                  to="/programs" 
                  data-testid="button-explore-courses"
                  className="bg-accent text-accent-foreground px-8 py-4 rounded-lg font-semibold hover:bg-accent/90 transition-all transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium"
                >
                  강의 둘러보기
                </Link>
              </Button>
              <Button asChild>
                <Link 
                  to="/inquiry" 
                  data-testid="button-free-consultation"
                  className="bg-white/10 backdrop-blur-sm text-white border border-white/20 px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium"
                >
                  무료 상담신청
                </Link>
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white/20 rounded-lg p-4 text-center">
                  <Users className="h-8 w-8 text-white mb-2 mx-auto" />
                  <div className="text-white font-semibold" data-testid="stat-students">10,000+</div>
                  <div className="text-white/80 text-sm">수강생</div>
                </div>
                <div className="bg-white/20 rounded-lg p-4 text-center">
                  <Star className="h-8 w-8 text-accent mb-2 mx-auto" />
                  <div className="text-white font-semibold" data-testid="stat-rating">4.9/5</div>
                  <div className="text-white/80 text-sm">만족도</div>
                </div>
              </div>
              <div className="bg-white/20 rounded-lg p-4 text-center">
                <GraduationCap className="h-8 w-8 text-white mb-2 mx-auto" />
                <div className="text-white font-semibold" data-testid="stat-instructors">50+</div>
                <div className="text-white/80 text-sm">전문 강사진</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
