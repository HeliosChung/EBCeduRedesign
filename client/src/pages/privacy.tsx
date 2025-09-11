import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center mb-4">
            <Link to="/">
              <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-primary-foreground/10" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                홈으로 돌아가기
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold">개인정보처리방침</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="p-8">
            <div className="space-y-8">
              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제1조 (개인정보의 처리목적)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  이비씨에듀는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 
                  이용 목적이 변경되는 경우에는 개인정보보호법 제18조에 따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.
                </p>
                <ul className="mt-4 space-y-2 text-muted-foreground">
                  <li>• 강의 수강 신청 및 관리</li>
                  <li>• 회원 관리 및 서비스 이용에 따른 본인확인</li>
                  <li>• 교육 서비스 제공 및 계약이행</li>
                  <li>• 고객 상담 및 문의 응답</li>
                  <li>• 교육 서비스 개선을 위한 통계 분석</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제2조 (개인정보의 처리 및 보유기간)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  이비씨에듀는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 개인정보를 수집시에 동의받은 개인정보 보유·이용기간 
                  내에서 개인정보를 처리·보유합니다.
                </p>
                <div className="mt-4 space-y-3">
                  <div className="text-muted-foreground">
                    <strong>강의 수강 관리:</strong> 수강 완료 후 3년간 보관
                  </div>
                  <div className="text-muted-foreground">
                    <strong>고객 상담 기록:</strong> 상담 완료 후 3년간 보관
                  </div>
                  <div className="text-muted-foreground">
                    <strong>회원 정보:</strong> 회원 탈퇴시까지 보관
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제3조 (처리하는 개인정보 항목)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  이비씨에듀는 다음의 개인정보 항목을 처리하고 있습니다:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• 필수항목: 성명, 전화번호, 이메일주소, 수강희망과목</li>
                  <li>• 선택항목: 회사명, 직책, 교육 경험</li>
                  <li>• 자동 생성항목: IP주소, 쿠키, 서비스 이용기록, 방문기록</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제4조 (개인정보의 제3자 제공)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  이비씨에듀는 원칙적으로 정보주체의 개인정보를 수집·이용 목적으로 명시한 범위 내에서 처리하며, 정보주체의 사전 동의 없이는 
                  본래의 목적 범위를 초과하여 처리하거나 제3자에게 제공하지 않습니다. 다만, 관련 법령에 의거하여 수사기관의 요청이 있는 경우에는 
                  그러하지 아니합니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제5조 (개인정보 처리의 위탁)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  이비씨에듀는 원활한 개인정보 업무처리를 위하여 다음과 같이 개인정보 처리업무를 위탁하고 있습니다:
                </p>
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <div className="text-muted-foreground">
                    <strong>위탁받는 자:</strong> 클라우드 서비스 제공업체<br />
                    <strong>위탁하는 업무:</strong> 시스템 운영 및 데이터 보관
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제6조 (정보주체의 권리)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  정보주체는 이비씨에듀에 대해 언제든지 다음 각 호의 개인정보 보호 관련 권리를 행사할 수 있습니다:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• 개인정보 처리현황 통지요구</li>
                  <li>• 개인정보 열람요구</li>
                  <li>• 개인정보 정정·삭제요구</li>
                  <li>• 개인정보 처리정지 요구</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제7조 (연락처)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  개인정보 처리에 관한 문의사항이 있으시면 아래로 연락주시기 바랍니다:
                </p>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="space-y-2 text-muted-foreground">
                    <div><strong>이메일:</strong> privacy@ebcedu.co.kr</div>
                    <div><strong>전화:</strong> 02-1234-5678</div>
                    <div><strong>주소:</strong> 서울시 강남구 테헤란로</div>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">부칙</h2>
                <p className="text-muted-foreground">
                  이 개인정보처리방침은 2024년 1월 1일부터 적용됩니다.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}