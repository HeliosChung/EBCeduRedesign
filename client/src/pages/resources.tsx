import { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import {
  FolderOpen,
  FileText,
  PlayCircle,
  Camera,
  Newspaper,
  Search,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Megaphone,
  HelpCircle,
} from "lucide-react";
import { useDocumentHead } from "@/hooks/use-document-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import { company } from "@/data";
import { fetchResources, type ResourceItem, type ResourceType } from "@/services/api";

type TabFilter = "all" | "gallery" | "material" | "video" | "press";

const TAB_CONFIG: Array<{
  id: TabFilter;
  label: string;
  queryAlias: string;
  icon: typeof FolderOpen;
}> = [
  { id: "all", label: "전체 자료", queryAlias: "all", icon: FolderOpen },
  { id: "gallery", label: "출강 레퍼런스 · 포토", queryAlias: "gallery", icon: Camera },
  { id: "material", label: "강의교안 · 표준자료", queryAlias: "materials", icon: FileText },
  { id: "video", label: "동영상 샘플", queryAlias: "videos", icon: PlayCircle },
  { id: "press", label: "보도자료 (Press)", queryAlias: "press", icon: Newspaper },
];

function resolveInitialTab(): TabFilter {
  const tab = new URLSearchParams(window.location.search).get("tab")?.toLowerCase();
  if (tab === "gallery") return "gallery";
  if (tab === "materials" || tab === "material") return "material";
  if (tab === "videos" || tab === "video") return "video";
  if (tab === "press") return "press";
  return "all";
}

function getTypeMeta(type: ResourceType) {
  switch (type) {
    case "gallery":
      return { label: "출강 레퍼런스", badgeClass: "bg-[#0C4DA2] text-white", icon: Camera };
    case "material":
      return { label: "강의교안 · 자료", badgeClass: "bg-emerald-600 text-white", icon: FileText };
    case "video":
      return { label: "동영상 샘플", badgeClass: "bg-indigo-600 text-white", icon: PlayCircle };
    case "press":
      return { label: "보도자료", badgeClass: "bg-amber-600 text-white", icon: Newspaper };
    default:
      return { label: "자료", badgeClass: "bg-slate-600 text-white", icon: FolderOpen };
  }
}

export default function Resources() {
  const [activeTab, setActiveTab] = useState<TabFilter>(resolveInitialTab);
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ResourceItem | null>(null);

  useDocumentHead({
    title: `레퍼런스 · 자료실 | ${company.brandName}`,
    description: `${company.brandName} 기업·금융·공공기관 출강 레퍼런스, 강의교안 샘플, 동영상 자료 및 보도자료 아카이브`,
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchResources(activeTab === "all" ? "all" : activeTab).then((res) => {
      if (!cancelled) {
        setItems(res);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.title, item.summary, item.content, item.categoryTag, item.clientOrSource || ""]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [items, search]);

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 opacity-90 [&_a]:text-white/90 [&_button]:text-white/90">
            <PageUtilityLinks />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <Badge className="bg-white/15 text-white border-white/25 mb-3">
                REFERENCE · MATERIALS · MEDIA ARCHIVE
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">레퍼런스 · 자료실</h1>
              <p className="text-white/85 text-base sm:text-lg max-w-2xl">
                대기업·금융권·공공기관 출강 레퍼런스와 표준 강의교안, 동영상 샘플, 보도자료를 확인하실 수 있습니다.
              </p>
            </div>

            <div className="w-full lg:w-[360px] relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="자료 제목, 분야, 기관명 검색..."
                className="pl-10 h-11 bg-white text-foreground border-0 shadow-md rounded-xl"
                data-testid="input-resources-search"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="bg-slate-50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TAB_CONFIG.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <Button
                  key={tab.id}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    active
                      ? "bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                      : "bg-white hover:border-[#0C4DA2]/50"
                  }
                  data-testid={`resources-tab-${tab.id}`}
                >
                  <Icon className="w-3.5 h-3.5 mr-1.5" />
                  {tab.label}
                </Button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Button variant="ghost" size="sm" asChild className="h-8 text-xs">
              <Link to="/notices">
                <Megaphone className="w-3.5 h-3.5 mr-1 text-[#0C4DA2]" />
                공지사항
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="h-8 text-xs">
              <Link to="/faq">
                <HelpCircle className="w-3.5 h-3.5 mr-1 text-[#0C4DA2]" />
                자주 묻는 질문(FAQ)
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Resource Cards */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-60 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <p className="text-muted-foreground mb-4">검색 조건에 일치하는 자료가 없습니다.</p>
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setActiveTab("all");
              }}
            >
              전체 자료 보기
            </Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="resources-grid">
            {filteredItems.map((item) => {
              const meta = getTypeMeta(item.resourceType);
              const TypeIcon = meta.icon;
              return (
                <Card
                  key={item.id}
                  className="hover:shadow-lg hover:border-[#0C4DA2]/40 transition-all flex flex-col"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge className={`${meta.badgeClass} text-[11px] inline-flex items-center gap-1`}>
                        <TypeIcon className="w-3 h-3" />
                        {meta.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.publishedAt}
                      </span>
                    </div>
                    <CardTitle className="text-lg leading-snug line-clamp-2">
                      {item.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="pt-0 flex flex-col flex-1">
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3">
                      {item.summary}
                    </p>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="space-y-1 mb-4 text-xs text-foreground/85 bg-slate-50 rounded-lg p-3 border border-border/50">
                        {item.highlights.map((hl, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0C4DA2] mt-0.5 flex-shrink-0" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                      <Badge variant="secondary" className="text-[11px]">
                        {item.categoryTag}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-[#0C4DA2] hover:bg-[#0C4DA2]/5 text-xs font-semibold"
                        onClick={() => setSelectedItem(item)}
                      >
                        자세히 보기
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Bottom CTA */}
      <section className="bg-slate-50 border-t border-border py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-2">기관 맞춤형 제안서 · 강의교안 전체본이 필요하신가요?</h2>
          <p className="text-sm sm:text-base text-muted-foreground mb-5">
            교육 주제와 대상 인원을 알려주시면 상세 커리큘럼 PDF와 후보 강사 샘플 영상을 함께 회신해 드립니다.
          </p>
          <Button className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold" size="lg" asChild>
            <Link to="/inquiry?type=curriculum">맞춤 제안서 · 교안 요청하기</Link>
          </Button>
        </div>
      </section>

      {/* Resource Detail Dialog */}
      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        <DialogContent className="max-w-xl">
          {selectedItem && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={getTypeMeta(selectedItem.resourceType).badgeClass}>
                    {getTypeMeta(selectedItem.resourceType).label}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {selectedItem.categoryTag}
                  </Badge>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {selectedItem.publishedAt}
                  </span>
                </div>
                <DialogTitle className="text-xl leading-snug">{selectedItem.title}</DialogTitle>
                {selectedItem.clientOrSource && (
                  <DialogDescription className="text-xs pt-1">
                    출처 / 수행 대상: {selectedItem.clientOrSource}
                  </DialogDescription>
                )}
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <p className="text-foreground leading-relaxed">{selectedItem.content}</p>
                {selectedItem.highlights && (
                  <div className="rounded-lg bg-slate-50 p-4 border border-border space-y-1.5">
                    {selectedItem.highlights.map((hl, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-[#0C4DA2] flex-shrink-0" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-border flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedItem(null)}>
                    닫기
                  </Button>
                  <Button
                    className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
                    asChild
                    onClick={() => setSelectedItem(null)}
                  >
                    <Link
                      to={`/inquiry?type=curriculum&category=${encodeURIComponent(selectedItem.categoryTag)}`}
                    >
                      {selectedItem.attachmentLabel || "관련 제안서 문의하기"}
                    </Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
