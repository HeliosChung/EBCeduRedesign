import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

export default function TermsPage() {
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
          <h1 className="text-3xl font-bold">이용약관</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="p-8">
            <div className="space-y-8">
              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제1조 (목적)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  본 약관은 이비씨에듀(이하 "회사")가 제공하는 교육 서비스의 이용과 관련하여 회사와 이용자간의 권리, 의무 및 
                  책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제2조 (정의)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  본 약관에서 사용하는 용어의 정의는 다음과 같습니다:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• "서비스"라 함은 회사가 제공하는 모든 교육 관련 서비스를 말합니다.</li>
                  <li>• "이용자"라 함은 본 약관에 따라 회사가 제공하는 서비스를 받는 자를 말합니다.</li>
                  <li>• "강의"라 함은 회사가 제공하는 교육 프로그램을 말합니다.</li>
                  <li>• "강사"라 함은 회사에서 교육을 담당하는 전문가를 말합니다.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제3조 (서비스의 제공)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  회사는 다음과 같은 서비스를 제공합니다:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• IT, Business, Design 분야의 전문 교육</li>
                  <li>• 온라인 및 오프라인 강의 서비스</li>
                  <li>• 전문 강사진을 통한 맞춤형 교육</li>
                  <li>• 교육 상담 및 컨설팅 서비스</li>
                  <li>• 기타 교육과 관련된 부대 서비스</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제4조 (서비스 이용 신청)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  서비스 이용을 희망하는 자는 회사가 정한 방법에 따라 다음 사항을 기재하여 신청해야 합니다:
                </p>
                <ul className="mt-4 space-y-2 text-muted-foreground">
                  <li>• 성명</li>
                  <li>• 연락처 (전화번호, 이메일주소)</li>
                  <li>• 수강희망과목</li>
                  <li>• 기타 회사가 필요하다고 인정하는 사항</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제5조 (수강료 및 결제)</h2>
                <div className="space-y-4">
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>1.</strong> 수강료는 각 강의별로 별도 책정되며, 홈페이지 또는 상담을 통해 안내됩니다.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>2.</strong> 수강료 결제는 현금, 카드, 계좌이체 등 회사가 정한 방법으로 가능합니다.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>3.</strong> 수강료는 강의 시작 전까지 완납하는 것을 원칙으로 합니다.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제6조 (환불 정책)</h2>
                <div className="space-y-4">
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>1.</strong> 강의 시작 7일 전: 전액 환불
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>2.</strong> 강의 시작 3일 전: 80% 환불
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>3.</strong> 강의 시작 후: 진행된 강의 횟수에 따라 차등 환불
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>4.</strong> 회사의 사정으로 강의가 취소되는 경우: 전액 환불
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제7조 (이용자의 의무)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  이용자는 다음 행위를 하여서는 아니 됩니다:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• 타인의 정보 도용</li>
                  <li>• 허위 정보의 제공</li>
                  <li>• 강의 중 타인에게 피해를 주는 행위</li>
                  <li>• 강의 자료의 무단 복제 및 배포</li>
                  <li>• 기타 관련 법령에 위배되는 행위</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제8조 (회사의 의무)</h2>
                <div className="space-y-4">
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>1.</strong> 회사는 안정적인 교육 서비스 제공을 위해 노력합니다.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>2.</strong> 회사는 이용자의 개인정보를 보호하며, 관련 법령을 준수합니다.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>3.</strong> 회사는 양질의 교육 콘텐츠 제공을 위해 지속적으로 개선에 노력합니다.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제9조 (손해배상)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  회사와 이용자는 본 약관을 위반하여 상대방에게 손해를 끼친 경우, 그 손해를 배상할 책임이 있습니다. 
                  단, 천재지변 등 불가항력으로 인한 손해에 대해서는 배상 책임을 지지 않습니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제10조 (분쟁 해결)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  본 약관에 관한 분쟁은 대한민국 법률에 따라 해결하며, 관할 법원은 회사의 본사 소재지를 관할하는 법원으로 합니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제11조 (연락처)</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  서비스 이용 및 약관에 관한 문의사항은 아래로 연락주시기 바랍니다:
                </p>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="space-y-2 text-muted-foreground">
                    <div><strong>회사명:</strong> 이비씨에듀</div>
                    <div><strong>이메일:</strong> info@ebcedu.co.kr</div>
                    <div><strong>전화:</strong> 02-1234-5678</div>
                    <div><strong>주소:</strong> 서울시 강남구 테헤란로</div>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">부칙</h2>
                <p className="text-muted-foreground">
                  본 약관은 2024년 1월 1일부터 적용됩니다.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}