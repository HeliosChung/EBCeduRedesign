import { Type } from "lucide-react";
import {
  useTextScale,
  TEXT_SCALE_STEPS,
  TEXT_SCALE_LABELS,
  type TextScale,
} from "@/hooks/use-text-scale";
import { cn } from "@/lib/utils";

interface TextScaleToggleProps {
  variant?: "toolbar" | "compact" | "mobile-panel";
  className?: string;
}

export default function TextScaleToggle({
  variant = "toolbar",
  className,
}: TextScaleToggleProps) {
  const { scale, setScale, increase, decrease, reset, canIncrease, canDecrease } = useTextScale();

  if (variant === "mobile-panel") {
    return (
      <div
        className={cn(
          "rounded-xl border border-border bg-slate-50 p-3.5 space-y-2.5",
          className,
        )}
        role="group"
        aria-label="화면 글자 크기 조절"
        data-testid="mobile-text-scale-panel"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Type className="w-4 h-4 text-[#0C4DA2]" />
            글자 크기
          </span>
          <span className="text-xs font-semibold text-[#0C4DA2]" aria-live="polite">
            {TEXT_SCALE_LABELS[scale]} ({scale}%)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {TEXT_SCALE_STEPS.map((step: TextScale) => {
            const active = scale === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => setScale(step)}
                aria-pressed={active}
                data-testid={`mobile-scale-${step}`}
                className={cn(
                  "min-h-[48px] min-w-[44px] rounded-lg py-2 px-1.5 text-center border transition-colors font-semibold leading-tight flex flex-col items-center justify-center",
                  active
                    ? "bg-[#0C4DA2] text-white border-[#0C4DA2] shadow-sm"
                    : "bg-white text-foreground border-border hover:border-[#0C4DA2]/50",
                )}
                style={{ fontSize: "13px" }}
              >
                <div>{TEXT_SCALE_LABELS[step]}</div>
                <div className={cn("text-[11px] font-normal mt-0.5", active ? "text-white/85" : "text-muted-foreground")}>
                  {step}%
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isCompact = variant === "compact";

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      role="group"
      aria-label="화면 글자 크기 조절"
      data-testid={isCompact ? "text-scale-compact" : "text-scale-toolbar"}
    >
      {!isCompact && (
        <span
          className="inline-flex items-center gap-1 text-muted-foreground font-medium select-none"
          style={{ fontSize: "12px" }}
        >
          <Type className="w-3.5 h-3.5 text-[#0C4DA2]" />
          글자크기
        </span>
      )}

      {/* Use fixed px sizing on the control chrome itself so the toggle never bloats or wraps at 130% */}
      <div
        className="inline-flex items-center rounded-lg border border-border bg-white shadow-2xs overflow-hidden divide-x divide-border"
        style={{ fontSize: "12px", lineHeight: "1" }}
      >
        <button
          type="button"
          onClick={decrease}
          disabled={!canDecrease}
          title="글자 작게"
          aria-label="글자 크기 축소"
          data-testid="button-scale-decrease"
          className={cn(
            isCompact ? "min-h-[44px] min-w-[44px] px-[4px]" : "min-h-[32px] px-2.5",
            "font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C4DA2] inline-flex items-center justify-center",
            canDecrease
              ? "text-foreground hover:bg-slate-100 active:bg-slate-200 cursor-pointer"
              : "text-muted-foreground/40 cursor-not-allowed bg-slate-50/60",
          )}
        >
          가-
        </button>

        <button
          type="button"
          onClick={reset}
          title={scale === 100 ? "현재 기본 크기(100%)" : "기본 크기(100%)로 재설정"}
          aria-label={`현재 글자 크기 ${scale}%, 클릭 시 기본 크기로 재설정`}
          aria-live="polite"
          data-testid="button-scale-reset"
          className={cn(
            isCompact ? "min-h-[44px] min-w-[44px] px-[4px]" : "min-h-[32px] px-2.5",
            "font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C4DA2] inline-flex items-center justify-center",
            scale === 100
              ? "text-foreground hover:bg-slate-100"
              : "bg-[#0C4DA2]/10 text-[#0C4DA2] hover:bg-[#0C4DA2]/20",
          )}
        >
          {isCompact ? `${scale}%` : scale === 100 ? "기본" : `${scale}%`}
        </button>

        <button
          type="button"
          onClick={increase}
          disabled={!canIncrease}
          title="글자 크게"
          aria-label="글자 크기 확대"
          data-testid="button-scale-increase"
          className={cn(
            isCompact ? "min-h-[44px] min-w-[44px] px-[4px]" : "min-h-[32px] px-2.5",
            "font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C4DA2] inline-flex items-center justify-center",
            canIncrease
              ? "text-[#0C4DA2] hover:bg-[#0C4DA2]/10 active:bg-[#0C4DA2]/20 cursor-pointer"
              : "text-muted-foreground/40 cursor-not-allowed bg-slate-50/60",
          )}
        >
          가+
        </button>
      </div>
    </div>
  );
}
