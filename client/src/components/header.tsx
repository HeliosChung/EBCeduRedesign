import { useState, useEffect } from "react";
import { Menu, Phone, Lock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { navigationConfig, type MenuItem } from "./nav.config";
import TextScaleToggle from "./text-scale-toggle";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { company } from "@/data";
import { cn, assetUrl } from "@/lib/utils";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const { isAdmin, adminEmail, adminRoleLabel, signOut } = useAdminAuth();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  const isActiveRoute = (path?: string) => {
    if (!path) return false;
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const NavigationMenuLinkItem = ({ item }: { item: MenuItem }) => {
    if (!item.to) return null;

    return (
      <NavigationMenuLink asChild>
        <Link
          to={item.to}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-snug no-underline outline-none transition-colors hover:bg-muted focus:bg-muted",
            item.description ? "" : "font-medium",
          )}
          data-testid={`nav-link-${item.title}`}
        >
          <div className="text-sm font-semibold text-foreground leading-snug">{item.title}</div>
          {item.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground mt-1">
              {item.description}
            </p>
          )}
        </Link>
      </NavigationMenuLink>
    );
  };

  return (
    <header
      className={cn(
        "bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 transition-all duration-200",
        scrolled && "shadow-md",
      )}
    >
      {/* Global Admin Session Indicator Bar (Strictly rendered ONLY when authenticated as admin) */}
      {isAdmin && (
        <div
          data-testid="global-admin-mode-bar"
          className="bg-[#0A2E5C] text-white border-b border-amber-400/50"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 min-w-0">
            <Link
              to="/admin"
              data-testid="header-admin-console-link"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-xs font-bold transition-colors touch-manipulation min-w-0"
            >
              <Lock className="w-3.5 h-3.5 flex-shrink-0 text-amber-300" aria-hidden="true" />
              <span className="truncate">
                관리자 모드
                {adminRoleLabel ? ` · ${adminRoleLabel}` : ""}
                {adminEmail ? ` (${adminEmail})` : ""}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => void signOut()}
              data-testid="header-admin-logout"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 active:scale-[0.98] text-white border border-white/25 text-xs font-bold transition-all cursor-pointer touch-manipulation flex-shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>로그아웃</span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop Top Utility Bar: Contact + HCI Typography Scale Toggle */}
      <div className="hidden lg:block bg-slate-50/90 border-b border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div
            className="flex items-center gap-4 text-muted-foreground"
            style={{ fontSize: "12px" }}
          >
            <a
              href={`tel:${company.contact.phone}`}
              className="inline-flex items-center gap-1.5 hover:text-[#0C4DA2] transition-colors font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-[#0C4DA2]" />
              <span>대표전화 {company.contact.phone}</span>
            </a>
            <span className="text-border">|</span>
            <span>{company.contact.hours}</span>
          </div>

          <TextScaleToggle variant="toolbar" />
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-[12px] sm:px-6 lg:px-8">
        <div className="flex justify-between items-center min-h-[60px] sm:min-h-[4rem] py-2 gap-[6px] sm:gap-3">
          {/* Brand Logo (Official Golden Gate Bridge CI) */}
          <Link
            to="/"
            className="flex items-center gap-[6px] sm:gap-2.5 hover:opacity-90 transition-opacity flex-shrink-0"
            data-testid="logo"
          >
            <picture className="flex items-center flex-shrink-0">
              <source srcSet={assetUrl("/images/brand/ebcedu-ci.webp")} type="image/webp" />
              <img
                src={assetUrl("/images/brand/ebcedu-ci.png")}
                alt="이비씨에듀(EBC EDU) 공식 CI"
                className="h-[30px] sm:h-11 w-auto object-contain select-none"
                width={69}
                height={44}
              />
            </picture>
            <span className="h-7 w-px bg-border/80 hidden sm:block" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[14px] sm:text-lg font-bold text-foreground leading-tight whitespace-nowrap tracking-tight">
                {company.brandName}
              </div>
              <div className="text-xs font-medium text-[#0C4DA2] hidden sm:block leading-tight">
                {company.brandNameEn} · Since {company.heritageYear}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList className="space-x-0.5">
              {navigationConfig.map((item, index) => (
                <NavigationMenuItem key={index}>
                  {item.children ? (
                    <>
                      <NavigationMenuTrigger
                        className={cn(
                          "hci-nav-item text-base font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-primary",
                          isActiveRoute(item.to) && "text-primary bg-primary/10",
                        )}
                        data-testid={`nav-${item.title}`}
                      >
                        {item.title}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <div className="grid gap-2 p-4 w-[460px] lg:w-[560px] lg:grid-cols-2">
                          {item.children.map((child, childIndex) => (
                            <NavigationMenuLinkItem key={childIndex} item={child} />
                          ))}
                        </div>
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "hci-nav-item text-base font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-primary",
                        isActiveRoute(item.to) && "text-primary bg-primary/10",
                      )}
                      asChild
                    >
                      <Link
                        to={item.to || "/"}
                        onClick={item.to === "/" ? () => scrollToSection("home") : undefined}
                        data-testid={`nav-${item.title}`}
                      >
                        {item.title}
                      </Link>
                    </NavigationMenuLink>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Desktop CTA Button */}
          <div className="hidden lg:flex items-center flex-shrink-0">
            <Button
              asChild
              className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold shadow-sm px-4 whitespace-nowrap h-auto py-2"
            >
              <Link to="/inquiry" data-testid="button-inquiry-top">
                강의/강사 문의
              </Link>
            </Button>
          </div>

          {/* Mobile Controls: Quick Text Scale Toggle + Hamburger Menu */}
          <div className="flex lg:hidden items-center gap-[4px] sm:gap-2 flex-shrink-0">
            <TextScaleToggle variant="compact" />

            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-[44px] w-[44px] min-h-[44px] min-w-[44px] p-0 flex-shrink-0"
                  aria-label="메뉴 열기"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="h-[22px] w-[22px]" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[min(310px,90vw)] sm:w-[390px] h-[100dvh] max-h-[100dvh] overflow-y-auto overflow-x-hidden"
              >
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2.5 text-left">
                    <img
                      src={assetUrl("/images/brand/ebcedu-ci.png")}
                      alt="이비씨에듀 공식 CI"
                      className="h-8 w-auto object-contain"
                    />
                    <span>{company.brandName}</span>
                  </SheetTitle>
                </SheetHeader>

                {/* Mobile Menu Top: Full Typography Scale Panel */}
                <div className="mt-4">
                  <TextScaleToggle variant="mobile-panel" />
                </div>

                <div className="mt-4">
                  <Accordion type="single" collapsible className="w-full">
                    {navigationConfig.map((item, index) =>
                      item.children ? (
                        <AccordionItem key={index} value={`item-${index}`}>
                          <AccordionTrigger
                            className={cn(
                              "text-base font-semibold hover:text-primary text-left",
                              isActiveRoute(item.to) && "text-primary",
                            )}
                            data-testid={`mobile-nav-${item.title}`}
                          >
                            {item.title}
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2 ml-3">
                              {item.children.map((child, childIndex) => (
                                <Link
                                  key={childIndex}
                                  to={child.to || "/"}
                                  className="block py-2 text-sm leading-relaxed text-muted-foreground hover:text-primary transition-colors"
                                  onClick={() => setIsMenuOpen(false)}
                                  data-testid={`mobile-nav-${child.title}`}
                                >
                                  {child.title}
                                </Link>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ) : (
                        <div key={index} className="border-b">
                          <Link
                            to={item.to || "/"}
                            className={cn(
                              "flex items-center justify-between py-3.5 text-base font-semibold hover:text-primary transition-colors",
                              isActiveRoute(item.to) && "text-primary",
                            )}
                            onClick={() => {
                              if (item.to === "/") {
                                scrollToSection("home");
                              }
                              setIsMenuOpen(false);
                            }}
                            data-testid={`mobile-nav-${item.title}`}
                          >
                            {item.title}
                          </Link>
                        </div>
                      ),
                    )}
                  </Accordion>

                  {/* Mobile CTA Buttons */}
                  <div className="mt-6 pb-4 space-y-3">
                    <Button variant="outline" className="w-full h-auto py-2.5 whitespace-normal" asChild>
                      <Link
                        to="/apply"
                        onClick={() => setIsMenuOpen(false)}
                        data-testid="mobile-button-partner"
                      >
                        강사 등록 신청 (등록비 0원)
                      </Link>
                    </Button>
                    <Button
                      className="w-full h-auto py-2.5 bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold whitespace-normal"
                      asChild
                    >
                      <Link
                        to="/inquiry"
                        onClick={() => setIsMenuOpen(false)}
                        data-testid="mobile-button-inquiry"
                      >
                        강의/강사 문의
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
