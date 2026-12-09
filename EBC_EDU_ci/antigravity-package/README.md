# antigravity-package — 이비씨에듀 CI(2차 시안) 홈페이지 적용 키트

기준 CI: 이 폴더의 상위 `EBC_EDU_ci/EBC-CI-kit` (옵션 A · 현수교 위 + EXECUTIVE/BUSINESS/CONSULTING 3줄 + 이비씨에듀).
원본 파일은 하나도 바꾸지 않았고, 웹에 필요한 것만 저장소 경로 그대로 복사·추가했습니다.

## 3단계 사용법
1. **자산 복사**: 이 폴더의 `client` 폴더를 EBCeduRedesign 저장소 루트에 그대로 복사(덮어쓰기)합니다.
   → `client/public/` 파비콘 6종이 새 CI로 바뀌고, `client/public/images/brand/`에 SVG 7종이 추가됩니다(기존 ebcedu-ci.* 파일은 그대로 남음).
2. **Antigravity에서 저장소 열기**: Antigravity로 EBCeduRedesign 폴더를 열고 새 에이전트 대화를 시작합니다.
3. **프롬프트 붙여 넣기**: `ANTIGRAVITY-PROMPT.md`의 `---` 사이 내용을 붙여 넣습니다. 에이전트가 브랜치 생성 → 헤더·푸터 수정 → 빌드·화면 확인 → PR까지 진행합니다.

`preview-applied.png`: 이 프롬프트대로 실제 저장소에 적용해 빌드한 화면(1440·1024·768·390px 헤더, 데스크톱·모바일 푸터). `tsc`와 `npm run build` 모두 통과했습니다.

## 파일
| 경로 | 출처 | 설명 |
|---|---|---|
| client/public/images/brand/logo-light.svg | EBC-CI-kit/web | 헤더(라이트) 가로형 |
| client/public/images/brand/logo-dark.svg | EBC-CI-kit/web | 푸터(다크) 가로형, 흰 박스 없음 |
| client/public/images/brand/logo-dark-gold.svg | EBC-CI-kit/svg/logo-horizontal-gold | 다크 골드 대안(보관) |
| client/public/images/brand/logo-icon.svg | EBC-CI-kit/web | 원본 아이콘(OS 다크모드 자동 전환) |
| client/public/images/brand/mark-light.svg | logo-icon에서 파생 | 모바일 헤더 간략 마크, 라이트 색 고정 |
| client/public/images/brand/mark-dark.svg | logo-icon에서 파생 | 간략 마크, 다크 색 고정 |
| client/public/favicon.svg | EBC-CI-kit/web | 탭 파비콘(SVG) |
| client/public/favicon-32x32.png | EBC-CI-kit/web | 32px |
| client/public/apple-touch-icon.png | EBC-CI-kit/web | 180px 흰 타일 |
| client/public/favicon.ico | 새로 생성 | 16·32·48px |
| client/public/favicon.png | 새로 생성 | 64px |
| client/public/favicon-192x192.png | logo-icon-tile에서 생성 | 192px 흰 타일 |

mark-light/dark는 원본 아이콘의 색만 고정한 사본입니다. 원본은 OS가 다크모드면 색이 밝게 바뀌어, 흰 헤더 위 `<img>`로 쓰면 흐려지기 때문입니다.
