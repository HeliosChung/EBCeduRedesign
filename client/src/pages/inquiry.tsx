import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Phone, Mail, MapPin, Clock, FileCheck, UserPlus, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import InquiryForm, { type InquiryCategory } from "@/components/inquiry-form";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import { company, getInstructorById, getProgramById, getFocusTrackById } from "@/data";
import { getCleanedInstructorById, type CleanedInstructor } from "@/services/api";

const validTypes: InquiryCategory[] = [
  "instructor_booking",
  "curriculum",
  "unlisted_request",
  "urgent",
  "qna",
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
  const instructorNameParam = urlParams.get("instructorName") || undefined;
  const categoryParam = urlParams.get("category") || undefined;
  const typeParam = urlParams.get("type");
  const trackParam = urlParams.get("track");
  const audienceParam = urlParams.get("audience");
  const durationParam = urlParams.get("duration");

  const program = programId ? getProgramById(programId) : undefined;
  const curatedInstructor = instructorId ? getInstructorById(instructorId) : undefined;
  const trackMeta = trackParam ? getFocusTrackById(trackParam) : undefined;

  const numericInstructorId =
    instructorId && /^\d+$/.test(instructorId) ? Number(instructorId) : null;
  const [cleanedInstructor, setCleanedInstructor] = useState<CleanedInstructor | null>(null);
  const [loadingInstructor, setLoadingInstructor] = useState<boolean>(
    Boolean(numericInstructorId && !curatedInstructor),
  );

  useEffect(() => {
    if (!numericInstructorId || curatedInstructor) {
      setLoadingInstructor(false);
      return;
    }
    let cancelled = false;
    getCleanedInstructorById(numericInstructorId).then((found) => {
      if (!cancelled) {
        setCleanedInstructor(found || null);
        setLoadingInstructor(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [numericInstructorId, curatedInstructor]);

  const inquiryType: InquiryCategory =
    typeParam && validTypes.includes(typeParam as InquiryCategory)
      ? (typeParam as InquiryCategory)
      : program
        ? "curriculum"
        : "instructor_booking";

  useDocumentHead({
    title: `강의 · 강사 섭외 문의 | ${company.brandName}`,
    description: `${company.brandName} 1,160명 검증 강사 DB 기반 24시간 맞춤 강사 섭외 · 기업교육 제안서 요청 페이지입니다.`,
  });

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      {/* Page Hero */}
      <div className="gradient-hero text-white py-11">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 opacity-90 [&_a]:text-white/90 [&_button]:text-white/90">
            <PageUtilityLinks />
          </div>

          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-3xl sm:text-4xl font-bold mb-3">
              {program
                ? `${program.title} 맞춤 제안 문의`
                : cleanedInstructor
                  ? `${cleanedInstructor.name} 강사 섭외 문의`
                  : "24시간 강의 · 강사 섭외 문의"}
            </h1>
            <p className="text-base sm:text-lg text-white/85">
              교육 대상·일정·예산만 간단히 남겨주시면 영업일 기준 24시간 내 최적의 검증 강사 2~3인과 맞춤 제안서를 회신해 드립니다.
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {typeParam === "partner" && (
          <div className="mb-6 p-4 rounded-xl bg-[#0C4DA2]/5 border border-[#0C4DA2]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-sm">
              <strong className="text-[#0C4DA2]">강사 등록을 원하시나요?</strong> 전용 강사등록 페이지에서 선발기준 확인 및 지원서를 바로 제출하실 수 있습니다.
            </div>
            <Button size="sm" className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white" asChild>
              <Link to="/apply">
                강사등록 페이지 이동
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </Button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            {loadingInstructor ? (
              <div className="h-[460px] rounded-xl bg-slate-100 animate-pulse" />
            ) : (
              <InquiryForm
                key={`${cleanedInstructor?.id || ""}-${program?.id || ""}`}
                program={program}
                instructor={curatedInstructor}
                cleanedInstructor={cleanedInstructor}
                instructorNameParam={instructorNameParam}
                categoryParam={categoryParam}
                inquiryType={inquiryType}
                trackLabel={trackMeta?.label}
                audienceLabel={audienceParam || undefined}
                durationLabel={durationParam || undefined}
              />
            )}
          </div>

          {/* Direct Contact Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card data-testid="card-direct-contact">
              <CardHeader>
                <CardTitle className="text-lg">전화 · 이메일 바로 연락</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#0C4DA2] mt-1 flex-shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <div className="font-semibold text-foreground">
                      총괄 관리자 {company.representativeName} {company.representativeTitle} 직통
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <a
                        href={`tel:${company.contact.phone}`}
                        className="text-[#0C4DA2] font-bold text-base hover:underline"
                      >
                        ☎ {company.contact.phone}
                      </a>
                      {company.contact.mobile && (
                        <a
                          href={`tel:${company.contact.mobile}`}
                          className="text-[#0C4DA2] font-bold text-base hover:underline"
                        >
                          📱 {company.contact.mobile}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0C4DA2] mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">공식 이메일</div>
                    <a
                      href={`mailto:${company.contact.email}`}
                      className="text-[#0C4DA2] hover:underline break-all"
                    >
                      {company.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0C4DA2] mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">상담 운영시간</div>
                    <div className="text-muted-foreground">{company.contact.hours}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0C4DA2] mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-foreground">사업장 소재지</div>
                    <div className="text-muted-foreground leading-relaxed">{company.address}</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border grid grid-cols-2 adaptive-grid-2 gap-2">
                  <Button variant="outline" size="sm" className="w-full min-w-0" asChild>
                    <a href={`tel:${company.contact.phone}`}>전화 걸기</a>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full min-w-0" asChild>
                    <a href={`mailto:${company.contact.email}`}>메일 보내기</a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-50" data-testid="card-tax-info">
              <CardContent className="p-5 space-y-2.5 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <FileCheck className="w-4 h-4 text-[#0C4DA2]" />
                  <span>기업 · 공공기관 행정 지원</span>
                </div>
                <p className="leading-relaxed">
                  {company.legalName}({company.businessTypeLabel} · 사업자등록번호{" "}
                  {company.businessRegistrationNumber})는 정식 전자세금계산서 발행 및 기관 제출용
                  제안서·견적서·통장사본·결과보고서 구비를 지원합니다.
                </p>
                <div className="pt-2 border-t border-border/60">
                  <Link
                    to="/apply"
                    className="inline-flex items-center text-xs font-semibold text-[#0C4DA2] hover:underline"
                  >
                    <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                    파트너 강사로 등록을 원하시나요? →
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
