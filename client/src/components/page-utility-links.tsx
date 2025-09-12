import { Home, ArrowLeft, HelpCircle } from "lucide-react";
import { Link } from "wouter";
import { useRouteHistory } from "@/hooks/use-route-history";
import { Button } from "@/components/ui/button";

interface PageUtilityLinksProps {
  className?: string;
  showLabels?: boolean;
}

export default function PageUtilityLinks({ className = "", showLabels = true }: PageUtilityLinksProps) {
  const { goBack } = useRouteHistory();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* 홈으로 */}
      <Button variant="ghost" size="sm" asChild>
        <Link 
          to="/" 
          data-testid="link-home"
          className="flex items-center gap-2"
          aria-label="홈으로"
        >
          <Home className="w-4 h-4" />
          {showLabels && <span>홈으로</span>}
        </Link>
      </Button>

      {/* 이전 페이지 */}
      <Button 
        variant="ghost" 
        size="sm"
        onClick={goBack}
        data-testid="link-back"
        className="flex items-center gap-2"
        aria-label="이전 페이지"
      >
        <ArrowLeft className="w-4 h-4" />
        {showLabels && <span>이전 페이지</span>}
      </Button>

      {/* FAQ */}
      <Button variant="ghost" size="sm" asChild>
        <Link 
          to="/faq" 
          data-testid="link-faq"
          className="flex items-center gap-2"
          aria-label="FAQ"
        >
          <HelpCircle className="w-4 h-4" />
          {showLabels && <span>FAQ</span>}
        </Link>
      </Button>
    </div>
  );
}