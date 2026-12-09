# EBC Edu CI 적용 가이드 (2차 시안)

## 파일
| 파일 | 용도 | 배경 |
|---|---|---|
| `logo-light.svg` | 헤더, 라이트 섹션 | #FFFFFF, 밝은 그레이 |
| `logo-dark.svg` | 푸터, 다크 섹션 | #0B132B, 차콜 블랙 |
| `logo-icon.svg` | 파비콘 (OS 다크모드 자동 전환) | 투명 |
| `favicon-32x32.png`, `apple-touch-icon.png` | 구형 브라우저, iOS 홈 화면 | 투명 / 흰색 |

모든 글자는 윤곽선(path)으로 변환되어 폰트 설치 없이 어디서나 동일하게 보입니다.

## 컬러
- E 오렌지 `#E46C14` · B 로열블루 `#1F3375` · C 퍼플 `#60257B`
- 영문·한글 텍스트 딥 네이비 `#0B1225` · 현수교 슬레이트 `#8A95A5`
- 다크: 텍스트 `#FFFFFF` · E `#FF8A3D` · B `#7F9BFF` · C `#C08CFF` · 현수교 `#C9D1DC` (골드 버전은 logo-horizontal-gold)

## 비율
- 심볼(현수교+3줄 영문) : 한글 로고타입 가로 폭 = 1 : 1.1
- 한글은 심볼의 세로 중앙에 정렬, 사이에 가는 세로 구분선
- 권장 최소 높이: 데스크톱 헤더 64px, 모바일 48px (영문 3줄 가독성 한계)

## HTML / CSS
```html
<a href="/" class="brand" aria-label="이비씨에듀 홈">
  <img src="/images/brand/logo-light.svg" alt="이비씨에듀 EBC Edu" class="brand__logo" width="240" height="64">
  <span class="brand__slogan">기업교육컨설팅 · 강사파견 · AX · 출판 · AI 솔루션</span>
</a>
```
```css
.brand{display:inline-flex;flex-direction:column;gap:6px;text-decoration:none}
.brand__logo{height:64px;width:auto;display:block}
.brand__slogan{font-size:13px;letter-spacing:-0.01em;color:#475569}
.footer .brand__slogan{color:#94A3B8}
@media (max-width:640px){.brand__logo{height:48px}.brand__slogan{display:none}}
```
```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">           <!-- logo-icon.svg 복사본 -->
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
```
