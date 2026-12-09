import { Phone, Mail, MapPin, Building2, FileText } from "lucide-react";
import { Link } from "wouter";
import { company } from "@/data";
import { assetUrl } from "@/lib/utils";
import ExecutiveContactPill from "@/components/executive-contact-pill";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-foreground text-white pt-14 pb-28 md:pb-24 mobile-safe-bottom">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-12 gap-8">
          {/* Company Info & Business Registration */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5 mb-5">
              <div className="bg-white rounded-xl px-3 py-1.5 shadow-sm ring-1 ring-white/15 inline-flex items-center justify-center flex-shrink-0">
                <picture className="flex items-center">
                  <source srcSet={assetUrl("/images/brand/ebcedu-ci.webp")} type="image/webp" />
                  <img
                    src={assetUrl("/images/brand/ebcedu-ci.png")}
                    alt="이비씨에듀(EBC EDU) 공식 CI"
                    className="h-9 w-auto object-contain select-none"
                    loading="lazy"
                  />
                </picture>
              </div>
              <div className="min-w-0">
                <div className="text-xl font-bold leading-tight break-keep">{company.brandName}</div>
                <div className="text-xs text-gray-400 mt-0.5 break-keep leading-snug">{company.tagline}</div>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-5 max-w-md">
              {company.description}
            </p>
            <div
              className="text-xs text-gray-400 space-y-1.5 border-t border-gray-800 pt-4"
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
              <li className="pt-1 border-t border-gray-800">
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

        <hr className="border-gray-800 my-6" />

        <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-xs sm:text-sm gap-4">
          <p data-testid="copyright">
            &copy; {company.copyrightStartYear}–{currentYear} {company.legalName} ({company.brandNameEn}). All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link
              to="/privacy"
              className="hover:text-white transition-colors"
              data-testid="link-privacy"
            >
              개인정보처리방침
            </Link>
            <Link
              to="/terms"
              className="hover:text-white transition-colors"
              data-testid="link-terms"
            >
              이용약관
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
