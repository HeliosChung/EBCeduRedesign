import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Calendar, Bell, BookOpen, Users, Settings, Gift } from "lucide-react";
import { Link } from "wouter";
import type { Notice } from "@shared/schema";

const categoryIcons = {
  general: Bell,
  course: BookOpen,
  event: Gift,
  system: Settings
};

const categoryNames = {
  general: "일반",
  course: "수강",
  event: "이벤트",
  system: "시스템"
};

const categoryColors = {
  general: "bg-blue-100 text-blue-800 border-blue-200",
  course: "bg-green-100 text-green-800 border-green-200",
  event: "bg-purple-100 text-purple-800 border-purple-200",
  system: "bg-orange-100 text-orange-800 border-orange-200"
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function NoticeCard({ notice }: { notice: Notice }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentLines = notice.content.split('\n');
  const preview = contentLines.slice(0, 3).join('\n');
  const hasMoreContent = contentLines.length > 3;
  
  return (
    <Card className="hover:shadow-lg transition-shadow" data-testid={`card-notice-${notice.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge 
                className={`${categoryColors[notice.category as keyof typeof categoryColors]} border`}
                data-testid={`category-${notice.id}`}
              >
                {(() => {
                  const Icon = categoryIcons[notice.category as keyof typeof categoryIcons];
                  return <Icon className="w-3 h-3 mr-1" />;
                })()}
                {categoryNames[notice.category as keyof typeof categoryNames]}
              </Badge>
              {notice.isImportant === "true" && (
                <Badge variant="destructive" data-testid={`important-${notice.id}`}>
                  중요
                </Badge>
              )}
            </div>
            <h3 className="text-xl font-semibold text-foreground leading-tight" data-testid={`title-${notice.id}`}>
              {notice.title}
            </h3>
          </div>
        </div>
        
        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="w-4 h-4 mr-1" />
          <span data-testid={`date-${notice.id}`}>{formatDate(notice.createdAt)}</span>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-4">
          <div className="text-muted-foreground leading-relaxed" data-testid={`content-${notice.id}`}>
            <pre className="whitespace-pre-wrap font-sans">
              {isExpanded ? notice.content : preview}
            </pre>
          </div>
          
          {hasMoreContent && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              data-testid={`button-expand-${notice.id}`}
            >
              {isExpanded ? "접기" : "더 보기"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Notices() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  
  useDocumentHead({
    title: "공지사항 | 이비씨에듀",
    description: "이비씨에듀의 최신 소식과 공지사항을 확인하세요. 수강 안내, 이벤트 정보, 시스템 점검 등 중요한 알림을 제공합니다."
  });

  const endpoint = selectedCategory === "all" 
    ? "/api/notices" 
    : `/api/notices/category/${selectedCategory}`;

  const { data: notices, isLoading, error } = useQuery<Notice[]>({
    queryKey: [endpoint],
  });

  const { data: importantNotices } = useQuery<Notice[]>({
    queryKey: ["/api/notices/important"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center" data-testid="loading-notices">
            공지사항을 불러오는 중...
          </div>
        </div>
      </div>
    );
  }

  if (error || !notices) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-destructive" data-testid="error-notices">
            공지사항을 불러오는데 실패했습니다.
          </div>
        </div>
      </div>
    );
  }

  const categories = ["general", "course", "event", "system"];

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
              공지사항
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              이비씨에듀의 최신 소식과 중요한 안내사항을 확인하세요. 
              수강 관련 정보부터 이벤트 소식까지 놓치지 마세요.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Important Notices */}
        {importantNotices && importantNotices.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center mb-6">
              <Bell className="w-6 h-6 text-destructive mr-3" />
              <h2 className="text-2xl font-bold text-foreground">중요 공지</h2>
            </div>
            <div className="space-y-4" data-testid="section-important">
              {importantNotices.map((notice) => (
                <NoticeCard key={notice.id} notice={notice} />
              ))}
            </div>
          </div>
        )}

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full max-w-lg mx-auto grid-cols-5 mb-8">
            <TabsTrigger value="all" data-testid="tab-all">전체</TabsTrigger>
            {categories.map(category => (
              <TabsTrigger key={category} value={category} data-testid={`tab-${category}`}>
                {categoryNames[category as keyof typeof categoryNames]}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all">
            <div className="space-y-6" data-testid="section-all">
              {notices.map((notice) => (
                <NoticeCard key={notice.id} notice={notice} />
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
                    {categoryNames[category as keyof typeof categoryNames]} 공지
                  </h2>
                </div>
              </div>
              <div className="space-y-6" data-testid={`section-${category}`}>
                {notices.filter(notice => notice.category === category).map((notice) => (
                  <NoticeCard key={notice.id} notice={notice} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Empty State */}
        {notices.length === 0 && (
          <div className="text-center py-12" data-testid="empty-notices">
            <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              등록된 공지사항이 없습니다
            </h3>
            <p className="text-muted-foreground">
              새로운 공지사항이 등록되면 이곳에 표시됩니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}