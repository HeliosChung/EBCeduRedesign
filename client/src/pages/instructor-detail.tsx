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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import { company, getInstructorById, type PillarKey } from "@/data";

const pillarStyles: Record<
  PillarKey,
  { badge: string; avatarBg: string; icon: typeof Briefcase }
> = {
  hrd: {
    badge: "bg-primary text-primary-foreground",
    avatarBg: "bg-gradient-to-br from-blue-600 to-blue-800 text-white",
    icon: Briefcase,
  },
  "ax-consulting": {
    badge: "bg-emerald-600 text-white",
    avatarBg: "bg-gradient-to-br from-emerald-600 to-teal-800 text-white",
    icon: TrendingUp,
  },
  "kgab-senior": {
    badge: "bg-amber-600 text-white",
    avatarBg: "bg-gradient-to-br from-amber-500 to-orange-700 text-white",
    icon: BookHeart,
  },
  "publishing-sw": {
    badge: "bg-purple-600 text-white",
    avatarBg: "bg-gradient-to-br from-purple-600 to-indigo-800 text-white",
    icon: Cpu,
  },
};

export default function InstructorDetail() {
  const [match, params] = useRoute("/instructor/:id");
  const instructorId = params?.id;
  const instructor = match && instructorId ? getInstructorById(instructorId) : undefined;

  useDocumentHead({
    title: instructor
      ? `${instructor.name} - 전문가 소개 | ${company.brandName}`
      : `전문가 소개 | ${company.brandName}`,
    description: instructor
      ? `${instructor.name} (${instructor.title}) - ${instructor.experience.join(", ")}`
      : `${company.brandName} 핵심 리더 및 분야별 전문가 네트워크를 소개합니다.`,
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
            <Link to="/instructors">전체 전문가 보기</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const style = pillarStyles[instructor.category];
  const Icon = style.icon;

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
              {instructor.roleType === "leader" ? (
                <span className="text-5xl font-bold">{instructor.monogram}</span>
              ) : (
                <Icon className="w-16 h-16" />
              )}
            </div>

            <div className="text-center md:text-left">
              <Badge
                className={`${style.badge} px-3 py-1 text-xs font-medium mb-3`}
                data-testid="badge-instructor-category"
              >
                {instructor.roleType === "leader" ? "핵심 리더" : "전문 네트워크"} · {instructor.categoryLabel}
              </Badge>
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
                  <Link to={`/inquiry?instructorId=${instructor.id}&type=${instructor.category}`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    출강 · 컨설팅 문의
                  </Link>
                </Button>
                <Button variant="outline" asChild data-testid="button-view-programs">
                  <Link to={`/programs?pillar=${instructor.category}`}>
                    관련 프로그램 보기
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
                <CardTitle className="text-base">빠른 문의</CardTitle>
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
                  <Link to="/instructors">전체 전문가 네트워크 보기</Link>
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
