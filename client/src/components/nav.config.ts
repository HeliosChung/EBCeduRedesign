export interface MenuItem {
  title: string;
  to?: string;
  children?: MenuItem[];
  description?: string;
}

export const navigationConfig: MenuItem[] = [
  {
    title: "강사소개",
    to: "/instructors",
    children: [
      {
        title: "전체 1,160명 강사 탐색",
        to: "/instructors",
        description: "8대 대분류 · 28개 중분류 필터 및 실시간 키워드 검색",
      },
      {
        title: "리더십·커뮤니케이션",
        to: "/instructors/leadership-comm",
        description: "리더십, 코칭, 소통, 협상, 갈등관리 및 프레젠테이션",
      },
      {
        title: "경영전략·트렌드",
        to: "/instructors/strategy-trend",
        description: "변화혁신, 비전, 기획력, 지식경영 및 거시경제 트렌드",
      },
      {
        title: "영업·마케팅",
        to: "/instructors/sales-marketing",
        description: "마케팅·세일즈 전략, 영업스킬, 점포운영 및 리크루팅",
      },
      {
        title: "HR·조직문화",
        to: "/instructors/hr-organization",
        description: "조직·성과관리, 인사·HRD, 채용면접, 사내강사 양성",
      },
      {
        title: "CS·비즈니스 매너",
        to: "/instructors/cs-manner",
        description: "BIZ매너, 이미지메이킹, CS·고객경험(CX), CRM",
      },
      {
        title: "금융·재무·보험",
        to: "/instructors/finance-wealth",
        description: "재무·은퇴설계, PB·자산관리, 증권펀드 및 보험실무",
      },
      {
        title: "인문·교양·명사특강 / 동기부여·웰빙",
        to: "/instructors/humanities-star",
        description: "스타 명사특강, 문화예술, 건강·힐링, 안전보건",
      },
    ],
  },
  {
    title: "커리큘럼",
    to: "/programs",
    children: [
      {
        title: "전체 13대 대표 교육과정",
        to: "/programs",
        description: "이비씨에듀 표준 기업교육 · AX · K-GAB · 뇌과학 전체 라인업",
      },
      {
        title: "① 리더십 · 소통 과정",
        to: "/programs?track=leadership",
        description: "팀장 MTP 리더십, 조직활성화·세대소통, 갈등·협상",
      },
      {
        title: "② 직무 · HRD · 안전 과정",
        to: "/programs?track=hrd-job",
        description: "산업안전보건·중대재해, BEI 면접관·KPI, 법정의무",
      },
      {
        title: "③ AI · 경영트렌드 (AX)",
        to: "/programs?track=ai-trend",
        description: "생성형 AI 실무, 기업·소상공인·서점 AX, AI 책쓰기",
      },
      {
        title: "특화 · K-GAB · 뇌과학 · 출판/SW",
        to: "/programs?track=special",
        description: "K-GAB 시니어 자서전, 뇌과학 인지건강 특강, POD 출판·SW",
      },
    ],
  },
  {
    title: "강사섭외 문의",
    to: "/inquiry",
  },
  {
    title: "강사등록",
    to: "/apply",
  },
  {
    title: "레퍼런스/자료실",
    to: "/resources",
    children: [
      {
        title: "출강 레퍼런스 · 포토갤러리",
        to: "/resources?tab=gallery",
        description: "대기업 · 금융권 · 공공기관 주요 교육 수행 사례",
      },
      {
        title: "강의교안 · 표준 자료",
        to: "/resources?tab=materials",
        description: "AI 실무, 팀장 코칭, 법정의무 연간 로드맵 요약안",
      },
      {
        title: "동영상 샘플 · 보도자료",
        to: "/resources?tab=videos",
        description: "강의 하이라이트 안내 및 이비씨에듀 프레스센터",
      },
      {
        title: "회사소개 · 공지 · FAQ",
        to: "/about",
        description: "이비씨에듀 연혁, 공지사항 및 자주 묻는 질문",
      },
    ],
  },
];
