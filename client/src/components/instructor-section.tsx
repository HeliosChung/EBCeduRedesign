import { useQuery } from "@tanstack/react-query";
import { Code, TrendingUp, Palette, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { Instructor } from "@shared/schema";

type ColorVariant = 'primary' | 'accent' | 'purple';

interface InstructorCardProps {
  instructor: Instructor;
  colorVariant: ColorVariant;
}

function InstructorCard({ instructor, colorVariant }: InstructorCardProps) {
  const getImageBorderClasses = (variant: ColorVariant) => {
    const classMap = {
      'primary': 'border-primary',
      'accent': 'border-accent',
      'purple': 'border-purple-600'
    } as const;
    return classMap[variant];
  };

  const getTitleClasses = (variant: ColorVariant) => {
    const classMap = {
      'primary': 'text-primary',
      'accent': 'text-accent',
      'purple': 'text-purple-600'
    } as const;
    return classMap[variant];
  };

  const getSkillBadgeClasses = (variant: ColorVariant) => {
    const classMap = {
      'primary': 'bg-primary/10 text-primary',
      'accent': 'bg-accent/10 text-accent',
      'purple': 'bg-purple-100 text-purple-600'
    } as const;
    return classMap[variant];
  };

  const getButtonClasses = (variant: ColorVariant) => {
    const classMap = {
      'primary': 'border-primary text-primary hover:bg-primary hover:text-primary-foreground',
      'accent': 'border-accent text-accent hover:bg-accent hover:text-accent-foreground',
      'purple': 'border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white'
    } as const;
    return classMap[variant];
  };
  return (
    <Card className="instructor-card bg-card rounded-xl border border-border" data-testid={`card-instructor-${instructor.id}`}>
      <CardContent className="p-6">
        <img 
          src={instructor.imageUrl} 
          alt={`${instructor.name} 강사`} 
          className={`w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-opacity-20 ${getImageBorderClasses(colorVariant)}`}
          data-testid={`img-instructor-${instructor.id}`}
        />
        <h4 className="text-xl font-semibold text-card-foreground text-center mb-2" data-testid={`text-name-${instructor.id}`}>
          {instructor.name}
        </h4>
        <p className={`text-center font-medium mb-3 ${getTitleClasses(colorVariant)}`} data-testid={`text-title-${instructor.id}`}>
          {instructor.title}
        </p>
        <div className="text-sm text-muted-foreground text-center space-y-1" data-testid={`text-experience-${instructor.id}`}>
          {instructor.experience.map((exp, index) => (
            <p key={index}>• {exp}</p>
          ))}
        </div>
        <div className="flex justify-center mt-4 space-x-2 flex-wrap gap-2">
          {instructor.skills.map((skill, index) => (
            <Badge 
              key={index} 
              variant="secondary"
              className={`px-3 py-1 rounded-full text-xs font-medium ${getSkillBadgeClasses(colorVariant)}`}
              data-testid={`badge-skill-${instructor.id}-${index}`}
            >
              {skill}
            </Badge>
          ))}
        </div>
        
        <div className="mt-6 text-center">
          <Button 
            variant="outline"
            className={`w-full hover:bg-background border-2 ${getButtonClasses(colorVariant)}`}
            asChild
            data-testid={`button-detail-${instructor.id}`}
          >
            <Link to={`/instructor/${instructor.id}`}>
              자세히 보기
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InstructorSection() {
  const { data: instructors, isLoading, error } = useQuery<Instructor[]>({
    queryKey: ['/api/instructors'],
  });

  if (isLoading) {
    return (
      <section id="instructors" className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              분야별 전문 강사진
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              각 분야의 전문성을 인정받은 최고의 강사진이 여러분의 성공을 위해 준비되어 있습니다
            </p>
          </div>
          <div className="text-center text-muted-foreground" data-testid="loading-instructors">
            강사진 정보를 불러오는 중...
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="instructors" className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-destructive" data-testid="error-instructors">
            강사진 정보를 불러오는데 실패했습니다.
          </div>
        </div>
      </section>
    );
  }

  const instructorList = instructors || [];
  const itInstructors = instructorList.filter((instructor) => instructor.category === 'IT');
  const businessInstructors = instructorList.filter((instructor) => instructor.category === 'Business');
  const designInstructors = instructorList.filter((instructor) => instructor.category === 'Design');

  return (
    <section id="instructors" className="py-20 bg-muted/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            분야별 전문 강사진
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            각 분야의 전문성을 인정받은 최고의 강사진이 여러분의 성공을 위해 준비되어 있습니다
          </p>
        </div>

        {/* IT & 프로그래밍 분야 */}
        <div className="mb-16" data-testid="section-it">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="bg-primary text-primary-foreground w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                <Code className="text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">IT & 프로그래밍</h3>
            </div>
            <Link to="/instructors/it">
              <Button variant="outline" data-testid="button-view-all-it">
                전체 보기
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {itInstructors.map((instructor) => (
              <InstructorCard 
                key={instructor.id} 
                instructor={instructor} 
                colorVariant="primary" 
              />
            ))}
          </div>
        </div>

        {/* 비즈니스 & 마케팅 분야 */}
        <div className="mb-16" data-testid="section-business">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="bg-accent text-accent-foreground w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                <TrendingUp className="text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">비즈니스 & 마케팅</h3>
            </div>
            <Link to="/instructors/business">
              <Button variant="outline" data-testid="button-view-all-business">
                전체 보기
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businessInstructors.map((instructor) => (
              <InstructorCard 
                key={instructor.id} 
                instructor={instructor} 
                colorVariant="accent" 
              />
            ))}
          </div>
        </div>

        {/* 디자인 & 크리에이티브 분야 */}
        <div data-testid="section-design">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="bg-purple-600 text-white w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                <Palette className="text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">디자인 & 크리에이티브</h3>
            </div>
            <Link to="/instructors/design">
              <Button variant="outline" data-testid="button-view-all-design">
                전체 보기
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {designInstructors.map((instructor) => (
              <InstructorCard 
                key={instructor.id} 
                instructor={instructor} 
                colorVariant="purple" 
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
