import { useState } from "react";
import { Share2, Copy, Link2, Mail, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { getPrimaryCategory, getSubCategory } from "@/data/taxonomy";
import type { CleanedInstructor } from "@/services/api";

/**
 * Extracts ONLY broad province/city-level region names (시/도 · 광역권) from raw admin region text,
 * strictly stripping any detailed street/dong/gu/building address or sensitive info.
 */
const BROAD_REGIONS = [
  "서울",
  "수도권",
  "경기",
  "인천",
  "부산",
  "대구",
  "대전",
  "광주",
  "울산",
  "세종",
  "강원",
  "충북",
  "충남",
  "충청",
  "전북",
  "전남",
  "전라",
  "경북",
  "경남",
  "경상",
  "제주",
  "전국",
];

export function extractBroadRegion(rawRegion?: string | null): string {
  if (!rawRegion || !rawRegion.trim()) return "전국 출강 협의";
  const matched = BROAD_REGIONS.filter((r) => rawRegion.includes(r));
  if (matched.length > 0) {
    return Array.from(new Set(matched)).slice(0, 3).join("·");
  }
  return "전국 출강 협의";
}

/**
 * Builds a 100% client-safe share payload.
 * NEVER includes phone, email, detailed address, feeStandard, taxType, or adminNotes.
 */
export function buildClientSafeSharePayload(
  instructor: CleanedInstructor,
  rawRegion?: string | null,
) {
  const basePath = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  const shareUrl = `${window.location.origin}${basePath}/instructors?instructorId=${instructor.id}`;

  const broadRegion = extractBroadRegion(rawRegion);
  const categories = [
    ...instructor.primaryCategories.map((s) => getPrimaryCategory(s)?.name || s),
    ...instructor.subCategories.slice(0, 2).map((s) => getSubCategory(s)?.name || s),
  ];
  const uniqueCategories = Array.from(new Set(categories)).slice(0, 4);
  const specialtyText =
    uniqueCategories.length > 0
      ? uniqueCategories.join(", ")
      : instructor.legacySpecialties.slice(0, 4).join(", ") || "기업교육 전문";

  const careerHighlights = [
    ...(instructor.affiliation ? [`현) ${instructor.affiliation}`] : []),
    ...instructor.career.slice(0, 2),
  ]
    .slice(0, 3)
    .join(" / ");

  const topicsText =
    instructor.lectureTopics.length > 0
      ? instructor.lectureTopics.slice(0, 3).join(", ")
      : `${specialtyText} 맞춤 특강`;

  const title = `[이비씨에듀 추천 강사] ${instructor.name} 강사`;

  const summaryText = [
    `${title} | ${broadRegion}`,
    `• 전문분야: ${specialtyText}`,
    `• 주요 경력: ${careerHighlights || "기업교육 전문 강사"}`,
    `• 대표 강의주제: ${topicsText}`,
    `• 공개 프로필 보기: ${shareUrl}`,
  ].join("\n");

  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `${title} 프로필 안내`,
  )}&body=${encodeURIComponent(
    `안녕하세요, 이비씨에듀(EBC Edu)입니다.\n요청하신 교육에 적합한 추천 강사 프로필을 안내드립니다.\n\n${summaryText}\n\n추가 일정·견적 문의: 02-6263-0487`,
  )}`;

  return { title, summaryText, shareUrl, mailtoHref, broadRegion };
}

interface AdminClientShareButtonProps {
  instructor: CleanedInstructor;
  rawRegion?: string | null;
  variant?: "full" | "compact";
  className?: string;
}

export default function AdminClientShareButton({
  instructor,
  rawRegion,
  variant = "compact",
  className,
}: AdminClientShareButtonProps) {
  const { isAdmin } = useAdminAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [copiedType, setCopiedType] = useState<"summary" | "link" | null>(null);

  // Strict admin-only DOM guard
  if (!isAdmin) return null;

  const payload = buildClientSafeSharePayload(instructor, rawRegion);

  const isMobileShareEnvironment = () => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return false;
    return (
      typeof navigator.share === "function" &&
      (window.matchMedia("(max-width: 767px)").matches ||
        window.matchMedia("(pointer: coarse)").matches)
    );
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.summaryText,
        url: payload.shareUrl,
      });
      setOpen(false);
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        // Fall back to popover if native share fails
        setOpen(true);
      }
    }
  };

  const copyToClipboard = async (text: string, type: "summary" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedType(type);
    toast({
      title: type === "summary" ? "추천 프로필 요약이 복사되었습니다" : "프로필 링크가 복사되었습니다",
      description: "민감정보(연락처·강사료·메모)는 자동으로 제외되었습니다.",
    });
    window.setTimeout(() => setCopiedType(null), 1800);
  };

  const handleTriggerClick = (e: React.MouseEvent) => {
    if (isMobileShareEnvironment()) {
      e.preventDefault();
      handleNativeShare();
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="sm"
          onClick={handleTriggerClick}
          data-testid={`admin-share-btn-${instructor.id}`}
          className={
            variant === "full"
              ? `w-full bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold ${className || ""}`
              : `bg-[#0C4DA2]/10 hover:bg-[#0C4DA2]/20 text-[#0C4DA2] border border-[#0C4DA2]/30 font-semibold text-xs ${className || ""}`
          }
        >
          <Share2 className="w-4 h-4 mr-1.5 flex-shrink-0" />
          <span>{variant === "full" ? "고객사에 프로필 SNS 보내기" : "고객사 공유"}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-4 space-y-3 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>고객사 전달용 안심 공유</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            개인 연락처·이메일·상세주소·강사료·내부메모가 자동 제외된 추천 프로필만 전송됩니다.
          </p>
        </div>

        {/* Preview Box */}
        <pre className="text-[11px] bg-slate-50 border border-border rounded-lg p-2.5 whitespace-pre-wrap font-sans text-foreground/90 leading-relaxed max-h-36 overflow-y-auto">
          {payload.summaryText}
        </pre>

        <div className="space-y-2">
          <Button
            type="button"
            size="sm"
            className="w-full justify-start bg-[#0C4DA2] hover:bg-[#093B7E] text-white"
            onClick={() => copyToClipboard(payload.summaryText, "summary")}
            data-testid="share-copy-summary"
          >
            {copiedType === "summary" ? (
              <Check className="w-4 h-4 mr-2 text-emerald-300" />
            ) : (
              <Copy className="w-4 h-4 mr-2" />
            )}
            추천 프로필 요약 카드 복사 (카톡·문자용)
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full justify-start"
            onClick={() => copyToClipboard(payload.shareUrl, "link")}
            data-testid="share-copy-link"
          >
            {copiedType === "link" ? (
              <Check className="w-4 h-4 mr-2 text-emerald-600" />
            ) : (
              <Link2 className="w-4 h-4 mr-2 text-[#0C4DA2]" />
            )}
            공개 프로필 링크 복사 (?instructorId={instructor.id})
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full justify-start"
            asChild
            data-testid="share-mailto"
          >
            <a href={payload.mailtoHref}>
              <Mail className="w-4 h-4 mr-2 text-[#0C4DA2]" />
              이메일로 바로 보내기
            </a>
          </Button>

          {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="w-full justify-start text-xs text-muted-foreground"
              onClick={handleNativeShare}
            >
              <Share2 className="w-4 h-4 mr-2" />
              기기 공유 시트 열기
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
