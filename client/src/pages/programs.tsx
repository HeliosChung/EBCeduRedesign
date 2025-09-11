import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Clock, Users, Star, BookOpen, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { Program } from "@shared/schema";

const categoryIcons = {
  IT: BookOpen,
  Business: Users,
  Design: Star
};

const categoryNames = {
  IT: "IT & 프로그래밍",
  Business: "비즈니스 & 마케팅", 
  Design: "디자인 & 크리에이티브"
};

const levelColors = {
  Beginner: "bg-green-100 text-green-800 border-green-200",
  Intermediate: "bg-blue-100 text-blue-800 border-blue-200",
  Advanced: "bg-purple-100 text-purple-800 border-purple-200"
};

function ProgramCard({ program }: { program: Program }) {
  return (
    <Card className="h-full hover:shadow-lg transition-shadow" data-testid={`card-program-${program.id}`}>
      <div className="aspect-video overflow-hidden rounded-t-lg">
        <img 
          src={program.imageUrl} 
          alt={program.title}
          className="w-full h-full object-cover"
          data-testid={`img-program-${program.id}`}
        />
      </div>
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-semibold mb-2" data-testid={`title-${program.id}`}>
              {program.title}
            </h3>
            {program.isPopular === "true" && (
              <Badge variant="secondary" className="bg-accent text-accent-foreground mb-2">
                인기 과정
              </Badge>
            )}
          </div>
          <Badge 
            className={`${levelColors[program.level]} border`}
            data-testid={`level-${program.id}`}
          >
            {program.level}
          </Badge>
        </div>
        
        <p className="text-muted-foreground text-sm leading-relaxed" data-testid={`description-${program.id}`}>
          {program.description}
        </p>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-muted-foreground">
              <Clock className="w-4 h-4 mr-1" />
              <span data-testid={`duration-${program.id}`}>{program.duration}</span>
            </div>
            <div className="text-lg font-bold text-primary" data-testid={`price-${program.id}`}>
              {program.price}
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-sm">주요 특징:</h4>
            <ul className="space-y-1">
              {program.features.slice(0, 3).map((feature, index) => (
                <li key={index} className="flex items-center text-xs text-muted-foreground">
                  <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          
          <Link to={`/inquiry?programId=${program.id}`}>
            <Button className="w-full mt-4" data-testid={`button-apply-${program.id}`}>
              수강신청
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Programs() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  
  useDocumentHead({
    title: "교육 프로그램 | 이비씨에듀",
    description: "IT, 비즈니스, 디자인 분야의 전문 교육 프로그램을 만나보세요. 실무 중심의 커리큘럼과 최고의 강사진이 함께합니다."
  });

  const { data: programs, isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center" data-testid="loading-programs">
            교육 프로그램을 불러오는 중...
          </div>
        </div>
      </div>
    );
  }

  if (error || !programs) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-destructive" data-testid="error-programs">
            교육 프로그램을 불러오는데 실패했습니다.
          </div>
        </div>
      </div>
    );
  }

  const filteredPrograms = selectedCategory === "all" 
    ? programs 
    : programs.filter(program => program.category === selectedCategory);

  const categories = Array.from(new Set(programs.map(p => p.category)));
  const popularPrograms = programs.filter(p => p.isPopular === "true");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <Link to="/">
            <Button variant="ghost" className="mb-6" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              홈으로 돌아가기
            </Button>
          </Link>
          
          <div className="text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
              교육 프로그램
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              실무 중심의 체계적인 커리큘럼으로 전문성을 키워보세요. 
              각 분야의 전문가와 함께하는 특별한 학습 경험을 제공합니다.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="all" data-testid="tab-all">전체</TabsTrigger>
            {categories.map(category => (
              <TabsTrigger key={category} value={category} data-testid={`tab-${category.toLowerCase()}`}>
                {categoryNames[category as keyof typeof categoryNames] || category}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Popular Programs */}
          {selectedCategory === "all" && popularPrograms.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center mb-6">
                <Star className="w-6 h-6 text-accent mr-3" />
                <h2 className="text-2xl font-bold text-foreground">인기 과정</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="section-popular">
                {popularPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </div>
          )}

          <TabsContent value="all">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="section-all">
              {programs.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          </TabsContent>

          {categories.map(category => (
            <TabsContent key={category} value={category}>
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  {(() => {
                    const Icon = categoryIcons[category as keyof typeof categoryIcons];
                    return <Icon className="w-6 h-6 text-primary mr-3" />;
                  })()}
                  <h2 className="text-2xl font-bold text-foreground">
                    {categoryNames[category as keyof typeof categoryNames]}
                  </h2>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid={`section-${category.toLowerCase()}`}>
                {filteredPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}