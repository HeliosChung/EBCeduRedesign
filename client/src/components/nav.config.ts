export interface MenuItem {
  title: string;
  to?: string;
  children?: MenuItem[];
  description?: string;
}

export const navigationConfig: MenuItem[] = [
  {
    title: "홈",
    to: "/",
  },
  {
    title: "기업교육과정",
    children: [
      {
        title: "① 리더십 · 소통",
        to: "/programs?track=leadership",
        description: "팀장 MTP 리더십, 조직활성화·세대소통, 갈등·협상 퍼실리테이션",
      },
      {
        title: "② 직무 · HRD · 안전",
        to: "/programs?track=hrd-job",
        description: "산업안전보건·중대재해, BEI 면접관·KPI, AI 보고서·법정의무",
      },
      {
        title: "③ AI · 경영트렌드 (AX)",
        to: "/programs?track=ai-trend",
        description: "생성형 AI 실무, 기업·소상공인·서점 AX, AI 책쓰기·강사양성",
      },
      {
        title: "특화 · K-GAB · 출판/SW",
        to: "/programs?track=special",
        description: "K-GAB 시니어 자서전, 뇌과학 인문치유, POD 출판·AI 웹앱",
      },
      {
        title: "전체 12대 대표 과정 보기",
        to: "/programs",
        description: "이비씨에듀 2026 표준 교육·컨설팅 전체 라인업",
      },
    ],
  },
  {
    title: "검증 강사진",
    children: [
      {
        title: "전체 대표강사 · 검증 네트워크",
        to: "/instructors",
        description: "7대 영역 21점 자체 검증을 통과한 대표강사 및 분야별 네트워크",
      },
      {
        title: "① 리더십 · 소통 강사진",
        to: "/instructors/leadership",
        description: "임원·팀장 코칭, 세대소통, 협상·스피치 현역 네트워크",
      },
      {
        title: "② 직무 · HRD · 안전 강사진",
        to: "/instructors/hrd-job",
        description: "문제해결·면접관·KPI·산업안전·법정의무 전문가 풀",
      },
      {
        title: "③ AI · 경영트렌드 컨설팅단",
        to: "/instructors/ai-trend",
        description: "생성형 AI 실무·AX 진단·경영전략 전문가 네트워크",
      },
      {
        title: "파트너 강사 등록 · 업데이트",
        to: "/inquiry?type=partner",
        description: "등록비 0원 · 기존 강사 프로필 최신화 및 신규 파트너 지원",
      },
    ],
  },
  {
    title: "회사소개",
    to: "/about",
  },
  {
    title: "공지사항",
    to: "/notices",
  },
  {
    title: "빠른 섭외문의",
    to: "/inquiry",
  },
];
