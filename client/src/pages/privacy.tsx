import { Card, CardContent } from "@/components/ui/card";
import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import { company } from "@/data";

export default function PrivacyPage() {
  useDocumentHead({
    title: `개인정보처리방침 | ${company.brandName}`,
    description: `${company.legalName} 개인정보처리방침 안내 페이지입니다.`,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="bg-muted/30 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>
          <h1 className="text-3xl font-bold text-foreground">개인정보처리방침</h1>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="p-6 sm:p-8">
            <div className="space-y-8">
              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">
                  제1조 (개인정보의 처리목적)
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {company.legalName}(이하 &ldquo;사업자&rdquo;)는 다음의 목적을 위하여 최소한의
                  개인정보를 처리하며, 명시된 목적 이외의 용도로는 이용하지 않습니다.
                </p>
                <ul className="mt-4 space-y-2 text-muted-foreground">
                  <li>• 기업교육·HRD, 경영·AX 컨설팅, K-GAB 평생교육, 출판·AI/SW 개발 상담 및 제안서 회신</li>
                  <li>• 교육·컨설팅·출판·SW 용역 계약 체결 및 세금계산서 발행 등 행정 처리</li>
                  <li>• 고객 문의 응답 및 사후 서비스 안내</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">
                  제2조 (처리하는 개인정보 항목 및 보유기간)
                </h2>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• <strong>문의 접수 시 수집 항목:</strong> 성명, 이메일주소, 문의내용(필수), 기관/기업명, 연락처(선택)</li>
                  <li>• <strong>보유 및 이용기간:</strong> 문의 회신 완료 후 1년(계약 체결 시 관련 법령에 따라 3~5년 보관) 후 지체 없이 파기</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">
                  제3조 (개인정보의 제3자 제공 및 처리 위탁)
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {company.legalName}는 정보주체의 사전 동의 없이 개인정보를 제3자에게 제공하지
                  않습니다. 다만 정적 웹사이트 문의 접수 이메일 전달을 위해 외부 폼 전송 서비스
                  (FormSubmit)를 경유하며, 전송된 문의는 공식 이메일 계정({company.contact.email})으로만
                  수신·관리됩니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">
                  제4조 (정보주체의 권리 및 행사 방법)
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  정보주체는 언제든지 자신의 개인정보에 대한 열람·정정·삭제·처리정지를 아래
                  연락처를 통해 요청할 수 있으며, {company.legalName}는 지체 없이 조치합니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">
                  제5조 (개인정보 보호책임자 및 연락처)
                </h2>
                <div className="p-4 bg-muted rounded-lg space-y-1.5 text-sm text-muted-foreground">
                  <div>
                    <strong>상호:</strong> {company.legalName} ({company.businessTypeLabel})
                  </div>
                  <div>
                    <strong>개인정보 보호책임자:</strong> {company.representativeName} ({company.representativeTitle})
                  </div>
                  <div>
                    <strong>사업자등록번호:</strong> {company.businessRegistrationNumber}
                  </div>
                  <div>
                    <strong>대표전화 · FAX:</strong> {company.contact.phone}
                  </div>
                  <div>
                    <strong>이메일:</strong> {company.contact.email}
                  </div>
                  <div>
                    <strong>사업장 소재지:</strong> {company.address}
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3 text-foreground">부칙</h2>
                <p className="text-muted-foreground text-sm">
                  본 개인정보처리방침은 {company.policyEffectiveDate}부터 적용됩니다.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
