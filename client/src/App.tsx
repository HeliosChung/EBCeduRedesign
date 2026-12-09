import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RouteHistoryProvider } from "@/hooks/use-route-history";
import { TextScaleProvider } from "@/hooks/use-text-scale";
import { AdminAuthProvider } from "@/hooks/use-admin-auth";
import InAppBrowserBanner from "@/components/in-app-browser-banner";
import StickyQuickBar from "@/components/sticky-quick-bar";
import Home from "@/pages/home";
import InstructorDetail from "@/pages/instructor-detail";
import InstructorsCategory from "@/pages/instructors-category";
import Programs from "@/pages/programs";
import Notices from "@/pages/notices";
import Inquiry from "@/pages/inquiry";
import Apply from "@/pages/apply";
import Resources from "@/pages/resources";
import Admin from "@/pages/admin";
import About from "@/pages/about";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import FAQ from "@/pages/faq";
import NotFound from "@/pages/not-found";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location]);

  return null;
}

function AppRoutes() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  return (
    <>
      <InAppBrowserBanner />
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/instructors" component={InstructorsCategory} />
        <Route path="/instructors/:category" component={InstructorsCategory} />
        <Route path="/instructor/:id" component={InstructorDetail} />
        <Route path="/programs" component={Programs} />
        <Route path="/about" component={About} />
        <Route path="/notices" component={Notices} />
        <Route path="/inquiry" component={Inquiry} />
        <Route path="/apply" component={Apply} />
        <Route path="/resources" component={Resources} />
        <Route path="/admin" component={Admin} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/faq" component={FAQ} />
        <Route component={NotFound} />
      </Switch>
      {!isAdmin && <StickyQuickBar />}
    </>
  );
}

function App() {
  return (
    <TextScaleProvider>
      <AdminAuthProvider>
        <TooltipProvider>
          <WouterRouter base={basePath}>
            <RouteHistoryProvider>
              <Toaster />
              <AppRoutes />
            </RouteHistoryProvider>
          </WouterRouter>
        </TooltipProvider>
      </AdminAuthProvider>
    </TextScaleProvider>
  );
}

export default App;
