import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Company Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-primary text-primary-foreground w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
              EBC
            </div>
            <div className="text-xl font-bold text-foreground">이비씨에듀</div>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <button 
              onClick={() => scrollToSection('home')}
              className="text-muted-foreground hover:text-primary transition-colors font-medium"
              data-testid="nav-home"
            >
              홈
            </button>
            <button 
              onClick={() => scrollToSection('instructors')}
              className="text-muted-foreground hover:text-primary transition-colors font-medium"
              data-testid="nav-instructors"
            >
              강사진
            </button>
            <Link to="/programs">
              <button className="text-muted-foreground hover:text-primary transition-colors font-medium" data-testid="nav-courses">
                강의
              </button>
            </Link>
            <Link to="/notices">
              <button className="text-muted-foreground hover:text-primary transition-colors font-medium" data-testid="nav-notice">
                공지사항
              </button>
            </Link>
            <Link to="/inquiry">
              <button className="text-muted-foreground hover:text-primary transition-colors font-medium" data-testid="nav-contact">
                문의
              </button>
            </Link>
          </nav>
          
          {/* CTA Button */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/admin">
              <Button variant="outline" className="px-4 py-2 rounded-md font-medium" data-testid="button-admin">
                관리자
              </Button>
            </Link>
            <Link to="/programs">
              <Button className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors" data-testid="button-enroll">
                수강신청
              </Button>
            </Link>
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-muted-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {isMenuOpen ? <X className="text-xl" /> : <Menu className="text-xl" />}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-border">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <button 
                onClick={() => scrollToSection('home')}
                className="block px-3 py-2 text-muted-foreground hover:text-primary transition-colors font-medium w-full text-left"
                data-testid="mobile-nav-home"
              >
                홈
              </button>
              <button 
                onClick={() => scrollToSection('instructors')}
                className="block px-3 py-2 text-muted-foreground hover:text-primary transition-colors font-medium w-full text-left"
                data-testid="mobile-nav-instructors"
              >
                강사진
              </button>
              <Link to="/programs">
                <button className="block px-3 py-2 text-muted-foreground hover:text-primary transition-colors font-medium w-full text-left" data-testid="mobile-nav-courses">
                  강의
                </button>
              </Link>
              <Link to="/notices">
                <button className="block px-3 py-2 text-muted-foreground hover:text-primary transition-colors font-medium w-full text-left" data-testid="mobile-nav-notice">
                  공지사항
                </button>
              </Link>
              <Link to="/inquiry">
                <button className="block px-3 py-2 text-muted-foreground hover:text-primary transition-colors font-medium w-full text-left" data-testid="mobile-nav-contact">
                  문의
                </button>
              </Link>
              <Button className="w-full mt-2 bg-primary text-primary-foreground hover:bg-primary/90" data-testid="mobile-button-enroll">
                수강신청
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
