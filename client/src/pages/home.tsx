import Header from "@/components/header";
import Hero from "@/components/hero";
import BusinessPillarsSection from "@/components/business-pillars-section";
import ClientsSection from "@/components/clients-section";
import InstructorSection from "@/components/instructor-section";
import Footer from "@/components/footer";
import { useDocumentHead } from "@/hooks/use-document-head";
import { company } from "@/data";

export default function Home() {
  useDocumentHead({
    title: `${company.brandName}(${company.brandNameEn}) - ${company.tagline}`,
    description: company.description,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <BusinessPillarsSection />
        <ClientsSection />
        <InstructorSection />
      </main>
      <Footer />
    </div>
  );
}
