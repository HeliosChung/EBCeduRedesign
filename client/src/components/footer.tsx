import { Facebook, Instagram, Youtube, Phone, Mail, MapPin } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Footer() {
  const [location, setLocation] = useLocation();

  const handleTestimonialsClick = () => {
    if (location === "/") {
      const element = document.getElementById("testimonials");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    setLocation("/");
    setTimeout(() => {
      const element = document.getElementById("testimonials");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  return (
    <footer className="bg-foreground text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-primary text-primary-foreground w-12 h-12 rounded-lg flex items-center justify-center font-bold text-xl">
                EBC
              </div>
              <div className="text-2xl font-bold">이비씨에듀</div>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              전문 교육의 새로운 기준을 제시하며, 최고의 강사진과 체계적인 커리큘럼으로
              수강생들의 성공을 지원합니다.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://facebook.com/ebcedu"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="페이스북"
                className="bg-white/10 w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="link-facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com/ebcedu"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="인스타그램"
                className="bg-white/10 w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://youtube.com/@ebcedu"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="유튜브"
                className="bg-white/10 w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="link-youtube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">빠른 링크</h4>
            <ul className="space-y-2 text-gray-300">
              <li>
                <Link
                  to="/programs"
                  className="hover:text-white transition-colors inline-block"
                  data-testid="link-courses"
                >
                  강의 목록
                </Link>
              </li>
              <li>
                <Link
                  to="/instructors"
                  className="hover:text-white transition-colors inline-block"
                  data-testid="link-instructors"
                >
                  강사진 소개
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleTestimonialsClick}
                  className="hover:text-white transition-colors"
                  data-testid="link-reviews"
                >
                  수강후기
                </button>
              </li>
              <li>
                <Link
                  to="/notices"
                  className="hover:text-white transition-colors inline-block"
                  data-testid="link-notices"
                >
                  공지사항
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">문의</h4>
            <ul className="space-y-2 text-gray-300">
              <li className="flex items-center" data-testid="contact-phone">
                <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                <a href="tel:02-6263-0487" className="hover:text-white transition-colors">
                  02-6263-0487
                </a>
              </li>
              <li className="flex items-center" data-testid="contact-email">
                <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
                <a href="mailto:sdhankr@gmail.com" className="hover:text-white transition-colors">
                  sdhankr@gmail.com
                </a>
              </li>
              <li className="flex items-start" data-testid="contact-address">
                <MapPin className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
                <span>서울시 종로구 옥인6길32 고려빌라B02호</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-gray-700 my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm">
          <p data-testid="copyright">&copy; 2024 이비씨에듀. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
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
