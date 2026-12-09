import { useState } from "react";
import { Phone, Mail, Copy, Check } from "lucide-react";
import { company } from "@/data";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ExecutiveContactPillProps {
  variant?: "footer" | "inquiry";
  className?: string;
}

export default function ExecutiveContactPill({
  variant = "inquiry",
  className,
}: ExecutiveContactPillProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const officePhone = company.contact.phone || "02-6263-0487";
  const officialEmail = company.contact.email || "sdhankr@gmail.com";
  const isFooter = variant === "footer";

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(officialEmail);
      } else {
        const ta = document.createElement("textarea");
        ta.value = officialEmail;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      toast({
        title: "이메일 주소가 복사되었습니다",
        description: officialEmail,
      });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast({
        title: "이메일 복사 안내",
        description: officialEmail,
      });
    }
  };

  return (
    <div
      data-testid={`executive-contact-pill-${variant}`}
      className={cn(
        "w-full max-w-full rounded-2xl lg:rounded-full border px-3.5 py-2.5 sm:px-4 sm:py-2 transition-colors",
        isFooter
          ? "bg-white/10 border-white/20 text-white"
          : "bg-[#0C4DA2]/[0.06] border-[#0C4DA2]/25 text-foreground",
        className,
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 min-w-0">
        <div className="inline-flex items-center justify-center lg:justify-start gap-2 min-w-0">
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
              "hidden lg:inline select-none",
              isFooter ? "text-white/35" : "text-[#0C4DA2]/35",
            )}
            aria-hidden="true"
          >
            |
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center sm:justify-center lg:justify-end gap-2 min-w-0 w-full lg:w-auto">
          {/* Office Direct Phone */}
          <a
            href={`tel:${officePhone}`}
            aria-label={`총괄 관리자 ${company.representativeName} ${company.representativeTitle} 대표번호 ${officePhone} 전화 걸기`}
            data-testid={`executive-tel-office-${variant}`}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 min-h-[48px] min-w-[48px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all touch-manipulation active:scale-[0.98] whitespace-nowrap leading-snug w-full sm:w-auto",
              isFooter
                ? "bg-white/15 hover:bg-white/25 active:bg-white/30 text-white border border-white/20"
                : "bg-[#0C4DA2] hover:bg-[#093B7E] active:bg-[#082F66] text-white shadow-2xs",
            )}
          >
            <Phone className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>☎ {officePhone}</span>
          </a>

          {/* Official Email (mailto + one-click copy pill group) */}
          <div className="flex items-stretch gap-1.5 min-w-0 w-full sm:w-auto">
            <a
              href={`mailto:${officialEmail}`}
              aria-label={`총괄 관리자 ${company.representativeName} ${company.representativeTitle} 공식 이메일 ${officialEmail} 메일 보내기`}
              data-testid={`executive-email-link-${variant}`}
              className={cn(
                "inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[48px] min-w-0 px-2.5 sm:px-3 py-2 rounded-full text-[11px] sm:text-sm font-semibold transition-all touch-manipulation active:scale-[0.98] leading-snug flex-1 sm:flex-initial",
                isFooter
                  ? "bg-amber-400/20 hover:bg-amber-400/30 active:bg-amber-400/35 text-amber-100 border border-amber-300/35"
                  : "bg-white hover:bg-slate-50 active:bg-slate-100 text-[#0C4DA2] border border-[#0C4DA2]/30 shadow-2xs",
              )}
            >
              <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" aria-hidden="true" />
              <span className="break-all sm:break-normal">{officialEmail}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`이메일 주소 ${officialEmail} 복사`}
              data-testid={`executive-email-copy-${variant}`}
              className={cn(
                "inline-flex items-center justify-center gap-1 min-h-[48px] min-w-[48px] px-2.5 sm:px-3 py-2 rounded-full text-xs font-semibold transition-all touch-manipulation active:scale-[0.96] flex-shrink-0 whitespace-nowrap cursor-pointer",
                isFooter
                  ? "bg-white/15 hover:bg-white/25 active:bg-white/30 text-white border border-white/25"
                  : "bg-white hover:bg-[#0C4DA2]/10 active:bg-[#0C4DA2]/20 text-foreground border border-border shadow-2xs",
              )}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" aria-hidden="true" />
                  <span>복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
