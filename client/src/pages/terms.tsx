import { Card, CardContent } from "@/components/ui/card";
import { useDocumentHead } from "@/hooks/use-document-head";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import { company, businessPillars } from "@/data";

export default function TermsPage() {
  useDocumentHead({
    title: `이용약관 | ${company.brandName}`,
    description: `${company.legalName} 홈페이지 및 서비스 이용약관 안내 페이지입니다.`,
  });

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Header />

      <div className="bg-muted/30 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <PageUtilityLinks />
          </div>
          <h1 className="text-3xl font-bold text-foreground">이용약관</h1>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="p-6 sm:p-8">
            <div className="space-y-8">
              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제1조 (목적)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  본 약관은 {company.legalName}(이하 &ldquo;사업자&rdquo;)가 운영하는 공식 웹사이트를
                  통해 제공하는 교육컨설팅·출판·소프트웨어 개발 안내 및 상담 문의 서비스의 이용조건과
                  절차, 권리·의무 및 책임사항을 규정함을 목적으로 합니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제2조 (제공 서비스의 범위)</h2>
                <p className="text-muted-foreground leading-relaxed mb-3">
                  {company.legalName}는 다음의 핵심 사업 영역에 관한 정보 제공, 맞춤 제안 및 상담
                  접수 서비스를 제공합니다.
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  {businessPillars.map((pillar) => (
                    <li key={pillar.id}>
                      • <strong>{pillar.title}</strong>: {pillar.subtitle}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제3조 (계약 체결 및 비용 정산)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  구체적인 교육 출강, 컨설팅 용역, 도서 출판(POD) 및 소프트웨어 개발은 웹사이트 문의
                  접수 이후 별도의 제안서·견적서 합의 및 개별 계약서에 따라 체결·정산됩니다.
                  정식 전자세금계산서는 계약 조건에 따라 발행됩니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제4조 (지식재산권 및 저작권)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  본 웹사이트에 게시된 커리큘럼, 교재, 출판물, 소프트웨어 설계 및 문안에 대한
                  저작권과 지식재산권은 {company.legalName} 또는 정당한 권리자에게 귀속되며, 사전
                  서면 동의 없이 무단 복제·배포·상업적 이용을 금합니다.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-4 text-foreground">제5조 (사업자 정보 및 연락처)</h2>
                <div className="p-4 bg-muted rounded-lg space-y-1.5 text-sm text-muted-foreground">
                  <div>
                    <strong>상호:</strong> {company.legalName} ({company.businessTypeLabel})
                  </div>
                  <div>
                    <strong>{company.representativeTitle}:</strong> {company.representativeName}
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
                  본 이용약관은 {company.policyEffectiveDate}부터 적용됩니다.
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
