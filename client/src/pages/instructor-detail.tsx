import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import {
  Phone,
  Mail,
  Calendar,
  Award,
  Users,
  Star,
  BookOpen,
  GraduationCap,
  Briefcase,
  TrendingUp,
  BookHeart,
  Brain,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Globe2,
  Building2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDocumentHead } from "@/hooks/use-document-head";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import AdminInstructorPrivatePanel from "@/components/admin-instructor-private-panel";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import {
  company,
  getInstructorById,
  getProgramsByIds,
  type FocusTrackKey,
  type Instructor,
} from "@/data";
import { getPrimaryCategory, getSubCategory } from "@/data/taxonomy";
import { getCleanedInstructorById, type CleanedInstructor } from "@/services/api";
import { assetUrl } from "@/lib/utils";

const PLACEHOLDER_PHOTO = assetUrl("/images/instructors/placeholder.webp");

const trackStyles: Record<
  FocusTrackKey,
  { badge: string; avatarBg: string; icon: typeof Briefcase }
> = {
  leadership: {
    badge: "bg-[#0C4DA2] text-white",
    avatarBg: "bg-gradient-to-br from-[#0C4DA2] to-blue-900 text-white",
    icon: Briefcase,
  },
  "hrd-job": {
    badge: "bg-indigo-600 text-white",
    avatarBg: "bg-gradient-to-br from-indigo-600 to-slate-800 text-white",
    icon: ShieldCheck,
  },
  "ai-trend": {
    badge: "bg-emerald-600 text-white",
    avatarBg: "bg-gradient-to-br from-emerald-600 to-teal-800 text-white",
    icon: TrendingUp,
  },
  special: {
    badge: "bg-amber-600 text-white",
    avatarBg: "bg-gradient-to-br from-amber-500 to-orange-700 text-white",
    icon: BookHeart,
  },
};

function CleanedInstructorDetailView({
  instructor,
  onInstructorUpdated,
}: {
  instructor: CleanedInstructor;
  onInstructorUpdated: (updated: CleanedInstructor) => void;
}) {
  const { isAdmin } = useAdminAuth();
  const inquiryParams = new URLSearchParams({
    instructorId: String(instructor.id),
    instructorName: instructor.name,
  });
  if (instructor.primaryCategories[0]) {
    inquiryParams.set("category", instructor.primaryCategories[0]);
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      {/* Hero Header */}
      <div className="gradient-hero text-white py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="mb-6 opacity-90 [&_a]:text-white/90 [&_button]:text-white/90">
            <PageUtilityLinks />
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-7">
            <div className="w-36 h-44 rounded-2xl overflow-hidden bg-white border-2 border-white/40 shadow-xl flex-shrink-0">
              <img
                src={instructor.photoUrl || PLACEHOLDER_PHOTO}
                alt={`${instructor.name} 강사 프로필`}
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_PHOTO;
                }}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="text-center md:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                {instructor.isFeatured && (
                  <Badge className="bg-amber-400 text-slate-950 font-semibold text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    이달의 추천강사
                  </Badge>
                )}
                {instructor.isNew && (
                  <Badge className="bg-emerald-500 text-white text-xs">신규등록강사</Badge>
                )}
                {instructor.primaryCategories.map((slug) => (
                  <Link key={slug} to={`/instructors/${slug}`}>
                    <Badge
                      variant="secondary"
                      className="bg-white/15 hover:bg-white/25 text-white border-white/25 text-xs cursor-pointer"
                    >
                      {getPrimaryCategory(slug)?.name || slug}
                    </Badge>
                  </Link>
                ))}
              </div>

              <h1
                className="text-3xl sm:text-4xl font-bold mb-2"
                data-testid="text-instructor-name"
              >
                {instructor.name}{" "}
                <span className="text-xl font-normal text-white/80">강사</span>
              </h1>
              <p
                className="text-base sm:text-lg text-white/90 mb-6 flex items-center justify-center md:justify-start gap-2"
                data-testid="text-instructor-title"
              >
                <Building2 className="w-4 h-4 flex-shrink-0 opacity-80" />
                <span>{instructor.affiliation || "기업교육 전문 강사"}</span>
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <Button
                  size="lg"
                  className="bg-white text-[#0C4DA2] hover:bg-slate-100 font-bold shadow-md"
                  asChild
                  data-testid="button-book-consultation"
                >
                  <Link to={`/inquiry?${inquiryParams.toString()}`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    이 강사 섭외 문의하기
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 text-white bg-white/10 hover:bg-white/20"
                  asChild
                >
                  <Link to="/instructors">강사 목록으로 돌아가기</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Detail Grid */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {isAdmin && (
          <div className="mb-8">
            <AdminInstructorPrivatePanel
              instructor={instructor}
              onInstructorUpdated={onInstructorUpdated}
            />
          </div>
        )}
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            {instructor.lectureTopics.length > 0 && (
              <Card className="border-[#0C4DA2]/25 bg-[#0C4DA2]/[0.02]">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg text-[#0C4DA2]">
                    <BookOpen className="w-5 h-5 mr-2" />
                    대표 강의 주제
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {instructor.lectureTopics.map((topic, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-foreground">
                        <CheckCircle2 className="w-4 h-4 text-[#0C4DA2] mt-1 flex-shrink-0" />
                        <span className="leading-relaxed">{topic}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {instructor.career.length > 0 && (
              <Card data-testid="card-experience">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Briefcase className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    주요 약력 및 경력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {instructor.career.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-foreground/90">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0C4DA2] mt-2 flex-shrink-0" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {instructor.externalActivities.length > 0 && (
              <Card data-testid="card-external-activities">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Globe2 className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    대외활동 · 주요 출강 이력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {instructor.externalActivities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {instructor.education.length > 0 && (
              <Card data-testid="card-education">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <GraduationCap className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    학력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {instructor.education.map((edu, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0C4DA2] mt-2 flex-shrink-0" />
                        <span className="leading-relaxed">{edu}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {instructor.publications.length > 0 && (
              <Card data-testid="card-publications">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Award className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    주요 저서
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {instructor.publications.map((pub, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <BookOpen className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#0C4DA2]/70" />
                        <span className="leading-relaxed">{pub}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {instructor.etc && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">기타 참고사항</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                    {instructor.etc}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            <Card className="border-[#0C4DA2]/30 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">전문 분야 · 세부 태그</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {instructor.subCategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {instructor.subCategories.map((slug) => (
                      <Badge
                        key={slug}
                        className="bg-[#0C4DA2]/10 text-[#0C4DA2] hover:bg-[#0C4DA2]/15 text-xs"
                      >
                        {getSubCategory(slug)?.name || slug}
                      </Badge>
                    ))}
                  </div>
                )}
                {instructor.legacySpecialties.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
                    {instructor.legacySpecialties.map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">빠른 섭외 · 일정 확인</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Button
                  className="w-full bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
                  asChild
                >
                  <Link to={`/inquiry?${inquiryParams.toString()}`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    이 강사 섭외 문의하기
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href={`tel:${company.contact.phone}`}>
                    <Phone className="w-4 h-4 mr-2 text-[#0C4DA2]" />
                    {company.contact.phone}
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href={`mailto:${company.contact.email}`}>
                    <Mail className="w-4 h-4 mr-2 text-[#0C4DA2]" />
                    {company.contact.email}
                  </a>
                </Button>
                <p className="text-xs text-muted-foreground pt-2 leading-relaxed">
                  강사님의 출강 가능 일정 및 강의료는 기관 규모·교육 시간·장소에 따라 맞춤 안내해 드립니다.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function LegacyCuratedInstructorView({ instructor }: { instructor: Instructor }) {
  const style = trackStyles[instructor.focusTrack] || trackStyles.leadership;
  const Icon =
    instructor.id === "network-neuroscience"
      ? Brain
      : instructor.category === "publishing-sw"
        ? Cpu
        : style.icon;
  const isTier1 = instructor.tier === "tier1_verified";
  const linkedPrograms = getProgramsByIds(instructor.programIds);

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />
      <div className="bg-muted/30 py-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div
              className={`w-36 h-36 rounded-3xl ${style.avatarBg} flex items-center justify-center shadow-lg flex-shrink-0`}
            >
              {isTier1 ? (
                <span className="text-5xl font-bold">{instructor.monogram}</span>
              ) : (
                <Icon className="w-16 h-16" />
              )}
            </div>
            <div className="text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                <Badge className={`${style.badge} px-3 py-1 text-xs font-medium`}>
                  {instructor.focusTrackLabel}
                </Badge>
                {instructor.ebcVerified && (
                  <Badge
                    variant="outline"
                    className="border-[#0C4DA2]/40 text-[#0C4DA2] bg-[#0C4DA2]/5 text-xs inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isTier1 ? "EBC-Match 검증 대표강사" : "7대 영역 자체 검증 네트워크"}
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
                {instructor.name}
              </h1>
              <p className="text-lg text-muted-foreground mb-6">{instructor.title}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <Button className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white" asChild>
                  <Link
                    to={`/inquiry?instructorId=${instructor.id}&instructorName=${encodeURIComponent(instructor.name)}`}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    이 강사 섭외 문의하기
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/programs?track=${instructor.focusTrack}`}>관련 분야 과정 보기</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                  소개
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{instructor.biography}</p>
              </CardContent>
            </Card>

            {instructor.representativeTopics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <ShieldCheck className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    대표 강의 · 컨설팅 주제
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {instructor.representativeTopics.map((topic, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle2 className="w-4 h-4 text-[#0C4DA2] mt-1 mr-2.5 flex-shrink-0" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {linkedPrograms.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <BookOpen className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    연계 표준 교육과정
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {linkedPrograms.map((prog) => (
                    <div
                      key={prog.id}
                      className="p-3.5 rounded-lg border border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-[11px] font-mono">
                            {prog.code}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{prog.duration}</span>
                        </div>
                        <div className="font-semibold text-sm">{prog.title}</div>
                      </div>
                      <Button size="sm" variant="outline" asChild>
                        <Link to={`/inquiry?programId=${prog.id}&instructorId=${instructor.id}`}>
                          제안 요청
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Award className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                  주요 경력 및 역량
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {instructor.experience.map((exp, index) => (
                    <li key={index} className="flex items-start">
                      <div className="w-2 h-2 rounded-full bg-[#0C4DA2] mt-2 mr-3 flex-shrink-0" />
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {instructor.teachingHistory.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Star className="w-5 h-5 mr-2 text-[#0C4DA2]" />
                    주요 수행 · 강의 이력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {instructor.teachingHistory.map((t, i) => (
                      <li key={i} className="text-sm text-muted-foreground">
                        • {t}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">전문 특화 분야</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {instructor.specializations.map((spec, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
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

export default function InstructorDetail() {
  const [match, params] = useRoute("/instructor/:id");
  const { isAdmin } = useAdminAuth();
  const rawId = match ? params?.id : undefined;

  const curatedInstructor = rawId ? getInstructorById(rawId) : undefined;
  const numericId = rawId && /^\d+$/.test(rawId) ? Number(rawId) : null;

  const [cleanedInstructor, setCleanedInstructor] = useState<CleanedInstructor | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(numericId && !curatedInstructor));

  useEffect(() => {
    if (!numericId || curatedInstructor) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getCleanedInstructorById(numericId, { includeHidden: isAdmin }).then((found) => {
      if (!cancelled) {
        setCleanedInstructor(found || null);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [numericId, curatedInstructor, isAdmin]);

  const resolvedName = cleanedInstructor?.name || curatedInstructor?.name;
  const resolvedDesc = cleanedInstructor
    ? `${cleanedInstructor.name} (${cleanedInstructor.affiliation || "기업교육 전문강사"}) - ${cleanedInstructor.lectureTopics.join(", ")}`
    : curatedInstructor
      ? `${curatedInstructor.name} (${curatedInstructor.title})`
      : `${company.brandName} 강사진 소개`;

  useDocumentHead({
    title: resolvedName
      ? `${resolvedName} 강사 | ${company.brandName}`
      : `강사 상세 | ${company.brandName}`,
    description: resolvedDesc,
    ogImage: cleanedInstructor?.photoUrl,
    ogType: "profile",
  });

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col">
        <Header />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-16">
          <div className="h-48 rounded-2xl bg-slate-100 animate-pulse mb-6" />
          <div className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (cleanedInstructor) {
    return (
      <CleanedInstructorDetailView
        instructor={cleanedInstructor}
        onInstructorUpdated={(updated) => setCleanedInstructor(updated)}
      />
    );
  }

  if (curatedInstructor) {
    return <LegacyCuratedInstructorView instructor={curatedInstructor} />;
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="mb-6 flex justify-center">
          <PageUtilityLinks />
        </div>
        <p className="text-lg text-muted-foreground mb-6" data-testid="instructor-not-found">
          해당 강사 정보를 찾을 수 없습니다.
        </p>
        <Button className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white" asChild>
          <Link to="/instructors">전체 강사 목록 보기</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}
