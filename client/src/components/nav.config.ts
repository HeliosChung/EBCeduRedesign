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
    title: "사업영역",
    children: [
      {
        title: "기업교육 · HRD",
        to: "/programs?pillar=hrd",
        description: "리더십, 조직활성화, 산업안전보건교육, 역량진단",
      },
      {
        title: "경영 · AX 컨설팅",
        to: "/programs?pillar=ax-consulting",
        description: "경영진단, 소상공인·지역 서점 디지털 전환(AX)",
      },
      {
        title: "시니어 · K-GAB",
        to: "/programs?pillar=kgab-senior",
        description: "지시적 자서전(K-GAB) 교육·강사 양성과정·플랫폼",
      },
      {
        title: "출판 · AI/SW 개발",
        to: "/programs?pillar=publishing-sw",
        description: "전문서적·POD 출판, AI 교육·업무 자동화 SW",
      },
      {
        title: "전체 프로그램 보기",
        to: "/programs",
        description: "이비씨에듀 4대 핵심 사업 전체 과정 둘러보기",
      },
    ],
  },
  {
    title: "전문가",
    children: [
      {
        title: "전체 리더 · 전문 네트워크",
        to: "/instructors",
        description: "핵심 리더 및 4대 분야 검증 전문가 네트워크",
      },
      {
        title: "기업교육 · HRD 교수진",
        to: "/instructors/hrd",
        description: "리더십·조직활성화·산업안전보건 전문 강사진",
      },
      {
        title: "경영 · AX 컨설팅단",
        to: "/instructors/ax-consulting",
        description: "중소기업·소상공인·지역 서점 AX 전문가",
      },
      {
        title: "시니어 · K-GAB 강사단",
        to: "/instructors/kgab-senior",
        description: "지시적 자서전(K-GAB) 퍼실리테이션 전문가",
      },
      {
        title: "출판 · AI/SW 개발팀",
        to: "/instructors/publishing-sw",
        description: "편집·POD 출판 및 AI 웹앱·자동화 SW 개발",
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
    title: "문의",
    to: "/inquiry",
  },
];
