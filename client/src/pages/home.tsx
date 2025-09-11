import Header from "@/components/header";
import Hero from "@/components/hero";
import InstructorSection from "@/components/instructor-section";
import { FeaturedTestimonials } from "@/components/testimonials-section";
import Footer from "@/components/footer";
import { useDocumentHead } from "@/hooks/use-document-head";

export default function Home() {
  useDocumentHead({
    title: "이비씨에듀 - 전문 교육의 새로운 기준",
    description: "최고의 강사진과 체계적인 커리큘럼으로 여러분의 성공을 이끌어가는 전문 교육기관 이비씨에듀입니다."
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <InstructorSection />
      <FeaturedTestimonials />
      <Footer />
    </div>
  );
}
