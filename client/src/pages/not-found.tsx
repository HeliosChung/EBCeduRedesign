import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import PageUtilityLinks from "@/components/page-utility-links";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50">
      <div className="mb-8">
        <PageUtilityLinks showLabels={true} />
      </div>
      
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">404 Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            요청하신 페이지를 찾을 수 없습니다.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
