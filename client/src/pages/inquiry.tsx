import { Phone, Mail, MapPin, Clock, FileCheck, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import InquiryForm, { type InquiryCategory } from "@/components/inquiry-form";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import { company, getInstructorById, getProgramById, getFocusTrackById } from "@/data";

const validTypes: InquiryCategory[] = [
  "hrd",
  "ax-consulting",
  "kgab-senior",
  "publishing-sw",
  "partner",
  "general",
];

export default function Inquiry() {
  const urlParams = new URLSearchParams(window.location.search);
  const programId = urlParams.get("programId");
  const instructorId = urlParams.get("instructorId");
  const typeParam = urlParams.get("type");
  const trackParam = urlParams.get("track");
  const audienceParam = urlParams.get("audience");
  const durationParam = urlParams.get("duration");

  const program = programId ? getProgramById(programId) : undefined;
  const instructor = instructorId ? getInstructorById(instructorId) : undefined;
  const trackMeta = trackParam ? getFocusTrackById(trackParam) : undefined;

  const inquiryType: InquiryCategory =
    typeParam && validTypes.includes(typeParam as InquiryCategory)
      ? (typeParam as InquiryCategory)
      : program
        ? program.category
        : instructor
          ? instructor.category
          : "hrd";

  const isPartner = inquiryType === "partner";

  useDocumentHead({
    title: isPartner
      ? `파트너 강사 등록 · 프로필 업데이트 | ${company.brandName}`
      : `맞춤 제안 · 빠른 섭외 문의 | ${company.brandName}`,
    description: `${company.brandName} 기업교육·강사파견, AI·AX 컨설팅, 시니어 K-GAB, 출판·AI/SW 개발 및 파트너 강사 등록 문의 페이지입니다.`,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="bg-muted/30 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>

          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
              {isPartner
                ? "파트너 강사 등록 · 프로필 업데이트"
                : program
                  ? `${program.title} 문의`
                  : "24시간 맞춤 제안 · 강사 섭외 문의"}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              {isPartner
                ? "기존 이비씨에듀 협력 강사님의 프로필 최신화 및 AI 실무·AX·산업안전·법정의무 신규 파트너 강사님 등록을 환영합니다. (등록비 0원)"
                : "교육 주제·대상·일정만 남겨주시면 영업일 기준 24시간 내 검증 강사 2~3인과 맞춤 제안서를 회신해 드립니다."}
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <InquiryForm
              program={program}
              instructor={instructor}
              inquiryType={inquiryType}
              trackLabel={trackMeta?.label}
              audienceLabel={audienceParam || undefined}
              durationLabel={durationParam || undefined}
            />
          </div>

          {/* Direct Contact Card */}
          <div className="lg:col-span-4 space-y-6">
            <Card data-testid="card-direct-contact">
              <CardHeader>
                <CardTitle className="text-lg">전화 · 이메일 바로 연락</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">대표전화 · FAX (공용)</div>
                    <a
                      href={`tel:${company.contact.phone}`}
                      className="text-primary font-bold text-base hover:underline"
                    >
                      {company.contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">공식 이메일</div>
                    <a
                      href={`mailto:${company.contact.email}`}
                      className="text-primary hover:underline break-all"
                    >
                      {company.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">상담 운영시간</div>
                    <div className="text-muted-foreground">{company.contact.hours}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">사업장 소재지</div>
                    <div className="text-muted-foreground leading-relaxed">{company.address}</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href={`tel:${company.contact.phone}`}>전화 걸기</a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href={`mailto:${company.contact.email}`}>메일 보내기</a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-muted/40" data-testid="card-tax-info">
              <CardContent className="p-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  {isPartner ? (
                    <>
                      <UserPlus className="w-4 h-4 text-primary" />
                      <span>강사 개인정보 · 초상권 보호 원칙</span>
                    </>
                  ) : (
                    <>
                      <FileCheck className="w-4 h-4 text-primary" />
                      <span>기업 · 공공기관 행정 지원</span>
                    </>
                  )}
                </div>
                {isPartner ? (
                  <p className="leading-relaxed">
                    강사 등록 비용은 0원이며, 제출하신 연락처는 웹에 절대 공개되지 않습니다.
                    프로필 게재는 본인 확인 후 반영되며 수정·비공개 요청 시 24시간 내 처리합니다.
                  </p>
                ) : (
                  <p className="leading-relaxed">
                    {company.legalName}({company.businessTypeLabel} · 사업자등록번호{" "}
                    {company.businessRegistrationNumber})는 정식 전자세금계산서 발행 및 기관 제출용
                    제안서·견적서·통장사본·결과보고서 구비를 지원합니다.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
