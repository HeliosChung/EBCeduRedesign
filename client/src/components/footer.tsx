import { Phone, Mail, MapPin, Building2, FileText } from "lucide-react";
import { Link } from "wouter";
import { company } from "@/data";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-foreground text-white py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-12 gap-8">
          {/* Company Info & Business Registration */}
          <div className="md:col-span-5">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-primary text-primary-foreground w-11 h-11 rounded-lg flex items-center justify-center font-bold text-lg">
                EBC
              </div>
              <div>
                <div className="text-xl font-bold leading-tight">{company.brandName}</div>
                <div className="text-xs text-gray-400">{company.tagline}</div>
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

          {/* 4 Business Pillars Links */}
          <div className="md:col-span-3">
            <h4 className="font-semibold mb-4 text-white">핵심 사업 영역</h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link
                  to="/programs?pillar=hrd"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-hrd"
                >
                  기업교육 · HRD · 산업안전
                </Link>
              </li>
              <li>
                <Link
                  to="/programs?pillar=ax-consulting"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-ax"
                >
                  경영 · 소상공인 · 서점 AX 컨설팅
                </Link>
              </li>
              <li>
                <Link
                  to="/programs?pillar=kgab-senior"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-kgab"
                >
                  시니어 평생교육 · K-GAB
                </Link>
              </li>
              <li>
                <Link
                  to="/programs?pillar=publishing-sw"
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-publishing"
                >
                  출판 및 AI 교육·업무 SW 개발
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
            <h4 className="font-semibold mb-4 text-white">문의 및 오시는 길</h4>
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
                  className="hover:text-white transition-colors"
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

        <hr className="border-gray-800 my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-xs sm:text-sm gap-4">
          <p data-testid="copyright">
            &copy; {company.copyrightStartYear}–{currentYear} {company.legalName} ({company.brandNameEn}). All rights reserved.
          </p>
          <div className="flex space-x-6">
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
