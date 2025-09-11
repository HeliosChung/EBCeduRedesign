import Header from "@/components/header";
import Hero from "@/components/hero";
import InstructorSection from "@/components/instructor-section";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <title>이비씨에듀 - 전문 교육의 새로운 기준</title>
      <meta name="description" content="최고의 강사진과 체계적인 커리큘럼으로 여러분의 성공을 이끌어가는 전문 교육기관 이비씨에듀입니다." />
      <Header />
      <Hero />
      <InstructorSection />
      <Footer />
    </div>
  );
}
