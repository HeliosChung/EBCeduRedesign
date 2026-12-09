import { Phone, MessageSquareText } from "lucide-react";
import { Link } from "wouter";
import { company } from "@/data";

export default function StickyQuickBar() {
  return (
    <div
      className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-1.5 bg-slate-900 text-white p-1.5 rounded-full shadow-2xl border border-slate-700"
      data-testid="sticky-quick-bar"
    >
      <a
        href={`tel:${company.contact.phone}`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
        aria-label={`대표전화 ${company.contact.phone} 걸기`}
      >
        <Phone className="w-4 h-4 text-amber-400" />
        <span className="hidden sm:inline">{company.contact.phone}</span>
        <span className="sm:hidden">전화</span>
      </a>
      <Link
        to="/inquiry"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm font-semibold transition-colors"
        data-testid="sticky-button-inquiry"
      >
        <MessageSquareText className="w-4 h-4" />
        <span>1분 섭외 문의</span>
      </Link>
    </div>
  );
}
