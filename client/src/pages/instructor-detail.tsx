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
  Cpu,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import {
  company,
  getInstructorById,
  getProgramsByIds,
  type FocusTrackKey,
} from "@/data";

const trackStyles: Record<
  FocusTrackKey,
  { badge: string; avatarBg: string; icon: typeof Briefcase }
> = {
  leadership: {
    badge: "bg-primary text-primary-foreground",
    avatarBg: "bg-gradient-to-br from-blue-600 to-blue-800 text-white",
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

export default function InstructorDetail() {
  const [match, params] = useRoute("/instructor/:id");
  const instructorId = params?.id;
  const instructor = match && instructorId ? getInstructorById(instructorId) : undefined;

  useDocumentHead({
    title: instructor
      ? `${instructor.name} - 강사진 소개 | ${company.brandName}`
      : `강사진 소개 | ${company.brandName}`,
    description: instructor
      ? `${instructor.name} (${instructor.title}) - ${instructor.experience.join(", ")}`
      : `${company.brandName} 핵심 대표 강사 및 분야별 검증 전문가 네트워크를 소개합니다.`,
  });

  if (!instructor) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="mb-6 flex justify-center">
            <PageUtilityLinks />
          </div>
          <p className="text-lg text-muted-foreground mb-6" data-testid="instructor-not-found">
            해당 전문가 정보를 찾을 수 없습니다.
          </p>
          <Button asChild>
            <Link to="/instructors">전체 강사진 보기</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const style = trackStyles[instructor.focusTrack] || trackStyles.leadership;
  const Icon = instructor.category === "publishing-sw" ? Cpu : style.icon;
  const isTier1 = instructor.tier === "tier1_verified";
  const linkedPrograms = getProgramsByIds(instructor.programIds);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Page Hero */}
      <div className="bg-muted/30 py-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div
              className={`w-36 h-36 rounded-3xl ${style.avatarBg} flex items-center justify-center shadow-lg flex-shrink-0`}
              data-testid="avatar-instructor-profile"
            >
              {isTier1 ? (
                <span className="text-5xl font-bold">{instructor.monogram}</span>
              ) : (
                <Icon className="w-16 h-16" />
              )}
            </div>

            <div className="text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                <Badge
                  className={`${style.badge} px-3 py-1 text-xs font-medium`}
                  data-testid="badge-instructor-category"
                >
                  {instructor.focusTrackLabel}
                </Badge>
                {instructor.ebcVerified && (
                  <Badge
                    variant="outline"
                    className="border-primary/40 text-primary bg-primary/5 text-xs inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isTier1 ? "EBC-Match 검증 대표강사" : "7대 영역 자체 검증 네트워크"}
                  </Badge>
                )}
              </div>

              <h1
                className="text-3xl sm:text-4xl font-bold text-foreground mb-2"
                data-testid="text-instructor-name"
              >
                {instructor.name}
              </h1>
              <p
                className="text-lg text-muted-foreground mb-6"
                data-testid="text-instructor-title"
              >
                {instructor.title}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <Button asChild data-testid="button-book-consultation">
                  <Link to={`/inquiry?instructorId=${instructor.id}&type=${instructor.category}&track=${instructor.focusTrack}`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    {isTier1 ? "출강 · 컨설팅 문의" : "24시간 맞춤 강사 큐레이션 요청"}
                  </Link>
                </Button>
                <Button variant="outline" asChild data-testid="button-view-programs">
                  <Link to={`/programs?track=${instructor.focusTrack}`}>
                    관련 분야 과정 보기
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card data-testid="card-biography">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="w-5 h-5 mr-2 text-primary" />
                  소개
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-biography">
                  {instructor.biography}
                </p>
              </CardContent>
            </Card>

            {instructor.representativeTopics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <ShieldCheck className="w-5 h-5 mr-2 text-primary" />
                    대표 강의 · 컨설팅 주제
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {instructor.representativeTopics.map((topic, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-1 mr-2.5 flex-shrink-0" />
                        <span className="text-foreground">{topic}</span>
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
                    <BookOpen className="w-5 h-5 mr-2 text-primary" />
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
                        <div className="font-semibold text-sm text-foreground">{prog.title}</div>
                      </div>
                      <Button size="sm" variant="outline" asChild className="flex-shrink-0">
                        <Link to={`/inquiry?programId=${prog.id}&instructorId=${instructor.id}&type=${prog.category}`}>
                          제안 요청
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card data-testid="card-experience">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Award className="w-5 h-5 mr-2 text-primary" />
                  주요 경력 및 역량
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {instructor.experience.map((exp, index) => (
                    <li
                      key={index}
                      className="flex items-start"
                      data-testid={`text-experience-${index}`}
                    >
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 mr-3 flex-shrink-0" />
                      <span className="text-foreground">{exp}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {instructor.education.length > 0 && (
              <Card data-testid="card-education">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <GraduationCap className="w-5 h-5 mr-2 text-primary" />
                    학력 및 전문 배경
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {instructor.education.map((edu, index) => (
                      <li key={index} className="flex items-start" data-testid={`education-${index}`}>
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground">{edu}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {instructor.teachingHistory.length > 0 && (
              <Card data-testid="card-teaching-history">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Star className="w-5 h-5 mr-2 text-primary" />
                    주요 수행 · 강의 이력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {instructor.teachingHistory.map((teaching, index) => (
                      <li key={index} className="flex items-start" data-testid={`teaching-${index}`}>
                        <div className="w-2 h-2 bg-accent rounded-full mt-2 mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground">{teaching}</span>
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
                    <BookOpen className="w-5 h-5 mr-2 text-primary" />
                    주요 저서 · 교재
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {instructor.publications.map((pub, index) => (
                      <li key={index} className="flex items-start" data-testid={`publication-${index}`}>
                        <BookOpen className="w-4 h-4 mt-1 mr-3 flex-shrink-0 text-muted-foreground" />
                        <span className="text-muted-foreground">{pub}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card data-testid="card-specializations">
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

            <Card data-testid="card-contact">
              <CardHeader>
                <CardTitle className="text-base">빠른 섭외 문의</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" asChild data-testid="button-phone">
                  <a href={`tel:${company.contact.phone}`}>
                    <Phone className="w-4 h-4 mr-2" />
                    {company.contact.phone}
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild data-testid="button-email">
                  <a href={`mailto:${company.contact.email}`}>
                    <Mail className="w-4 h-4 mr-2" />
                    {company.contact.email}
                  </a>
                </Button>
                <Button variant="outline" className="w-full" asChild data-testid="button-view-all">
                  <Link to="/instructors">전체 강사진 네트워크 보기</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
