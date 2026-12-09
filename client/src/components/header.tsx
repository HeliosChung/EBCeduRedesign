import { useState, useEffect } from "react";
import { Menu } from "lucide-react";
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
import { company } from "@/data";
import { cn } from "@/lib/utils";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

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
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-muted focus:bg-muted",
            item.description ? "" : "font-medium",
          )}
          data-testid={`nav-link-${item.title}`}
        >
          <div className="text-sm font-semibold text-foreground leading-none">{item.title}</div>
          {item.description && (
            <p className="line-clamp-2 text-xs leading-snug text-muted-foreground mt-1">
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo (Official Golden Gate Bridge CI) */}
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-90 transition-opacity"
            data-testid="logo"
          >
            <picture className="flex items-center flex-shrink-0">
              <source srcSet="/images/brand/ebcedu-ci.webp" type="image/webp" />
              <img
                src="/images/brand/ebcedu-ci.png"
                alt="이비씨에듀(EBC EDU) 공식 CI"
                className="h-10 sm:h-11 w-auto object-contain select-none"
                width={69}
                height={44}
              />
            </picture>
            <span className="h-7 w-px bg-border/80 hidden sm:block" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-base sm:text-lg font-bold text-foreground leading-tight tracking-tight">
                {company.brandName}
              </div>
              <div className="text-[11px] font-medium text-[#0C4DA2] hidden sm:block leading-tight">
                {company.brandNameEn} · Since {company.heritageYear}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList className="space-x-1">
              {navigationConfig.map((item, index) => (
                <NavigationMenuItem key={index}>
                  {item.children ? (
                    <>
                      <NavigationMenuTrigger
                        className={cn(
                          "text-base font-semibold focus-visible:ring-2 focus-visible:ring-primary",
                          isActiveRoute(item.to) && "text-primary bg-primary/10",
                        )}
                        data-testid={`nav-${item.title}`}
                      >
                        {item.title}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <div className="grid gap-2 p-4 w-[440px] lg:w-[540px] lg:grid-cols-2">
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
                        "text-base font-semibold focus-visible:ring-2 focus-visible:ring-primary",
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

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-2">
            <Button
              asChild
              className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold shadow-sm px-5"
            >
              <Link to="/inquiry" data-testid="button-inquiry-top">
                강의/강사 문의
              </Link>
            </Button>
          </div>

          {/* Mobile Menu */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                className="lg:hidden"
                size="icon"
                aria-label="메뉴 열기"
                data-testid="button-mobile-menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[380px]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5 text-left">
                  <img
                    src="/images/brand/ebcedu-ci.png"
                    alt="이비씨에듀 공식 CI"
                    className="h-8 w-auto object-contain"
                  />
                  <span>{company.brandName}</span>
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <Accordion type="single" collapsible className="w-full">
                  {navigationConfig.map((item, index) =>
                    item.children ? (
                      <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger
                          className={cn(
                            "text-base font-semibold hover:text-primary",
                            isActiveRoute(item.to) && "text-primary",
                          )}
                          data-testid={`mobile-nav-${item.title}`}
                        >
                          {item.title}
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 ml-4">
                            {item.children.map((child, childIndex) => (
                              <Link
                                key={childIndex}
                                to={child.to || "/"}
                                className="block py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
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
                            "flex items-center justify-between py-4 text-base font-semibold hover:text-primary transition-colors",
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
                <div className="mt-6 space-y-3">
                  <Button variant="outline" className="w-full" asChild>
                    <Link
                      to="/apply"
                      onClick={() => setIsMenuOpen(false)}
                      data-testid="mobile-button-partner"
                    >
                      강사 등록 신청 (등록비 0원)
                    </Link>
                  </Button>
                  <Button
                    className="w-full bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold"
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
    </header>
  );
}
