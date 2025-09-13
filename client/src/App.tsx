import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RouteHistoryProvider } from "@/hooks/use-route-history";
import Home from "@/pages/home";
import InstructorDetail from "@/pages/instructor-detail";
import InstructorsCategory from "@/pages/instructors-category";
import Programs from "@/pages/programs";
import Notices from "@/pages/notices";
import Inquiry from "@/pages/inquiry";
import Admin from "@/pages/admin";
import About from "@/pages/about";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import FAQ from "@/pages/faq";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/instructors/:category" component={InstructorsCategory} />
      <Route path="/instructor/:id" component={InstructorDetail} />
      <Route path="/programs" component={Programs} />
      <Route path="/about" component={About} />
      <Route path="/notices" component={Notices} />
      <Route path="/inquiry" component={Inquiry} />
      <Route path="/admin" component={Admin} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/faq" component={FAQ} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouteHistoryProvider>
          <Toaster />
          <Router />
        </RouteHistoryProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
