# Antigravity 수정 지시 프롬프트 — 이비씨에듀 CI(2차 시안) 헤더·푸터·파비콘 적용

> 사용법: 아래 `---` 사이 전체를 Antigravity 에이전트 채팅창에 그대로 붙여 넣으세요.
> 붙여 넣기 전에 이 패키지의 `client` 폴더를 EBCeduRedesign 저장소 루트에 복사해 두어야 합니다(README.md 1단계).

---

## 작업 목표
EBCeduRedesign 저장소(React + Vite + Tailwind, `client/`)의 **헤더, 모바일 메뉴, 푸터, 파비콘**을 새 CI(이비씨에듀 CI 시스템 2차 시안: 현수교 + EXECUTIVE / BUSINESS / CONSULTING 3줄 + 한글 '이비씨에듀')로 교체한다.
새 브랜치 `feat/ci-header-footer-favicon`에서 작업하고, 마지막에 변경 요약과 함께 PR을 만든다.

## 0. 자산 (이미 복사되어 있음 — 내용 수정 금지)
`client/public/images/brand/`
| 파일 | 용도 | 비율(viewBox) |
|---|---|---|
| `logo-light.svg` | 흰색·밝은 배경 헤더용 가로형 로고(심볼+한글) | 357.35 × 113.6 (≈ 3.15 : 1) |
| `logo-dark.svg` | 다크 푸터(#0B132B 계열)용 가로형 로고, 흰 박스 없음 | 동일 |
| `logo-dark-gold.svg` | 다크 배경 골드 대안(지금은 사용하지 않음, 보관용) | 동일 |
| `mark-light.svg` | 모바일(≤640px) 헤더·모바일 메뉴용 간략 마크(현수교+EBC), 색 고정 | 1 : 1 |
| `mark-dark.svg` | 다크 배경용 간략 마크, 색 고정 | 1 : 1 |
| `logo-icon.svg` | 원본 아이콘(OS 다크모드 자동 전환). 파비콘 전용, `<img>`에는 쓰지 말 것 | 1 : 1 |

`client/public/` (기존 파일을 새 CI로 덮어씀)
`favicon.svg`, `favicon.ico`(16·32·48), `favicon-32x32.png`, `favicon.png`(64), `favicon-192x192.png`, `apple-touch-icon.png`(180, 흰 타일)

모든 SVG는 글자가 윤곽선(path)이라 폰트 로딩이 필요 없다. SVG 파일을 인라인 컴포넌트로 바꾸거나 색·크기를 편집하지 말고 `<img>`로 참조한다.

## 1. 공통 브랜드 컴포넌트 신설 — `client/src/components/brand-logo.tsx`
```tsx
import { assetUrl, cn } from "@/lib/utils";
import { company } from "@/data";

type Props = { variant: "light" | "dark"; showSlogan?: boolean; className?: string };

/** 640px 초과: 가로형 전체 로고 / 640px 이하: 간략 마크 + '이비씨에듀' HTML 텍스트 */
export default function BrandLogo({ variant, showSlogan = false, className }: Props) {
  const dark = variant === "dark";
  return (
    <span className={cn("inline-flex items-center gap-3 min-w-0", className)}>
      {/* ≤640px: 간략 마크 + 텍스트 */}
      <span className="flex sm:hidden items-center gap-2">
        <img src={assetUrl(`/images/brand/mark-${variant}.svg`)} alt="" aria-hidden="true"
             width={36} height={36} className="h-9 w-9 select-none" draggable={false} />
        <span className={cn("text-[17px] font-extrabold tracking-[-0.02em] leading-none whitespace-nowrap",
                            dark ? "text-white" : "text-[#0F172A]")}>
          {company.brandName}
        </span>
      </span>
      {/* >640px: 가로형 전체 로고 */}
      <img src={assetUrl(`/images/brand/logo-${variant}.svg`)} alt="이비씨에듀 EBC Edu"
           width={201} height={64}
           className="hidden sm:block h-14 lg:h-16 w-auto select-none" draggable={false} />
      {/* 슬로건: 로고 이미지와 분리된 HTML 텍스트 */}
      {showSlogan && (
        <span className={cn("hidden xl:flex items-center gap-3 text-[13px] leading-snug tracking-[-0.01em] whitespace-nowrap",
                            dark ? "text-slate-400" : "text-slate-600")}>
          <span aria-hidden="true" className={cn("h-8 w-px", dark ? "bg-white/20" : "bg-slate-300")} />
          {company.tagline}
        </span>
      )}
    </span>
  );
}
```
- 모바일 상태에서 스크린리더가 '이비씨에듀'를 텍스트로 읽으므로 마크 이미지는 `alt=""`.
- Tailwind 기본 `sm` 경계는 640px이다(`sm:` = 640px 이상). 요구사항 "640px 이하 간략 마크"는 `sm:hidden`/`hidden sm:block`으로 구현한다. tailwind.config.ts의 screens를 바꾸지 말 것.

## 2. 헤더 — `client/src/components/header.tsx`
1. "Brand Logo" `<Link data-testid="logo">` 내부의 `<picture>`(ebcedu-ci.webp/png), 세로 구분선 `<span>`, `company.brandName` / `brandNameEn · Since` 텍스트 `<div>`를 모두 지우고 다음으로 교체:
   ```tsx
   <BrandLogo variant="light" showSlogan />
   ```
   `aria-label="이비씨에듀 홈"`을 `<Link>`에 추가. `data-testid="logo"`는 유지.
2. 메인 내비게이션 행의 높이: `min-h-[60px] sm:min-h-[4rem]` → `min-h-[60px] sm:min-h-[72px] lg:min-h-[80px]` (데스크톱 로고 64px + 상하 여백 8px 확보).
3. 데스크톱 메뉴(lg 이상)와 로고+슬로건이 1024~1279px에서 겹치지 않는지 확인. 겹치면 슬로건만 `xl`(1280px) 이상에서 보이도록 이미 처리되어 있으므로 로고 높이를 `lg:h-14`로 낮춘다.
4. 모바일 메뉴 Sheet의 `SheetTitle` 안 `<img src=".../ebcedu-ci.png">` + `<span>{company.brandName}</span>`를 아래로 교체:
   ```tsx
   <img src={assetUrl("/images/brand/mark-light.svg")} alt="" aria-hidden="true" className="h-8 w-8" />
   <span>{company.brandName}</span>
   ```

## 3. 푸터 — `client/src/components/footer.tsx`
1. 회사 정보 블록 상단의 흰색 박스(`div.bg-white.rounded-xl ...`)와 그 안의 `<picture>`(ebcedu-ci)를 **완전히 제거**한다. 다크 배경 위 흰 박스 로고는 이번 리뉴얼의 핵심 해결 과제다.
2. `company.brandName` 텍스트 div도 제거(로고에 한글 상호가 포함됨). 블록을 다음 구조로 바꾼다:
   ```tsx
   <div className="mb-5">
     <Link to="/" aria-label="이비씨에듀 홈" className="inline-block">
       <img src={assetUrl("/images/brand/logo-dark.svg")} alt="이비씨에듀 EBC Edu"
            width={201} height={64} loading="lazy" className="h-14 sm:h-16 w-auto select-none" />
     </Link>
     <p className="mt-3 text-[13px] text-slate-400 leading-snug break-keep">{company.tagline}</p>
   </div>
   ```
   (푸터는 공간 여유가 있어 모바일에서도 전체 로고를 쓴다. 56px 미만으로 줄이지 말 것.)
3. 푸터 배경 `bg-foreground`는 `.dark` 테마에서 밝은 회색(hsl 200 6.7% 91%)으로 바뀌어 흰 로고가 사라진다. 푸터 배경을 딥 네이비로 고정: `<footer className="bg-foreground ...">`의 `bg-foreground` → `bg-[#0B132B]`. 푸터 안 `border-gray-800`(3곳)은 `border-white/10`으로 바꿔 톤을 맞춘다.

## 4. 슬로건 텍스트 정리 — `client/src/data/company.json`
`"tagline": "기업교육컨설팅 · 강사파견 · AX · 출판·AI 솔루션"` → `"기업교육컨설팅 · 강사파견 · AX · 출판 · AI 솔루션"` (가운뎃점 앞뒤 공백 통일). 다른 키는 건드리지 않는다.

## 5. 파비콘 — `client/index.html`
현재 `<link>` 5줄(svg, 32 png, 64 png, ico, apple-touch)은 경로가 그대로이므로 **수정하지 않는다**. 파일만 교체되었다. 브라우저 캐시 때문에 옛 파비콘이 남지 않도록 5개 `href` 끝에 `?v=2`만 붙인다(예: `href="/favicon.svg?v=2"`). 기존 `<meta name="theme-color" content="#0C4DA2">`는 그대로 둔다.

## 6. 히어로의 구 CI
`client/src/components/hero.tsx` 75~80행에도 `ebcedu-ci.webp/png`가 쓰인다. 이번 범위는 헤더·푸터·파비콘이므로 **수정하지 말고**, PR 설명에 "후속 작업: 히어로 CI 교체"로 적는다. 같은 이유로 `client/public/images/brand/ebcedu-ci.*`, `ebcedu-emblem.*`, `ebcedu-og.png` 파일은 삭제하지 않는다.

## 7. 금지 사항
- `client/public/images/brand/*.svg` 및 파비콘 파일의 내용 편집 금지.
- 로고를 CSS `filter`, `invert`, 배경 박스, 그림자로 꾸미지 말 것.
- 슬로건을 로고 이미지 안에 합치지 말 것(`logo-horizontal-slogan-*` 사용 금지).
- `logo-icon.svg`(다크모드 자동 전환)를 헤더/푸터 `<img>`에 쓰지 말 것. 사용자의 OS가 다크모드면 흰 헤더 위에서 색이 바뀐다. 대신 `mark-light.svg` / `mark-dark.svg`.

## 8. 검증 (모두 통과 후 PR)
1. `npm run check`(타입체크)와 `npm run build`가 오류 없이 끝나야 한다.
2. `npm run dev`로 띄운 뒤 브라우저에서 다음 폭을 확인하고 스크린샷을 PR에 첨부:
   - 1440px: 헤더에 가로형 로고(64px) + 세로선 + 슬로건, 메뉴와 겹침 없음
   - 1024px: 로고 표시, 슬로건 숨김, 메뉴와 겹침 없음
   - 768px: 가로형 로고(56px), 햄버거 메뉴
   - 390px / 360px: 간략 마크(36px) + '이비씨에듀' 텍스트, 가로 스크롤 없음, 햄버거 버튼 44px 유지
   - 푸터: 흰 박스 없이 다크 네이비 위에 logo-dark.svg, 아래 슬로건 텍스트
3. 브라우저 탭 파비콘이 현수교+EBC 아이콘으로 바뀌었는지(라이트/다크 OS 모두), 강력 새로고침(Ctrl+Shift+R) 후 확인.
4. Retina(devicePixelRatio 2)에서 로고 외곽선이 선명한지 확인.

## 9. 커밋 & PR
- 커밋 메시지: `feat(brand): CI 2차 시안 SVG로 헤더·푸터·파비콘 교체`
- PR 제목: `헤더·푸터·파비콘에 새 CI(SVG) 적용`
- PR 본문: 바뀐 파일 목록, 위 5개 폭 스크린샷, 후속 작업(히어로 CI 교체, 구 PNG 정리)을 적는다.
- 참고: 기존 PR #1(CI v2.0, 현수교가 왼쪽에 있는 다른 디자인)은 이 작업과 충돌하는 자산을 담고 있다. 이 PR을 기준으로 삼고, PR #1은 머지하지 않는다고 PR 본문에 명시한다.

---
