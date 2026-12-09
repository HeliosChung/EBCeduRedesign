import { useState, useMemo } from "react";
import { Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Clock, Users, RotateCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  focusTracks,
  programs,
  instructors,
  type FocusTrackKey,
  type AudienceKey,
  type DurationTier,
} from "@/data";

const audienceOptions: Array<{ id: AudienceKey; label: string; desc: string }> = [
  { id: "executive", label: "경영진 · 임원", desc: "전략·AX·리더십 포럼" },
  { id: "manager", label: "팀장 · 중간관리자", desc: "코칭·성과·면접·안전" },
  { id: "employee", label: "전 임직원 · 실무자", desc: "AI 실무·소통·직무" },
  { id: "public_smb", label: "공공 · 소상공인 · 시니어", desc: "지자체·복지관·서점 AX" },
];

const durationOptions: Array<{ id: DurationTier; label: string; desc: string }> = [
  { id: "short", label: "2~4시간 특강 · 워크숍", desc: "반일 집중·법정/안전" },
  { id: "standard", label: "6~8시간 실전 과정", desc: "1일 완성 실습·롤플레이" },
  { id: "intensive", label: "다회차 · 컨설팅", desc: "진단~정착·10주 정규" },
];

export default function EbcMatchWidget() {
  const [selectedTrack, setSelectedTrack] = useState<FocusTrackKey>("leadership");
  const [selectedAudience, setSelectedAudience] = useState<AudienceKey>("manager");
  const [selectedDuration, setSelectedDuration] = useState<DurationTier>("standard");

  const matchedPrograms = useMemo(() => {
    const trackPrograms = programs.filter((p) => p.focusTrack === selectedTrack);
    const scored = trackPrograms.map((p) => {
      let score = 0;
      if (p.audienceTags.includes(selectedAudience)) score += 2;
      if (p.durationTier === selectedDuration) score += 2;
      if (p.assetGrade === "A") score += 1;
      if (p.isPopular === "true") score += 1;
      return { program: p, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 2).map((s) => s.program);
  }, [selectedTrack, selectedAudience, selectedDuration]);

  const matchedInstructors = useMemo(() => {
    const publicPool = instructors.filter(
      (i) => i.id !== "han-suna" && i.id !== "jung-seungil",
    );
    const linkedIds = Array.from(
      new Set(matchedPrograms.map((p) => p.instructorId).filter((id): id is string => Boolean(id))),
    );
    const linked = linkedIds
      .map((id) => publicPool.find((i) => i.id === id))
      .filter((inst): inst is (typeof instructors)[number] => Boolean(inst));

    const trackPool = publicPool.filter(
      (i) => i.focusTrack === selectedTrack && !linkedIds.includes(i.id),
    );
    const tier1 = trackPool.filter((i) => i.tier === "tier1_verified");
    const tier2 = trackPool.filter((i) => i.tier === "tier2_network");
    const combined = [...linked, ...tier1, ...tier2];
    if (combined.length > 0) return combined.slice(0, 2);
    return publicPool.slice(0, 2);
  }, [selectedTrack, matchedPrograms]);

  const primaryProgram = matchedPrograms[0];
  const primaryInstructor = matchedInstructors[0];
  const activeTrackMeta = focusTracks.find((t) => t.id === selectedTrack);
  const audienceLabel = audienceOptions.find((a) => a.id === selectedAudience)?.label || "";
  const durationLabel = durationOptions.find((d) => d.id === selectedDuration)?.label || "";

  const inquiryUrl = `/inquiry?type=${activeTrackMeta?.pillar || "hrd"}&track=${selectedTrack}${
    primaryProgram ? `&programId=${primaryProgram.id}` : ""
  }${primaryInstructor ? `&instructorId=${primaryInstructor.id}` : ""}&audience=${encodeURIComponent(
    audienceLabel,
  )}&duration=${encodeURIComponent(durationLabel)}`;

  const handleReset = () => {
    setSelectedTrack("leadership");
    setSelectedAudience("manager");
    setSelectedDuration("standard");
  };

  return (
    <section
      id="ebc-match"
      className="py-16 lg:py-20 bg-muted/40 border-b border-border"
      data-testid="section-ebc-match"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <Badge variant="secondary" className="mb-3 px-4 py-1 text-sm bg-primary/10 text-primary">
            <Sparkles className="w-3.5 h-3.5 mr-1.5 inline" />
            EBC-MATCH 1분 맞춤 추천
          </Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-3">
            우리 조직에 딱 맞는 과정 · 검증 강사 1분 찾기
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
            분야 · 대상 · 시간 3가지만 선택하시면 7대 영역 21점 자체 검증 기준을 통과한
            최적의 교육과정과 전문 강사진 조합을 즉시 제안해 드립니다.
          </p>
        </div>

        <Card className="border-2 border-primary/15 shadow-lg overflow-hidden max-w-full">
          <CardContent className="p-0">
            <div className="grid lg:grid-cols-12">
              {/* Left: 3-Step Selector */}
              <div className="lg:col-span-7 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 bg-card">
                {/* Step 1: Track */}
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-sm font-bold text-foreground break-keep">
                      1단계. 희망 교육 분야 선택
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[44px] px-2 text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1 flex-shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      초기화
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 adaptive-grid-2 gap-2.5">
                    {focusTracks.map((track) => {
                      const active = selectedTrack === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => setSelectedTrack(track.id)}
                          data-testid={`match-track-${track.id}`}
                          className={`w-full h-full min-w-0 min-h-[48px] text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer touch-manipulation active:scale-[0.99] break-keep whitespace-normal leading-snug ${
                            active
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border hover:border-primary/40 bg-background active:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 min-w-0">
                            <span
                              className={`text-sm font-bold break-keep whitespace-normal leading-snug ${
                                active ? "text-primary" : "text-foreground"
                              }`}
                            >
                              {track.label}
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 break-keep whitespace-normal leading-snug">
                            {track.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Audience */}
                <div className="min-w-0">
                  <span className="block text-sm font-bold text-foreground mb-3 break-keep">
                    2단계. 주요 교육 대상
                  </span>
                  <div className="grid grid-cols-2 adaptive-grid-2 gap-2.5">
                    {audienceOptions.map((aud) => {
                      const active = selectedAudience === aud.id;
                      return (
                        <button
                          key={aud.id}
                          type="button"
                          onClick={() => setSelectedAudience(aud.id)}
                          data-testid={`match-audience-${aud.id}`}
                          className={`w-full h-full min-w-0 min-h-[48px] text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer touch-manipulation active:scale-[0.99] break-keep whitespace-normal leading-snug ${
                            active
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/40 bg-background active:bg-slate-50"
                          }`}
                        >
                          <div
                            className={`text-sm font-semibold break-keep whitespace-normal leading-snug ${
                              active ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {aud.label}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1 break-keep whitespace-normal leading-snug">
                            {aud.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Duration */}
                <div className="min-w-0">
                  <span className="block text-sm font-bold text-foreground mb-3 break-keep">
                    3단계. 희망 시간 · 운영 형태
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 adaptive-grid-3 gap-2.5">
                    {durationOptions.map((dur) => {
                      const active = selectedDuration === dur.id;
                      return (
                        <button
                          key={dur.id}
                          type="button"
                          onClick={() => setSelectedDuration(dur.id)}
                          data-testid={`match-duration-${dur.id}`}
                          className={`w-full h-full min-w-0 min-h-[48px] text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer touch-manipulation active:scale-[0.99] break-keep whitespace-normal leading-snug ${
                            active
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/40 bg-background active:bg-slate-50"
                          }`}
                        >
                          <div
                            className={`text-xs sm:text-sm font-semibold break-keep whitespace-normal leading-snug ${
                              active ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {dur.label}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1 break-keep whitespace-normal leading-snug">
                            {dur.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Live Recommendation Result */}
              <div className="lg:col-span-5 min-w-0 p-4 sm:p-6 lg:p-8 bg-primary/[0.04] border-t lg:border-t-0 lg:border-l border-border flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <Badge className="bg-primary text-primary-foreground text-xs">
                    EBC-Match 추천 결과
                  </Badge>
                  <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    7대 영역 21점 자체 검증
                  </span>
                </div>

                <div className="text-xs text-muted-foreground mb-4 bg-background/80 rounded-lg px-3 py-2 border border-border">
                  선택 조건:{" "}
                  <strong className="text-foreground">{activeTrackMeta?.shortLabel}</strong> ·{" "}
                  <strong className="text-foreground">{audienceLabel}</strong> ·{" "}
                  <strong className="text-foreground">{durationLabel}</strong>
                </div>

                {/* Recommended Programs */}
                <div className="space-y-3 mb-5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    추천 표준 과정 ({matchedPrograms.length})
                  </h3>
                  {matchedPrograms.map((prog) => (
                    <Link
                      key={prog.id}
                      to={`/programs?track=${prog.focusTrack}`}
                      className="block w-full bg-background rounded-xl p-3.5 border border-border shadow-xs hover:border-primary/50 active:scale-[0.99] active:bg-slate-50 transition-all cursor-pointer touch-manipulation"
                      data-testid={`match-result-program-${prog.id}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-[11px] font-mono">
                          {prog.code}
                        </Badge>
                        {prog.assetGrade === "A" && (
                          <Badge variant="secondary" className="text-[11px] bg-emerald-100 text-emerald-800">
                            최신 실전 교안
                          </Badge>
                        )}
                      </div>
                      <div className="font-bold text-sm text-foreground leading-snug">
                        {prog.title}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground mt-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-primary" />
                          {prog.duration}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3 h-3 text-primary" />
                          {prog.target.split(" · ").slice(0, 2).join(" · ")}
                        </span>
                      </div>
                      {prog.recommendedInstructorTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {prog.recommendedInstructorTags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>

                {/* Recommended Instructors */}
                <div className="space-y-2.5 mb-6 flex-1">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    매칭 검증 강사진
                  </h3>
                  {matchedInstructors.map((inst) => (
                    <Link
                      key={inst.id}
                      to={`/instructor/${inst.id}`}
                      className="flex items-center gap-3 w-full min-h-[60px] bg-background rounded-xl p-3 border border-border hover:border-primary/50 active:scale-[0.99] active:bg-slate-50 transition-all touch-manipulation"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {inst.monogram}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-sm text-foreground break-keep whitespace-normal leading-snug">
                            {inst.name}
                          </span>
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 flex-shrink-0">
                            {inst.tier === "tier1_verified" ? "대표강사" : "맞춤큐레이션"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground break-keep whitespace-normal leading-snug mt-0.5">
                          {inst.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* CTA */}
                <div className="space-y-2.5 mt-auto">
                  <Button
                    asChild
                    size="lg"
                    className="w-full font-semibold min-h-[48px] h-auto py-2.5 px-4 whitespace-normal break-keep leading-snug"
                    data-testid="button-match-inquiry"
                  >
                    <Link to={inquiryUrl}>
                      이 조합으로 24시간 내 제안서 받기
                      <ArrowRight className="w-4 h-4 ml-2 flex-shrink-0" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="w-full min-h-[44px] h-auto py-2.5 px-4 whitespace-normal break-keep leading-snug"
                  >
                    <Link to={`/programs?track=${selectedTrack}`}>
                      {activeTrackMeta?.shortLabel} 전체 과정 보기
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
