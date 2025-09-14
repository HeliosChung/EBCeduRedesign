import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RouteHistoryProvider } from "@/hooks/use-route-history";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute, InstructorProtectedRoute } from "@/lib/protected-route";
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
import AuthPage from "@/pages/auth-page";
import InstructorProfile from "@/pages/instructor-profile";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={Home} />
      <Route path="/instructors/:category" component={InstructorsCategory} />
      <Route path="/instructor/:id" component={InstructorDetail} />
      <Route path="/programs" component={Programs} />
      <Route path="/about" component={About} />
      <Route path="/notices" component={Notices} />
      <Route path="/inquiry" component={Inquiry} />
      <ProtectedRoute path="/admin" component={Admin} />
      <InstructorProtectedRoute path="/instructor-profile" component={InstructorProfile} />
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
      <AuthProvider>
        <TooltipProvider>
          <RouteHistoryProvider>
            <Toaster />
            <Router />
          </RouteHistoryProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
