import { Phone, Mail, MapPin, Building2, FileText } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { company } from "@/data";
import { assetUrl } from "@/lib/utils";
import ExecutiveContactPill from "@/components/executive-contact-pill";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [location] = useLocation();
  const { isAdmin } = useAdminAuth();
  const adminHref = isAdmin
    ? "/admin"
    : `/admin?from=${encodeURIComponent(`${location}${typeof window !== "undefined" ? window.location.search : ""}`)}`;

  return (
    <footer className="bg-[#0B132B] text-white pt-14 pb-28 md:pb-24 mobile-safe-bottom">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-12 gap-8">
          {/* Company Info & Business Registration */}
          <div className="md:col-span-5">
            <div className="mb-5">
              <Link
                to="/"
                aria-label="이비씨에듀 홈"
                className="inline-block hover:opacity-90 transition-opacity"
                data-testid="footer-logo"
              >
                <img
                  src={assetUrl("/ci/logo-dark.svg")}
                  alt="이비씨에듀 EBC Edu"
                  width={201}
                  height={64}
                  loading="lazy"
                  className="h-12 sm:h-14 w-auto object-contain select-none"
                  draggable={false}
                />
              </Link>
              <p className="mt-3 text-[13px] text-slate-400 leading-snug break-keep">
                {company.tagline}
              </p>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-5 max-w-md">
              {company.description}
            </p>
            <div
              className="text-xs text-gray-400 space-y-1.5 border-t border-white/10 pt-4"
              data-testid="footer-business-info"
            >
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <span>
                  상호: <strong className="text-gray-200">{company.legalName}</strong> ({company.businessTypeLabel})
                </span>
                <span>
                  {company.representativeTitle}: <strong className="text-gray-200">{company.representativeName}</strong>
                </span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-gray-400" />
                  사업자등록번호: <strong className="text-gray-200">{company.businessRegistrationNumber}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-gray-400" />
                  {company.heritageLabel} · {company.openedYear}년 개업
                </span>
              </div>
            </div>
          </div>

          {/* Option B 3 Core Tracks + Special Links */}
          <div className="md:col-span-3">
            <h4 className="font-semibold mb-4 text-white">주력 교육 · 강사파견</h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link
                  to="/programs?track=leadership"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-leadership"
                >
                  ① 리더십 · 소통 · 조직활성화
                </Link>
              </li>
              <li>
                <Link
                  to="/programs?track=hrd-job"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-hrd-job"
                >
                  ② 직무 · HRD · 산업안전 · 법정
                </Link>
              </li>
              <li>
                <Link
                  to="/programs?track=ai-trend"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-ai-trend"
                >
                  ③ AI 실무 · 경영트렌드 · 서점 AX
                </Link>
              </li>
              <li>
                <Link
                  to="/programs?track=special"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-special"
                >
                  특화 · K-GAB · 뇌과학 · 출판/SW
                </Link>
              </li>
              <li>
                <Link
                  to="/apply"
                  className="hover:text-white transition-colors text-accent"
                  data-testid="footer-link-partner"
                >
                  파트너 강사 등록 (등록비 0원)
                </Link>
              </li>
              <li>
                <Link
                  to="/resources"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-resources"
                >
                  레퍼런스 · 자료실
                </Link>
              </li>
              <li className="pt-1 border-t border-white/10">
                <Link
                  to="/about"
                  className="hover:text-white transition-colors mr-4"
                  data-testid="footer-link-about"
                >
                  회사소개
                </Link>
                <Link
                  to="/notices"
                  className="hover:text-white transition-colors mr-4"
                  data-testid="link-notices"
                >
                  공지사항
                </Link>
                <Link
                  to="/faq"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-faq"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="md:col-span-4">
            <h4 className="font-semibold mb-4 text-white">섭외 문의 및 오시는 길</h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li className="flex items-center" data-testid="contact-phone">
                <Phone className="w-4 h-4 mr-2.5 flex-shrink-0 text-primary" />
                <span>
                  대표전화 · FAX:{" "}
                  <a
                    href={`tel:${company.contact.phone}`}
                    className="hover:text-white transition-colors font-medium text-white"
                  >
                    {company.contact.phone}
                  </a>
                </span>
              </li>
              <li className="flex items-center" data-testid="contact-email">
                <Mail className="w-4 h-4 mr-2.5 flex-shrink-0 text-primary" />
                <a
                  href={`mailto:${company.contact.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {company.contact.email}
                </a>
              </li>
              <li className="flex items-start" data-testid="contact-address">
                <MapPin className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                <span>{company.address}</span>
              </li>
              <li className="text-xs text-gray-400 pt-1">
                운영시간: {company.contact.hours}
              </li>
            </ul>
          </div>
        </div>

        {/* Executive Direct Contact Slim Pill Bar */}
        <div className="mt-8">
          <ExecutiveContactPill variant="footer" />
        </div>

        <hr className="border-white/10 my-6" />

        <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-xs sm:text-sm gap-4">
          <p data-testid="copyright">
            &copy; {company.copyrightStartYear}–{currentYear} {company.legalName} ({company.brandNameEn}). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link
              to="/privacy"
              className="hover:text-white transition-colors min-h-[44px] inline-flex items-center"
              data-testid="link-privacy"
            >
              개인정보처리방침
            </Link>
            <Link
              to="/terms"
              className="hover:text-white transition-colors min-h-[44px] inline-flex items-center"
              data-testid="link-terms"
            >
              이용약관
            </Link>
            <Link
              to={adminHref}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 touch-manipulation cursor-pointer"
              data-testid="link-admin-entry"
            >
              {isAdmin ? "🔐 관리자 대시보드" : "관리자"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
