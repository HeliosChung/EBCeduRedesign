import { Phone, MessageSquareText, Search, ArrowUp } from "lucide-react";
import { Link, useLocation } from "wouter";
import { company } from "@/data";
import { cn } from "@/lib/utils";

export default function StickyQuickBar() {
  const [location] = useLocation();
  const isInquiryPage = location.startsWith("/inquiry");
  const isInstructorsPage = location.startsWith("/instructors");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Desktop & Tablet Floating Quick Bar (md and up, hidden on /inquiry) */}
      {!isInquiryPage && (
        <div
          className="hidden md:flex fixed bottom-5 right-5 z-40 items-center gap-2 bg-slate-900 text-white p-1.5 rounded-full shadow-2xl border border-slate-700"
          data-testid="sticky-quick-bar"
        >
          <a
            href={`tel:${company.contact.phone}`}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-4 py-2 rounded-full text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            aria-label={`대표전화 ${company.contact.phone} 걸기`}
          >
            <Phone className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>{company.contact.phone}</span>
          </a>
          <Link
            to="/inquiry"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-5 py-2 rounded-full bg-[#0C4DA2] text-white hover:bg-[#093B7E] text-sm font-semibold transition-colors"
            data-testid="sticky-button-inquiry"
          >
            <MessageSquareText className="w-4 h-4 flex-shrink-0" />
            <span>1분 섭외 문의</span>
          </Link>
        </div>
      )}

      {/* Mobile Fixed Bottom Thumb-Zone Action Bar (<= 768px / md:hidden) */}
      <nav
        aria-label="모바일 빠른 실행 메뉴"
        data-testid="mobile-thumb-bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-border shadow-[0_-4px_20px_rgba(15,23,42,0.10)] px-3 pt-2"
        style={{
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="max-w-md mx-auto flex items-stretch gap-2">
          {/* [강사 검색] */}
          <Link
            to="/instructors"
            data-testid="mobile-cta-instructors"
            className={cn(
              "flex-1 min-w-0 min-h-[48px] rounded-xl border px-2 py-2 flex items-center justify-center gap-1.5 font-semibold transition-colors active:scale-[0.98]",
              isInstructorsPage
                ? "bg-[#0C4DA2]/10 border-[#0C4DA2] text-[#0C4DA2]"
                : "bg-slate-50 border-border text-foreground hover:bg-slate-100",
            )}
            style={{ fontSize: "clamp(12px, 3.4vw, 15px)" }}
          >
            <Search className="w-4 h-4 flex-shrink-0 text-[#0C4DA2]" />
            <span className="break-keep whitespace-normal leading-tight text-center">강사 검색</span>
          </Link>

          {/* [빠른 섭외 문의] Primary Thumb CTA */}
          <Link
            to="/inquiry"
            data-testid="mobile-cta-inquiry"
            className={cn(
              "flex-[1.35] min-w-0 min-h-[48px] rounded-xl px-2.5 py-2 flex items-center justify-center gap-1.5 font-bold text-white shadow-sm transition-colors active:scale-[0.98]",
              isInquiryPage
                ? "bg-[#093B7E] ring-2 ring-[#0C4DA2]/40"
                : "bg-[#0C4DA2] hover:bg-[#093B7E]",
            )}
            style={{ fontSize: "clamp(12px, 3.4vw, 15px)" }}
          >
            <MessageSquareText className="w-4 h-4 flex-shrink-0" />
            <span className="break-keep whitespace-normal leading-tight text-center">빠른 섭외 문의</span>
          </Link>

          {/* [맨 위로] */}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="페이지 맨 위로 이동"
            data-testid="mobile-cta-top"
            className="min-h-[48px] min-w-[52px] rounded-xl border border-border bg-white text-foreground hover:bg-slate-100 active:scale-[0.98] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors flex-shrink-0"
            style={{ fontSize: "11px", lineHeight: "1.1" }}
          >
            <ArrowUp className="w-4 h-4 text-[#0C4DA2]" />
            <span className="font-semibold">맨 위로</span>
          </button>
        </div>
      </nav>
    </>
  );
}
