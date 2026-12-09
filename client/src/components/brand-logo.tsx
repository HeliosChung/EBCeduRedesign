import { assetUrl, cn } from "@/lib/utils";
import { company } from "@/data";

interface BrandLogoProps {
  variant: "light" | "dark";
  showSlogan?: boolean;
  className?: string;
}

/**
 * EBC Edu 공식 CI 로고 컴포넌트
 * - > 640px (sm 이상): 가로형 전체 CI 로고 (/ci/logo-light.svg 또는 logo-dark.svg)
 * - <= 640px (모바일): 금문교+EBC 간략 마크 (/ci/mark-light.svg) + '이비씨에듀' 텍스트 조합
 */
export default function BrandLogo({
  variant,
  showSlogan = false,
  className,
}: BrandLogoProps) {
  const dark = variant === "dark";

  return (
    <span className={cn("inline-flex items-center gap-3 min-w-0", className)}>
      {/* Mobile (<= 640px): compact Golden Gate + EBC mark + brand name */}
      <span className="flex sm:hidden items-center gap-2 min-w-0">
        <img
          src={assetUrl(`/ci/mark-${variant}.svg`)}
          alt=""
          aria-hidden="true"
          width={32}
          height={32}
          className="h-8 w-8 object-contain select-none flex-shrink-0"
          draggable={false}
        />
        <span
          className={cn(
            "text-[15px] font-extrabold tracking-[-0.02em] leading-none whitespace-nowrap",
            dark ? "text-white" : "text-[#0F172A]",
          )}
        >
          {company.brandName}
        </span>
      </span>

      {/* Tablet & Desktop (> 640px): full horizontal CI logo */}
      <img
        src={assetUrl(`/ci/logo-${variant}.svg`)}
        alt="이비씨에듀 EBC Edu"
        width={201}
        height={64}
        className="hidden sm:block h-11 lg:h-12 xl:h-14 w-auto object-contain select-none flex-shrink-0"
        draggable={false}
      />

      {/* Optional slogan separated cleanly in HTML on wide desktop (xl+) */}
      {showSlogan && (
        <span
          className={cn(
            "hidden 2xl:flex items-center gap-3 text-[13px] leading-snug tracking-[-0.01em] whitespace-nowrap",
            dark ? "text-slate-400" : "text-slate-600",
          )}
        >
          <span
            aria-hidden="true"
            className={cn("h-7 w-px", dark ? "bg-white/20" : "bg-slate-300")}
          />
          {company.tagline}
        </span>
      )}
    </span>
  );
}
