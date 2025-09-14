import { useState, useEffect } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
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
import { navigationConfig } from "./nav.config";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  const isActiveRoute = (path?: string) => {
    if (!path) return false;
    if (path === '/' && location === '/') return true;
    if (path !== '/' && location.startsWith(path)) return true;
    return false;
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const NavigationMenuLinkItem = ({ item }: { item: any }) => {
    if (!item.to) return null;
    
    return (
      <NavigationMenuLink asChild>
        <Link
          to={item.to}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            item.description ? "" : "font-medium"
          )}
          data-testid={`nav-link-${item.title}`}
        >
          <div className="text-sm font-medium leading-none">{item.title}</div>
          {item.description && (
            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
              {item.description}
            </p>
          )}
        </Link>
      </NavigationMenuLink>
    );
  };

  return (
    <header className={cn(
      "bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 transition-all duration-200",
      scrolled && "shadow-md"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Company Logo */}
          <Link to="/" className="flex items-center space-x-3 hover:opacity-90 transition-opacity" data-testid="logo">
            <div className="bg-primary text-primary-foreground w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
              EBC
            </div>
            <div className="text-xl font-bold text-foreground">이비씨에듀</div>
          </Link>
          
          {/* Desktop Navigation */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList className="space-x-2">
              {navigationConfig.map((item, index) => (
                <NavigationMenuItem key={index}>
                  {item.children ? (
                    <>
                      <NavigationMenuTrigger 
                        className={cn(
                          "text-base font-semibold focus-visible:ring-2 focus-visible:ring-primary",
                          isActiveRoute(item.to) && "text-primary bg-primary/10"
                        )}
                        data-testid={`nav-${item.title}`}
                      >
                        {item.title}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <div className="grid gap-3 p-4 w-[400px] lg:w-[500px] lg:grid-cols-2">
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
                        isActiveRoute(item.to) && "text-primary bg-primary/10"
                      )}
                      asChild
                    >
                      <Link 
                        to={item.to || '#'}
                        onClick={item.to === '/' ? () => scrollToSection('home') : undefined}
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
          
          {/* CTA Button */}
          <div className="hidden lg:flex items-center space-x-3">
            {user ? (
              <>
                {/* Show admin link for admin users */}
                {(user.role === 'admin' || user.role === 'super_admin') && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/admin" data-testid="button-admin">
                      관리자
                    </Link>
                  </Button>
                )}
                
                {/* Show instructor profile link for instructor users */}
                {user.role === 'instructor' && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/instructor-profile" data-testid="button-instructor-profile">
                      강사 프로필
                    </Link>
                  </Button>
                )}
                
                {/* Show login/logout based on auth status */}
                <Button variant="outline" size="sm" asChild>
                  <Link to="/auth" data-testid="button-account">
                    내 계정
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/auth" data-testid="button-login">
                    로그인
                  </Link>
                </Button>
              </>
            )}
            
            <Button asChild className="font-semibold">
              <Link to="/programs" data-testid="button-enroll">
                수강신청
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
                data-testid="button-mobile-menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="text-left">메뉴</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <Accordion type="single" collapsible className="w-full">
                  {navigationConfig.map((item, index) => (
                    item.children ? (
                      <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger 
                          className={cn(
                            "text-base font-semibold hover:text-primary",
                            isActiveRoute(item.to) && "text-primary"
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
                                to={child.to || '#'}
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
                          to={item.to || '#'}
                          className={cn(
                            "flex items-center justify-between py-4 text-base font-semibold hover:text-primary transition-colors",
                            isActiveRoute(item.to) && "text-primary"
                          )}
                          onClick={() => {
                            if (item.to === '/') {
                              scrollToSection('home');
                            }
                            setIsMenuOpen(false);
                          }}
                          data-testid={`mobile-nav-${item.title}`}
                        >
                          {item.title}
                        </Link>
                      </div>
                    )
                  ))}
                </Accordion>
                
                {/* Mobile CTA Buttons */}
                <div className="mt-6 space-y-3">
                  <Button variant="outline" className="w-full" asChild>
                    <Link 
                      to="/admin" 
                      onClick={() => setIsMenuOpen(false)}
                      data-testid="mobile-button-admin"
                    >
                      관리자
                    </Link>
                  </Button>
                  <Button className="w-full font-semibold" asChild>
                    <Link 
                      to="/programs" 
                      onClick={() => setIsMenuOpen(false)}
                      data-testid="mobile-button-enroll"
                    >
                      수강신청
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