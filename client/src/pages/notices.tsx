import { useState } from "react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Bell, Briefcase, TrendingUp, BookHeart } from "lucide-react";
import Header from "@/components/header";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import {
  company,
  getPublishedNotices,
  getImportantNotices,
  getNoticesByCategory,
  type Notice,
} from "@/data";

const categoryIcons: Record<Notice["category"], typeof Bell> = {
  general: Bell,
  hrd: Briefcase,
  consulting: TrendingUp,
  kgab: BookHeart,
};

const categoryNames: Record<Notice["category"], string> = {
  general: "일반 안내",
  hrd: "기업교육·HRD",
  consulting: "경영·AX",
  kgab: "시니어·K-GAB",
};

const categoryColors: Record<Notice["category"], string> = {
  general: "bg-blue-100 text-blue-800 border-blue-200",
  hrd: "bg-indigo-100 text-indigo-800 border-indigo-200",
  consulting: "bg-emerald-100 text-emerald-800 border-emerald-200",
  kgab: "bg-amber-100 text-amber-900 border-amber-200",
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function NoticeCard({ notice }: { notice: Notice }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentLines = notice.content.split("\n");
  const preview = contentLines.slice(0, 4).join("\n");
  const hasMoreContent = contentLines.length > 4;
  const Icon = categoryIcons[notice.category];

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`card-notice-${notice.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 mb-2">
          <Badge
            className={`${categoryColors[notice.category]} border`}
            data-testid={`category-${notice.id}`}
          >
            <Icon className="w-3 h-3 mr-1" />
            {categoryNames[notice.category]}
          </Badge>
          {notice.isImportant === "true" && (
            <Badge variant="destructive" data-testid={`important-${notice.id}`}>
              중요
            </Badge>
          )}
        </div>
        <h3
          className="text-xl font-semibold text-foreground leading-tight"
          data-testid={`title-${notice.id}`}
        >
          {notice.title}
        </h3>
        <div className="flex items-center text-sm text-muted-foreground pt-1">
          <Calendar className="w-4 h-4 mr-1.5" />
          <span data-testid={`date-${notice.id}`}>{formatDate(notice.createdAt)}</span>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="text-muted-foreground leading-relaxed" data-testid={`content-${notice.id}`}>
            <pre className="whitespace-pre-wrap font-sans text-sm sm:text-base">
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
              {isExpanded ? "접기" : "전체 내용 보기"}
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
    title: `공지사항 | ${company.brandName}`,
    description: `${company.brandName}의 기업교육·HRD, 경영·AX 컨설팅, 시니어 K-GAB 및 출판·AI 솔루션 소식을 확인하세요.`,
  });

  const allNotices = getPublishedNotices();
  const importantNotices = getImportantNotices();
  const categories: Array<Notice["category"]> = ["general", "hrd", "consulting", "kgab"];

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      <div className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              공지사항
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
              {company.brandName}의 최신 소식과 기업·기관 맞춤 사업 안내를 확인하세요.
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {importantNotices.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center mb-5">
              <Bell className="w-5 h-5 text-destructive mr-2.5" />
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
          <TabsList className="grid w-full max-w-xl mx-auto grid-cols-2 adaptive-grid-2 sm:grid-cols-5 h-auto gap-1.5 p-1.5 mb-8">
            <TabsTrigger
              value="all"
              className="w-full min-w-0 min-h-[44px] py-2 px-2 text-xs sm:text-sm break-keep whitespace-normal leading-snug text-center"
              data-testid="tab-all"
            >
              전체
            </TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                className="w-full min-w-0 min-h-[44px] py-2 px-2 text-xs sm:text-sm break-keep whitespace-normal leading-snug text-center"
                data-testid={`tab-${category}`}
              >
                {categoryNames[category]}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all">
            <div className="space-y-5" data-testid="section-all">
              {allNotices.map((notice) => (
                <NoticeCard key={notice.id} notice={notice} />
              ))}
            </div>
          </TabsContent>

          {categories.map((category) => {
            const categoryNotices = getNoticesByCategory(category);
            return (
              <TabsContent key={category} value={category}>
                <div className="space-y-5" data-testid={`section-${category}`}>
                  {categoryNotices.map((notice) => (
                    <NoticeCard key={notice.id} notice={notice} />
                  ))}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
