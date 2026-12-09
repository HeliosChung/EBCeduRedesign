import { useState } from "react";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/utils";
import logos from "@/data/client-logos.json";

/**
 * 수행실적 기관 공식 CI 이미지 (public/ci/clients/*)
 * - 파일이 없거나 로드 실패 시 타이포그래피 배지로 안전하게 대체 (엑스박스 방지)
 * - 원본 해상도를 넘겨 확대하지 않아 선명도 유지 (최대 높이 48px)
 */
interface LogoProps {
  id: string;
  label: string;
  className?: string;
}

const MAX_H = 48;
const MAX_W = 160;

type LogoMeta = { file: string; w: number; h: number };

export default function ClientLogoBadge({ id, label, className }: LogoProps) {
  const meta = (logos as Record<string, LogoMeta>)[id];
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "flex h-[72px] w-full items-center justify-center rounded-xl border border-slate-100 bg-white px-4 py-2",
        className,
      )}
      data-testid={`logo-${id}`}
    >
      {meta && !failed ? (
        <img
          src={assetUrl(`/ci/clients/${meta.file}`)}
          alt={`${label} 로고`}
          width={meta.w}
          height={meta.h}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          style={{
            maxHeight: Math.min(meta.h, MAX_H),
            maxWidth: Math.min(meta.w, MAX_W),
            width: "auto",
            height: "auto",
          }}
          className="object-contain mix-blend-multiply"
        />
      ) : (
        <span
          role="img"
          aria-label={`${label} 로고`}
          className="text-center text-base font-extrabold leading-tight text-[#0C4DA2] break-keep"
        >
          {label}
        </span>
      )}
    </div>
  );
}
