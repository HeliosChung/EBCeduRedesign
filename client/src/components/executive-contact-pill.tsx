import { Phone, Smartphone } from "lucide-react";
import { company } from "@/data";
import { cn } from "@/lib/utils";

interface ExecutiveContactPillProps {
  variant?: "footer" | "inquiry";
  className?: string;
}

export default function ExecutiveContactPill({
  variant = "inquiry",
  className,
}: ExecutiveContactPillProps) {
  const officePhone = company.contact.phone || "02-6263-0487";
  const directMobile = company.contact.mobile || "010-9511-2609";
  const isFooter = variant === "footer";

  return (
    <div
      data-testid={`executive-contact-pill-${variant}`}
      className={cn(
        "w-full max-w-full rounded-2xl sm:rounded-full border px-3.5 py-2 sm:px-4 sm:py-1.5 transition-colors",
        isFooter
          ? "bg-white/10 border-white/20 text-white"
          : "bg-[#0C4DA2]/[0.06] border-[#0C4DA2]/25 text-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-x-2 gap-y-1.5 min-w-0">
        <div className="inline-flex items-center gap-2 min-w-0">
          <span
            className={cn(
              "inline-block w-2 h-2 rounded-full flex-shrink-0",
              isFooter ? "bg-amber-400" : "bg-[#0C4DA2]",
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              "text-xs sm:text-sm font-bold break-keep whitespace-normal leading-snug",
              isFooter ? "text-white" : "text-[#0C4DA2]",
            )}
          >
            총괄 관리자 {company.representativeName} {company.representativeTitle}
          </span>
          <span
            className={cn(
              "hidden sm:inline select-none",
              isFooter ? "text-white/35" : "text-[#0C4DA2]/35",
            )}
            aria-hidden="true"
          >
            |
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 min-w-0">
          <a
            href={`tel:${officePhone}`}
            aria-label={`총괄 관리자 ${company.representativeName} ${company.representativeTitle} 대표번호 ${officePhone} 전화 걸기`}
            data-testid={`executive-tel-office-${variant}`}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors break-keep whitespace-normal leading-snug",
              isFooter
                ? "bg-white/15 hover:bg-white/25 text-white border border-white/20"
                : "bg-white hover:bg-[#0C4DA2] hover:text-white text-[#0C4DA2] border border-[#0C4DA2]/30 shadow-2xs",
            )}
          >
            <Phone className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span>☎ {officePhone}</span>
          </a>

          <span
            className={cn(
              "hidden xs:inline select-none font-bold",
              isFooter ? "text-white/40" : "text-muted-foreground",
            )}
            aria-hidden="true"
          >
            ·
          </span>

          <a
            href={`tel:${directMobile}`}
            aria-label={`총괄 관리자 ${company.representativeName} ${company.representativeTitle} 직통 휴대전화 ${directMobile} 전화 걸기`}
            data-testid={`executive-tel-mobile-${variant}`}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors break-keep whitespace-normal leading-snug",
              isFooter
                ? "bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-300/35"
                : "bg-[#0C4DA2] hover:bg-[#093B7E] text-white shadow-2xs",
            )}
          >
            <Smartphone className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span>📱 {directMobile}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
