import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { ArrowLeft, Phone, Mail, Calendar, Award, Users, Star, BookOpen, FileText, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { useDocumentHead } from "@/hooks/use-document-head";
import type { Instructor } from "@shared/schema";

export default function InstructorDetail() {
  const [match, params] = useRoute("/instructor/:id");
  const instructorId = params?.id;

  const { data: instructors, isLoading, error } = useQuery<Instructor[]>({
    queryKey: ['/api/instructors'],
  });

  if (!match || !instructorId) {
    return <div>강사를 찾을 수 없습니다.</div>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center" data-testid="loading-instructor-detail">
            강사 정보를 불러오는 중...
          </div>
        </div>
      </div>
    );
  }

  if (error || !instructors) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center text-destructive" data-testid="error-instructor-detail">
            강사 정보를 불러오는데 실패했습니다.
          </div>
        </div>
      </div>
    );
  }

  const instructor = instructors?.find(
    (inst: Instructor) => inst.id === instructorId
  );

  if (!instructor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center" data-testid="instructor-not-found">
            해당 강사를 찾을 수 없습니다.
          </div>
        </div>
      </div>
    );
  }

  const getCategoryClasses = (category: string) => {
    const classMap = {
      'IT': 'bg-primary text-primary-foreground',
      'Business': 'bg-accent text-accent-foreground', 
      'Design': 'bg-purple-600 text-white'
    } as const;
    return classMap[category as keyof typeof classMap] || 'bg-muted text-muted-foreground';
  };

  const getCategoryName = (category: string) => {
    const nameMap = {
      'IT': 'IT & 프로그래밍',
      'Business': '비즈니스 & 마케팅',
      'Design': '디자인 & 크리에이티브'
    } as const;
    return nameMap[category as keyof typeof nameMap] || category;
  };

  useDocumentHead({
    title: `${instructor.name} - 강사 소개 | 이비씨에듀`,
    description: `${instructor.name} ${instructor.title} - ${instructor.experience.join(', ')}`
  });

  return (
    <div className="min-h-screen bg-background">
      
      {/* Header */}
      <div className="bg-muted/30 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Button variant="ghost" className="mb-4" asChild data-testid="button-back">
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              강사진으로 돌아가기
            </Link>
          </Button>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <img 
              src={instructor.imageUrl} 
              alt={`${instructor.name} 강사`} 
              className="w-48 h-48 rounded-full object-cover border-8 border-background shadow-lg"
              data-testid="img-instructor-profile"
            />
            <div className="text-center md:text-left">
              <h1 className="text-4xl font-bold text-foreground mb-2" data-testid="text-instructor-name">
                {instructor.name}
              </h1>
              <p className="text-xl text-muted-foreground mb-4" data-testid="text-instructor-title">
                {instructor.title}
              </p>
              <Badge 
                className={`${getCategoryClasses(instructor.category)} px-4 py-2 text-sm font-medium mb-6`}
                data-testid="badge-instructor-category"
              >
                {getCategoryName(instructor.category)}
              </Badge>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="bg-primary text-primary-foreground" data-testid="button-book-consultation">
                  <Calendar className="w-4 h-4 mr-2" />
                  상담 예약
                </Button>
                <Button variant="outline" data-testid="button-contact">
                  <Phone className="w-4 h-4 mr-2" />
                  문의하기
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            {/* 강사 소개 */}
            {instructor.biography && (
              <Card data-testid="card-biography">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    강사 소개
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed" data-testid="text-biography">
                    {instructor.biography}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* 학력 */}
            {instructor.education && instructor.education.length > 0 && (
              <Card data-testid="card-education">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="w-5 h-5 mr-2" />
                    학력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {instructor.education.map((edu, index) => (
                      <li key={index} className="flex items-start" data-testid={`education-${index}`}>
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-muted-foreground">{edu}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 강의 이력 */}
            {instructor.teachingHistory && instructor.teachingHistory.length > 0 && (
              <Card data-testid="card-teaching-history">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    강의 이력
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {instructor.teachingHistory.map((teaching, index) => (
                      <li key={index} className="flex items-start" data-testid={`teaching-${index}`}>
                        <div className="w-2 h-2 bg-accent rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-muted-foreground">{teaching}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 경력 & 경험 */}
            <Card data-testid="card-experience">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  주요 경력
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {instructor.experience.map((exp, index) => (
                    <li key={index} className="flex items-start" data-testid={`text-experience-${index}`}>
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 mr-3 flex-shrink-0"></div>
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 전문 기술 */}
            <Card data-testid="card-skills">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  전문 기술
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {instructor.skills.map((skill, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary"
                      className="px-4 py-2 border-2 bg-transparent border-primary"
                      data-testid={`badge-skill-${index}`}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 특화 분야 */}
            {instructor.specializations && instructor.specializations.length > 0 && (
              <Card data-testid="card-specializations">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <GraduationCap className="w-5 h-5 mr-2" />
                    특화 분야
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {instructor.specializations.map((specialization, index) => (
                      <Badge 
                        key={index} 
                        variant="outline"
                        className="px-3 py-2 bg-muted"
                        data-testid={`specialization-${index}`}
                      >
                        {specialization}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 저서 */}
            {instructor.publications && instructor.publications.length > 0 && (
              <Card data-testid="card-publications">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="w-5 h-5 mr-2" />
                    저서
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {instructor.publications.map((publication, index) => (
                      <li key={index} className="flex items-start" data-testid={`publication-${index}`}>
                        <BookOpen className="w-4 h-4 mt-1 mr-3 flex-shrink-0 text-muted-foreground" />
                        <span className="text-muted-foreground">{publication}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 논문 */}
            {instructor.papers && instructor.papers.length > 0 && (
              <Card data-testid="card-papers">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    논문
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {instructor.papers.map((paper, index) => (
                      <li key={index} className="flex items-start" data-testid={`paper-${index}`}>
                        <FileText className="w-4 h-4 mt-1 mr-3 flex-shrink-0 text-muted-foreground" />
                        <span className="text-muted-foreground">{paper}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 강의 철학 */}
            <Card data-testid="card-teaching-philosophy">
              <CardHeader>
                <CardTitle>강의 철학</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  실무 경험을 바탕으로 한 실용적인 교육을 통해 수강생들이 현장에서 바로 활용할 수 있는 
                  지식과 기술을 전달하는 것을 목표로 합니다. 이론과 실습의 균형잡힌 커리큘럼으로 
                  체계적이고 깊이 있는 학습을 지원합니다.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* 통계 */}
            <Card data-testid="card-stats">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">4.9</div>
                    <div className="text-sm text-muted-foreground">수강생 평점</div>
                  </div>
                  <Separator />
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">500+</div>
                    <div className="text-sm text-muted-foreground">수강생 수</div>
                  </div>
                  <Separator />
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">15+</div>
                    <div className="text-sm text-muted-foreground">강의 경험 (년)</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 연락처 */}
            <Card data-testid="card-contact">
              <CardHeader>
                <CardTitle>문의</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full justify-start" data-testid="button-email">
                  <Mail className="w-4 h-4 mr-2" />
                  이메일 문의
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-phone">
                  <Phone className="w-4 h-4 mr-2" />
                  전화 문의
                </Button>
              </CardContent>
            </Card>

            {/* 관련 강사 추천 */}
            <Card data-testid="card-related">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  관련 분야 강사
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  같은 분야의 다른 전문 강사들을 만나보세요
                </p>
                <Button variant="outline" className="w-full" asChild data-testid="button-view-all">
                  <Link to="/#instructors">
                    전체 강사진 보기
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}