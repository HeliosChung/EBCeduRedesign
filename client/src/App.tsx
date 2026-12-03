import { useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RouteHistoryProvider } from "@/hooks/use-route-history";
import Home from "@/pages/home";
import InstructorDetail from "@/pages/instructor-detail";
import InstructorsCategory from "@/pages/instructors-category";
import Programs from "@/pages/programs";
import Notices from "@/pages/notices";
import Inquiry from "@/pages/inquiry";
import About from "@/pages/about";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import FAQ from "@/pages/faq";
import NotFound from "@/pages/not-found";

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

function Router() {
  return (
    <>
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
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/faq" component={FAQ} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <TooltipProvider>
      <RouteHistoryProvider>
        <Toaster />
        <Router />
      </RouteHistoryProvider>
    </TooltipProvider>
  );
}

export default App;
