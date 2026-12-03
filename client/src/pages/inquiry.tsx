import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import InquiryForm from "@/components/inquiry-form";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import { getInstructorById, getProgramById } from "@/data";

export default function Inquiry() {
  const urlParams = new URLSearchParams(window.location.search);
  const programId = urlParams.get("programId");
  const instructorId = urlParams.get("instructorId");
  const typeParam = urlParams.get("type");

  const program = programId ? getProgramById(programId) : undefined;
  const instructor = instructorId ? getInstructorById(instructorId) : undefined;

  const inquiryType: "general" | "consultation" | "reservation" =
    typeParam === "consultation" || typeParam === "reservation" || typeParam === "general"
      ? typeParam
      : program
        ? "reservation"
        : "general";

  useDocumentHead({
    title: "문의하기 | 이비씨에듀",
    description:
      "전문 교육과 강사진에 대한 문의사항을 남겨주시면 빠르게 답변드리겠습니다.",
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="bg-muted/30 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>

          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {program
                ? `${program.title} 수강신청`
                : instructor
                  ? `${instructor.name} 강사님 문의`
                  : "문의하기"}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {program
                ? `${program.title} 과정에 대한 수강신청 문의를 남겨주시면 빠르게 답변드리겠습니다.`
                : instructor
                  ? `${instructor.name} 강사님(${instructor.title})의 강의에 대한 문의를 남겨주세요.`
                  : "궁금한 사항이나 상담 요청이 있으시면 언제든지 문의해주세요. 전문 상담원이 빠르게 답변드리겠습니다."}
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <InquiryForm
          program={program}
          instructor={instructor}
          inquiryType={inquiryType}
        />
      </main>

      <Footer />
    </div>
  );
}
