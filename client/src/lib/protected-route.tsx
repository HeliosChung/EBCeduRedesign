// Blueprint reference: javascript_auth_all_persistance
import { useAuth } from "@/hooks/use-auth";
import { Loader2, AlertTriangle } from "lucide-react";
import { Redirect, Route } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Header from "@/components/header";
import Footer from "@/components/footer";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  return (
    <Route path={path}>
      <Component />
    </Route>
  );
}

// Role-based protected route component
export function RoleProtectedRoute({
  path,
  component: Component,
  requiredRole,
  allowedRoles,
}: {
  path: string;
  component: () => React.JSX.Element;
  requiredRole?: string;
  allowedRoles?: string[];
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" data-testid="loading-spinner" />
        </div>
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // Check if user has required role - SECURITY FIX
  const hasRequiredRole = requiredRole ? user.role === requiredRole : false;
  const hasAllowedRole = allowedRoles ? allowedRoles.includes(user.role) : false;
  const noRestrictions = !requiredRole && !allowedRoles;
  const authorized = noRestrictions || hasRequiredRole || hasAllowedRole;
  
  if (!authorized) {
    return (
      <Route path={path}>
        <div className="min-h-screen bg-background">
          <Header />
          <div className="max-w-4xl mx-auto px-4 py-8">
            <Alert variant="destructive" data-testid="access-denied-alert">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">접근 권한이 없습니다</p>
                  <p className="text-sm">
                    이 페이지는 {requiredRole || allowedRoles?.join(", ")} 권한이 필요합니다.
                    현재 권한: {user.role}
                  </p>
                  <div className="pt-2">
                    <Button 
                      variant="outline" 
                      onClick={() => window.location.href = "/"}
                      data-testid="button-go-home"
                    >
                      홈으로 이동
                    </Button>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          </div>
          <Footer />
        </div>
      </Route>
    );
  }

  return (
    <Route path={path}>
      <Component />
    </Route>
  );
}

// Instructor-specific protected route
export function InstructorProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  return (
    <RoleProtectedRoute
      path={path}
      component={Component}
      requiredRole="instructor"
    />
  );
}