import Header from "@/components/header";
import Hero from "@/components/hero";
import EbcMatchWidget from "@/components/ebc-match-widget";
import InstructorSection from "@/components/instructor-section";
import KgabAutobiographySection from "@/components/kgab-autobiography-section";
import QaGuaranteeSection from "@/components/qa-guarantee-section";
import BusinessPillarsSection from "@/components/business-pillars-section";
import ClientsSection from "@/components/clients-section";
import Footer from "@/components/footer";
import { useDocumentHead } from "@/hooks/use-document-head";
import { company } from "@/data";

export default function Home() {
  useDocumentHead({
    title: `${company.brandName}(${company.brandNameEn}) - ${company.tagline}`,
    description: company.description,
  });

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <EbcMatchWidget />
        <InstructorSection />
        <KgabAutobiographySection />
        <QaGuaranteeSection />
        <BusinessPillarsSection />
        <ClientsSection />
      </main>
      <Footer />
    </div>
  );
}
