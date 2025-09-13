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
    title: "강사진",
    children: [
      {
        title: "IT & 프로그래밍",
        to: "/instructors/it",
        description: "웹개발, 앱개발, 데이터 분석 전문가"
      },
      {
        title: "비즈니스 & 마케팅",
        to: "/instructors/business",
        description: "마케팅, 경영, 창업 전문가"
      },
      {
        title: "디자인 & 크리에이티브",
        to: "/instructors/design",
        description: "UI/UX, 그래픽, 브랜딩 전문가"
      },
      {
        title: "전체 강사진",
        to: "/instructors",
        description: "모든 분야의 전문 강사진 보기"
      }
    ]
  },
  {
    title: "강의",
    children: [
      {
        title: "입문 과정",
        to: "/programs?level=beginner",
        description: "처음 시작하는 분들을 위한 기초 과정"
      },
      {
        title: "중급 과정", 
        to: "/programs?level=intermediate",
        description: "실무 능력 향상을 위한 심화 과정"
      },
      {
        title: "고급 과정",
        to: "/programs?level=advanced", 
        description: "전문가 수준의 고급 기술 습득"
      },
      {
        title: "인기 과정",
        to: "/programs?popular=true",
        description: "수강생들이 가장 많이 선택한 과정"
      },
      {
        title: "전체 과정",
        to: "/programs",
        description: "모든 교육 과정 둘러보기"
      }
    ]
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
  }
];

export const utilityLinks = [
  {
    title: "홈으로",
    to: "/",
    icon: "home"
  },
  {
    title: "이전 페이지",
    to: "back",
    icon: "arrow-left"
  },
  {
    title: "자주 묻는 질문",
    to: "/faq",
    icon: "help-circle"
  }
] as const;