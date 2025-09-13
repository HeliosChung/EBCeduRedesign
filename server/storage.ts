import { type User, type InsertUser, type Instructor, type InsertInstructor, type Inquiry, type InsertInquiry, type Program, type InsertProgram, type Testimonial, type InsertTestimonial, type Notice, type InsertNotice, type Category, type InsertCategory, type UploadBatch, type InsertUploadBatch } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllInstructors(): Promise<Instructor[]>;
  getInstructorsByCategory(category: string): Promise<Instructor[]>;
  getInstructorById(id: string): Promise<Instructor | undefined>;
  createInstructor(instructor: InsertInstructor): Promise<Instructor>;
  updateInstructor(id: string, instructor: Partial<InsertInstructor>): Promise<Instructor | null>;
  deleteInstructor(id: string): Promise<boolean>;
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getAllInquiries(): Promise<Inquiry[]>;
  getInquiryById(id: string): Promise<Inquiry | undefined>;
  getAllPrograms(): Promise<Program[]>;
  getProgramsByCategory(category: string): Promise<Program[]>;
  getProgramById(id: string): Promise<Program | undefined>;
  createProgram(program: InsertProgram): Promise<Program>;
  getAllTestimonials(): Promise<Testimonial[]>;
  getFeaturedTestimonials(): Promise<Testimonial[]>;
  getTestimonialsByProgramId(programId: string): Promise<Testimonial[]>;
  getTestimonialsByInstructorId(instructorId: string): Promise<Testimonial[]>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  getAllNotices(): Promise<Notice[]>;
  getPublishedNotices(): Promise<Notice[]>;
  getImportantNotices(): Promise<Notice[]>;
  getNoticesByCategory(category: string): Promise<Notice[]>;
  getNoticeById(id: string): Promise<Notice | undefined>;
  createNotice(notice: InsertNotice): Promise<Notice>;
  getAllCategories(): Promise<Category[]>;
  getActiveCategories(): Promise<Category[]>;
  getCategoryByName(name: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | null>;
  deleteCategory(id: string): Promise<boolean>;
  
  // Bulk upload and transaction methods
  stageBulkInstructors(instructors: InsertInstructor[], fileName: string, admin?: string): Promise<{
    changesetId: string;
    summary: { total: number; success: number; failed: number; duplicates: number };
    errors: Array<{ line: number; name: string; status: string; message: string }>;
  }>;
  commitBulkInstructors(changesetId: string): Promise<{ batchId: string }>;
  rollbackBulkInstructors(changesetId: string): Promise<void>;
  listUploadBatches(): Promise<UploadBatch[]>;
  restoreUploadBatch(batchId: string): Promise<void>;
  createUploadBatch(batch: InsertUploadBatch): Promise<UploadBatch>;
}

// Transaction state for staged bulk operations
interface TransactionState {
  id: string;
  fileName: string;
  admin?: string;
  instructorsToAdd: InsertInstructor[];
  validationResults: Array<{ line: number; name: string; status: string; message: string }>;
  summary: { total: number; success: number; failed: number; duplicates: number };
  beforeSnapshot: Map<string, Instructor>;
  createdAt: Date;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private instructors: Map<string, Instructor>;
  private inquiries: Map<string, Inquiry>;
  private programs: Map<string, Program>;
  private testimonials: Map<string, Testimonial>;
  private notices: Map<string, Notice>;
  private categories: Map<string, Category>;
  private uploadBatches: Map<string, UploadBatch>;
  private pendingTransactions: Map<string, TransactionState>;

  constructor() {
    this.users = new Map();
    this.instructors = new Map();
    this.inquiries = new Map();
    this.programs = new Map();
    this.testimonials = new Map();
    this.notices = new Map();
    this.categories = new Map();
    this.uploadBatches = new Map();
    this.pendingTransactions = new Map();
    this.seedCategories();
    this.seedInstructors();
    this.seedPrograms();
    this.seedTestimonials();
    this.seedNotices();
  }

  private seedCategories() {
    const categoryData: InsertCategory[] = [
      {
        name: "IT",
        displayName: "IT & 프로그래밍",
        description: "최신 기술 트렌드를 이끄는 IT 분야 전문 강사진",
        icon: "Code",
        color: "bg-primary text-primary-foreground"
      },
      {
        name: "Business",
        displayName: "비즈니스 & 마케팅",
        description: "실무 경험이 풍부한 비즈니스 분야 전문가들",
        icon: "TrendingUp",
        color: "bg-accent text-accent-foreground"
      },
      {
        name: "Design",
        displayName: "디자인 & 크리에이티브",
        description: "창의적 사고와 실무 능력을 겸비한 디자인 전문가들",
        icon: "Palette",
        color: "bg-purple-600 text-white"
      }
    ];

    categoryData.forEach(data => {
      const category: Category = {
        id: randomUUID(),
        name: data.name,
        displayName: data.displayName,
        description: data.description ?? null,
        icon: data.icon ?? null,
        color: data.color ?? null,
        isActive: "true",
        createdAt: new Date().toISOString()
      };
      this.categories.set(category.id, category);
    });
  }

  private seedInstructors() {
    const instructorData: InsertInstructor[] = [
      // IT & Programming
      {
        name: "김태현",
        title: "시니어 풀스택 개발자",
        category: "IT",
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 네이버 시니어 개발자", "React, Node.js 전문", "개발 경력 10년"],
        skills: ["React", "Node.js"],
        education: ["서울대학교 컴퓨터공학과 학사", "KAIST 소프트웨어대학원 석사"],
        teachingHistory: ["네이버 커넥트재단 강사 3년", "삼성 멀티캠퍼스 강사 2년", "패스트캠퍼스 React 강사 1년"],
        publications: ["실전 React 개발 가이드 (2022)", "Node.js 백엔드 개발 실무 (2023)"],
        papers: ["현대 웹 프레임워크의 성능 최적화 연구 (2023, 한국정보과학회)"],
        biography: "10년간 대기업과 스타트업에서 풀스택 개발자로 활동하며 다양한 프로젝트를 성공적으로 이끌어온 전문가입니다. 특히 React와 Node.js 생태계에 깊은 이해를 바탕으로 확장 가능하고 성능 최적화된 웹 애플리케이션 개발에 전문성을 갖추고 있습니다.",
        specializations: ["React 생태계", "Node.js 백엔드", "성능 최적화", "아키텍처 설계"]
      },
      {
        name: "이수진",
        title: "AI/ML 엔지니어",
        category: "IT",
        imageUrl: "https://pixabay.com/get/g95f3ae1a5fe2b99742f8651e4e0254c5344d3e3878901d67fa529c17f97148e82b74899b002bbfc71d79b30432000f5f93d939d9380e095e3533ae9d59359e3a_1280.jpg",
        experience: ["전 카카오 AI 연구원", "Python, TensorFlow 전문", "AI 논문 20편 발표"],
        skills: ["Python", "AI/ML"],
        education: ["스탠포드 대학교 컴퓨터과학과 박사", "연세대학교 수학과 학사"],
        teachingHistory: ["카카오 아카데미 AI 과정 수석강사 4년", "고려대학교 AI 대학원 외래교수 2년"],
        publications: ["딥러닝을 활용한 자연어처리 (2021)", "머신러닝 실무 가이드북 (2022)"],
        papers: ["Transformer 기반 한국어 감정 분석 모델 (2022, Nature Machine Intelligence)", "효율적인 CNN 아키텍처 설계 방법론 (2023, ICML)"],
        biography: "스탠포드에서 박사 학위를 취득한 후 실리콘밸리와 한국에서 다양한 AI 프로젝트를 이끌어온 전문가입니다. 특히 자연어처리와 컴퓨터 비전 분야에서 뛰어난 성과를 거두며 이론과 실무를 겸비한 강의를 제공합니다.",
        specializations: ["자연어처리", "컴퓨터 비전", "딥러닝 아키텍처", "MLOps"]
      },
      {
        name: "박민수",
        title: "모바일 앱 개발자",
        category: "IT",
        imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 쿠팡 모바일팀 리드", "React Native, Flutter 전문", "앱스토어 1위 앱 개발"],
        skills: ["Flutter", "React Native"],
        education: ["연세대학교 컴퓨터과학과 학사", "UC Berkeley 박사과정 수료"],
        teachingHistory: ["쿠팡 개발자 아카데미 강사 3년", "인프런 모바일 개발 고급과정 멘토 2년"],
        publications: ["Flutter로 시작하는 모바일 앱 개발 (2023)", "React Native 실전 가이드 (2022)"],
        papers: ["모바일 앱 성능 최적화 기법 (2023, 모바일컴퓨팅 학회)"],
        biography: "모바일 앱 개발 분야에서 8년간 활동하며 이커머스, 금융, 게임 등 다양한 도메인의 앱을 개발해온 전문가입니다. 특히 성능과 UX를 모두 고려한 모바일 앱 아키텍처 설계에 강점을 가지고 있습니다.",
        specializations: ["네이티브 앱 개발", "크로스 플랫폼", "UI/UX 최적화", "앱 스토어 최적화"]
      },
      // Business & Marketing
      {
        name: "최영희",
        title: "디지털 마케팅 전문가",
        category: "Business",
        imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 구글 코리아 마케팅 디렉터", "디지털 마케팅 10년 경력", "ROI 300% 달성 경험"],
        skills: ["SEO", "SEM"],
        education: ["서울대학교 경영학과 학사", "컬럼비아 비즈니스 스쿨 MBA"],
        teachingHistory: ["구글 아카데미 디지털 마케팅 강사 5년", "제일기획 마케팅 아카데미 주요 강사 3년"],
        publications: ["디지털 마케팅 실전 가이드 (2022)", "SEO 최적화 완벽 가이드 (2023)"],
        papers: ["빅데이터를 활용한 개인화 마케팅 전략 (2022, 한국마케팅학회)"],
        biography: "구글 코리아에서 7년간 다양한 브랜드의 디지털 마케팅을 이끌며 탁월한 성과를 거둔 전문가입니다. 데이터 분석을 기반으로 한 전략적 마케팅과 ROI 최적화에 전문성을 갖추고 있습니다.",
        specializations: ["디지털 마케팅 전략", "SEO/SEM 최적화", "데이터 분석", "브랜드 마케팅"]
      },
      {
        name: "정도현",
        title: "경영 컨설턴트",
        category: "Business",
        imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 맥킨지 컨설턴트", "MBA 하버드 비즈니스 스쿨", "스타트업 10곳 성공 멘토링"],
        skills: ["전략", "경영"],
        education: ["서울대학교 경제학과 학사", "하버드 비즈니스 스쿨 MBA"],
        teachingHistory: ["맥킨지 아카데미 전략 컨설팅 강사 6년", "고려대 경영대학 겸임교수 3년"],
        publications: ["전략 컨설팅의 실무 (2021)", "스타트업 성장 전략 (2023)"],
        papers: ["한국 스타트업 생태계 분석 (2022, 경영학연구)", "디지털 전환 전략의 성공 요인 (2023, Harvard Business Review Korea)"],
        biography: "맥킨지에서 8년간 전략 컨설턴트로 활동하며 대기업과 스타트업의 성장을 이끈 전문가입니다. 특히 비즈니스 모델 혁신과 조직 변화 관리에 깊은 경험을 보유하고 있습니다.",
        specializations: ["전략 컨설팅", "비즈니스 모델", "조직 변화", "스타트업 경영"]
      },
      {
        name: "한소영",
        title: "브랜드 마케팅 전문가",
        category: "Business",
        imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 삼성전자 브랜드팀", "글로벌 브랜딩 경험", "칸 광고제 수상 경력"],
        skills: ["브랜딩", "SNS"],
        education: ["이화여자대학교 광고홍보학과 학사", "런던대학교 마케팅 석사"],
        teachingHistory: ["삼성 마케팅 아카데미 브랜딩 강사 4년", "홍익대 광고홍보대학원 외래교수 2년"],
        publications: ["브랜드 스토리텔링의 힘 (2022)", "SNS 마케팅 완전정복 (2023)"],
        papers: ["K-브랜드의 글로벌 성공 전략 (2022, 광고학연구)"],
        biography: "삼성전자에서 6년간 글로벌 브랜드 마케팅을 담당하며 칸 광고제 수상 등 탁월한 성과를 거둔 브랜딩 전문가입니다. 특히 감성적 브랜드 커뮤니케이션과 SNS 마케팅에 전문성을 보유하고 있습니다.",
        specializations: ["브랜드 전략", "스토리텔링", "SNS 마케팅", "글로벌 브랜딩"]
      },
      // Design & Creative
      {
        name: "김하은",
        title: "UX/UI 디자이너",
        category: "Design",
        imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 에어비앤비 디자이너", "Figma, Adobe 전문", "앱 디자인 어워드 수상"],
        skills: ["UX/UI", "Figma"],
        education: ["홍익대학교 시각디자인과 학사", "파슨스 디자인 스쿨 석사"],
        teachingHistory: ["에어비앤비 디자인 아카데미 강사 3년", "구글 UX 디자인 과정 멘토 2년"],
        publications: ["사용자 중심의 UX 디자인 (2022)", "모바일 UI 디자인 패턴 (2023)"],
        papers: ["한국형 UX 디자인 원칙 연구 (2022, 디자인학연구)"],
        biography: "실리콘밸리에서 5년간 글로벌 서비스의 UX/UI를 설계한 경험을 바탕으로 사용자 중심의 디자인 철학을 실무에 적용하는 전문가입니다. 특히 모바일 앱과 웹 서비스의 사용성 향상에 탁월한 능력을 보여줍니다.",
        specializations: ["사용자 경험 디자인", "인터페이스 설계", "프로토타이핑", "디자인 시스템"]
      },
      {
        name: "이준호",
        title: "그래픽 디자이너",
        category: "Design",
        imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 LG전자 디자인센터", "브랜드 아이덴티티 전문", "레드닷 디자인 어워드 수상"],
        skills: ["브랜딩", "Adobe"],
        education: ["홍익대학교 시각디자인과 학사", "로열 칼리지 오브 아트 석사"],
        teachingHistory: ["LG 디자인 아카데미 강사 4년", "홍익대 디자인대학원 외래교수 3년"],
        publications: ["브랜드 아이덴티티 디자인 (2021)", "타이포그래피와 레이아웃 (2023)"],
        papers: ["한국 기업 브랜드 아이덴티티 발전 방향 (2022, 한국디자인학회)"],
        biography: "LG전자에서 7년간 글로벌 브랜드의 시각적 아이덴티티를 구축한 경험을 가진 그래픽 디자인 전문가입니다. 레드닷 어워드 등 국제적인 디자인 상을 수상하며 창의적이고 전략적인 디자인 솔루션을 제공합니다.",
        specializations: ["브랜드 아이덴티티", "타이포그래피", "편집 디자인", "패키지 디자인"]
      },
      {
        name: "박지수",
        title: "모션 그래픽 아티스트",
        category: "Design",
        imageUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 넥슨 게임 디자이너", "After Effects 전문", "영화/게임 VFX 경력"],
        skills: ["Motion", "VFX"],
        education: ["한양대학교 영상디자인과 학사", "UCLA 애니메이션 석사"],
        teachingHistory: ["넥슨 크리에이티브 아카데미 강사 4년", "청강문화산업대학교 외래교수 2년"],
        publications: ["모션 그래픽스 실무 (2022)", "게임 VFX 제작 가이드 (2023)"],
        papers: ["실시간 렌더링 기술의 게임 적용 (2022, 한국게임학회)"],
        biography: "게임과 영화 산업에서 8년간 VFX와 모션 그래픽을 담당하며 창의적인 영상 콘텐츠를 제작해온 아티스트입니다. 특히 게임 내 이펙트와 UI 애니메이션 분야에서 혁신적인 작품들을 선보이고 있습니다.",
        specializations: ["모션 그래픽", "VFX 제작", "게임 이펙트", "3D 애니메이션"]
      }
    ];

    instructorData.forEach(instructor => {
      this.createInstructor(instructor);
    });
  }

  private seedPrograms() {
    const programData: InsertProgram[] = [
      // IT Programs
      {
        title: "풀스택 웹개발 마스터",
        category: "IT",
        description: "React와 Node.js를 활용한 현대적 웹 애플리케이션 개발의 모든 것을 배웁니다.",
        duration: "16주",
        level: "Intermediate",
        price: "1,200,000원",
        features: ["실습 중심 커리큘럼", "1:1 멘토링", "포트폴리오 제작", "취업 지원"],
        curriculum: ["HTML/CSS/JavaScript 심화", "React 개발", "Node.js & Express", "데이터베이스 설계", "API 개발", "배포 및 운영"],
        imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&h=300&fit=crop",
        instructorId: null,
        isPopular: "true"
      },
      {
        title: "AI/ML 실무 과정",
        category: "IT",
        description: "Python을 활용한 머신러닝과 딥러닝 기술을 실무 프로젝트로 학습합니다.",
        duration: "12주",
        level: "Advanced",
        price: "1,500,000원",
        features: ["최신 AI 기술", "실제 데이터 활용", "논문 리뷰", "프로젝트 경진대회"],
        curriculum: ["Python 기초", "데이터 분석", "머신러닝 알고리즘", "딥러닝", "컴퓨터 비전", "자연어 처리"],
        imageUrl: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=500&h=300&fit=crop",
        instructorId: null,
        isPopular: "false"
      },
      // Business Programs
      {
        title: "디지털 마케팅 전문가",
        category: "Business",
        description: "SNS, SEO, 광고 운영까지 디지털 마케팅의 핵심을 마스터합니다.",
        duration: "8주",
        level: "Beginner",
        price: "800,000원",
        features: ["실제 광고 계정 실습", "마케팅 툴 활용", "캠페인 기획", "성과 분석"],
        curriculum: ["디지털 마케팅 개요", "SNS 마케팅", "구글/네이버 광고", "콘텐츠 마케팅", "데이터 분석", "전략 수립"],
        imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&h=300&fit=crop",
        instructorId: null,
        isPopular: "true"
      },
      {
        title: "스타트업 경영 전략",
        category: "Business",
        description: "성공하는 스타트업의 경영 전략과 실행 방법을 배웁니다.",
        duration: "10주",
        level: "Advanced",
        price: "1,000,000원",
        features: ["현직 CEO 멘토링", "실제 사례 분석", "투자 유치 가이드", "네트워킹"],
        curriculum: ["비즈니스 모델 설계", "시장 분석", "팀 빌딩", "자금 조달", "성장 전략", "Exit 전략"],
        imageUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=500&h=300&fit=crop",
        instructorId: null,
        isPopular: "false"
      },
      // Design Programs
      {
        title: "UX/UI 디자인 실무",
        category: "Design",
        description: "사용자 중심 디자인 사고와 실무 도구 활용법을 익힙니다.",
        duration: "14주",
        level: "Intermediate",
        price: "1,100,000원",
        features: ["Figma 실무 활용", "실제 프로젝트 경험", "포트폴리오 완성", "디자인 시스템"],
        curriculum: ["디자인 씽킹", "사용자 리서치", "와이어프레임", "프로토타이핑", "Visual Design", "Design Handoff"],
        imageUrl: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=500&h=300&fit=crop",
        instructorId: null,
        isPopular: "true"
      },
      {
        title: "모션 그래픽스 마스터",
        category: "Design",
        description: "After Effects를 활용한 전문적인 모션 그래픽스 제작 기술을 배웁니다.",
        duration: "12주",
        level: "Advanced",
        price: "1,300,000원",
        features: ["After Effects 마스터", "Cinema 4D 기초", "실무 프로젝트", "쇼릴 제작"],
        curriculum: ["After Effects 기초", "키프레임 애니메이션", "이펙트 활용", "3D 모션", "캐릭터 애니메이션", "최종 프로젝트"],
        imageUrl: "https://images.unsplash.com/photo-1626785774625-0b1c2c4eab67?w=500&h=300&fit=crop",
        instructorId: null,
        isPopular: "false"
      }
    ];

    programData.forEach(program => {
      this.createProgram(program);
    });
  }

  private seedTestimonials() {
    const testimonialData: InsertTestimonial[] = [
      {
        name: "이지은",
        position: "프론트엔드 개발자",
        company: "카카오",
        content: "풀스택 웹개발 마스터 과정을 수강한 후 카카오에 취업할 수 있었습니다. 실무 중심의 커리큘럼과 1:1 멘토링이 정말 도움이 되었어요.",
        rating: "5",
        imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b789?w=200&h=200&fit=crop&face=center",
        programId: null,
        instructorId: null,
        isFeatured: "true"
      },
      {
        name: "박준혁",
        position: "데이터 사이언티스트",
        company: "네이버",
        content: "AI/ML 실무 과정에서 배운 내용들이 실제 업무에 바로 적용되었습니다. 특히 실제 데이터를 활용한 프로젝트가 인상깊었어요.",
        rating: "5",
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&face=center",
        programId: null,
        instructorId: null,
        isFeatured: "true"
      },
      {
        name: "김민정",
        position: "마케팅 매니저",
        company: "쿠팡",
        content: "디지털 마케팅 전문가 과정을 통해 실무에 필요한 모든 스킬을 익혔습니다. ROI가 눈에 띄게 개선되었어요!",
        rating: "5",
        imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&face=center",
        programId: null,
        instructorId: null,
        isFeatured: "true"
      },
      {
        name: "최상훈",
        position: "UX 디자이너",
        company: "라인",
        content: "UX/UI 디자인 실무 과정에서 사용자 중심의 디자인 사고를 배웠습니다. 포트폴리오 퀄리티가 한층 업그레이드되었어요.",
        rating: "5",
        imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&face=center",
        programId: null,
        instructorId: null,
        isFeatured: "true"
      },
      {
        name: "정혜원",
        position: "스타트업 대표",
        company: "테크스타트업",
        content: "스타트업 경영 전략 과정에서 배운 내용으로 성공적인 투자 유치를 받을 수 있었습니다. 현직 CEO들의 생생한 경험담이 큰 도움이 되었어요.",
        rating: "5",
        imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&face=center",
        programId: null,
        instructorId: null,
        isFeatured: "false"
      },
      {
        name: "한도영",
        position: "모션 디자이너",
        company: "프리랜서",
        content: "모션 그래픽스 마스터 과정을 통해 전문적인 스킬을 쌓았습니다. 이제 자신있게 프리랜서로 활동하고 있어요.",
        rating: "4",
        imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&face=center",
        programId: null,
        instructorId: null,
        isFeatured: "false"
      }
    ];

    testimonialData.forEach(testimonial => {
      this.createTestimonial(testimonial);
    });
  }

  private seedNotices() {
    const noticeData: InsertNotice[] = [
      {
        title: "2024년 2학기 신규 과정 오픈 안내",
        content: "안녕하세요. 이비씨에듀입니다.\n\n2024년 2학기 새로운 교육 과정이 오픈되었습니다.\n\n■ 신규 과정\n- 풀스택 웹개발 심화과정\n- AI 데이터 분석 전문가 과정\n- 모바일 앱 개발 마스터\n\n■ 등록 기간: 2024년 9월 1일 ~ 9월 30일\n■ 수업 시작: 2024년 10월 1일\n\n자세한 내용은 각 과정 페이지에서 확인하실 수 있습니다.\n\n많은 관심과 참여 부탁드립니다.\n\n감사합니다.",
        category: "course",
        isImportant: "true",
        isPublished: "true"
      },
      {
        title: "추석 연휴 휴무 안내",
        content: "안녕하세요. 이비씨에듀입니다.\n\n추석 연휴 기간 중 휴무 안내드립니다.\n\n■ 휴무 기간: 2024년 9월 16일(토) ~ 9월 18일(월)\n■ 정상 운영: 2024년 9월 19일(화)부터\n\n연휴 기간 중 긴급 문의사항은 온라인 문의 게시판을 이용해 주시기 바랍니다.\n\n즐거운 추석 연휴 보내세요.\n\n감사합니다.",
        category: "general",
        isImportant: "false",
        isPublished: "true"
      },
      {
        title: "온라인 특강 개최 안내 - '취업을 위한 포트폴리오 작성법'",
        content: "안녕하세요. 이비씨에듀입니다.\n\n무료 온라인 특강을 개최합니다.\n\n■ 주제: 취업을 위한 포트폴리오 작성법\n■ 일시: 2024년 9월 25일(수) 오후 7시\n■ 진행: 김태현 강사 (전 네이버 시니어 개발자)\n■ 참가비: 무료\n■ 신청 방법: 온라인 신청 (선착순 100명)\n\n■ 특강 내용\n- 포트폴리오의 중요성\n- 효과적인 프로젝트 소개 방법\n- 기술 스택 어필 포인트\n- 면접관이 보는 포트폴리오 체크리스트\n\n많은 참여 부탁드립니다.\n\n감사합니다.",
        category: "event",
        isImportant: "false",
        isPublished: "true"
      },
      {
        title: "시스템 점검 안내",
        content: "안녕하세요. 이비씨에듀입니다.\n\n서비스 개선을 위한 시스템 점검이 있을 예정입니다.\n\n■ 점검 일시: 2024년 9월 22일(일) 오전 2시 ~ 6시 (4시간)\n■ 점검 내용: 서버 업그레이드 및 보안 패치\n■ 영향 범위: 홈페이지 및 온라인 강의 시스템 일시 중단\n\n점검 시간 중에는 모든 서비스 이용이 불가능합니다.\n불편을 드려 죄송합니다.\n\n감사합니다.",
        category: "system",
        isImportant: "true",
        isPublished: "true"
      },
      {
        title: "수강료 할인 이벤트 - 얼리버드 특가",
        content: "안녕하세요. 이비씨에듀입니다.\n\n10월 개강 과정 얼리버드 할인 이벤트를 진행합니다.\n\n■ 할인 혜택\n- 9월 중 등록시: 20% 할인\n- 친구 추천시: 추가 10% 할인\n- 재수강생: 30% 할인\n\n■ 적용 과정: 모든 정규 과정\n■ 신청 기간: 2024년 9월 1일 ~ 9월 30일\n■ 결제 방법: 카드, 계좌이체, 분할납부 가능\n\n이 기회를 놓치지 마세요!\n\n자세한 내용은 각 과정 페이지에서 확인 가능합니다.\n\n감사합니다.",
        category: "course",
        isImportant: "false",
        isPublished: "true"
      }
    ];

    noticeData.forEach(notice => {
      this.createNotice(notice);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllInstructors(): Promise<Instructor[]> {
    return Array.from(this.instructors.values());
  }

  async getInstructorsByCategory(category: string): Promise<Instructor[]> {
    return Array.from(this.instructors.values()).filter(
      instructor => instructor.category === category
    );
  }

  async getInstructorById(id: string): Promise<Instructor | undefined> {
    return this.instructors.get(id);
  }

  async updateInstructor(id: string, instructor: Partial<InsertInstructor>): Promise<Instructor | null> {
    const existing = this.instructors.get(id);
    if (!existing) {
      return null;
    }

    const updated: Instructor = {
      ...existing,
      ...instructor,
      id: existing.id // ID는 변경하지 않음
    };

    this.instructors.set(id, updated);
    return updated;
  }

  async deleteInstructor(id: string): Promise<boolean> {
    return this.instructors.delete(id);
  }

  async createInstructor(insertInstructor: InsertInstructor): Promise<Instructor> {
    const id = randomUUID();
    const instructor: Instructor = { 
      ...insertInstructor, 
      id,
      education: insertInstructor.education || [],
      teachingHistory: insertInstructor.teachingHistory || [],
      publications: insertInstructor.publications || [],
      papers: insertInstructor.papers || [],
      biography: insertInstructor.biography || null,
      specializations: insertInstructor.specializations || []
    };
    this.instructors.set(id, instructor);
    return instructor;
  }

  async createInquiry(insertInquiry: InsertInquiry): Promise<Inquiry> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const inquiry: Inquiry = { 
      ...insertInquiry, 
      id, 
      createdAt,
      status: "pending", // Always set to pending server-side for security
      phone: insertInquiry.phone || null,
      instructorId: insertInquiry.instructorId || null
    };
    this.inquiries.set(id, inquiry);
    return inquiry;
  }

  async getAllInquiries(): Promise<Inquiry[]> {
    return Array.from(this.inquiries.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getInquiryById(id: string): Promise<Inquiry | undefined> {
    return this.inquiries.get(id);
  }

  async getAllPrograms(): Promise<Program[]> {
    return Array.from(this.programs.values());
  }

  async getProgramsByCategory(category: string): Promise<Program[]> {
    return Array.from(this.programs.values()).filter(
      program => program.category === category
    );
  }

  async getProgramById(id: string): Promise<Program | undefined> {
    return this.programs.get(id);
  }

  async createProgram(insertProgram: InsertProgram): Promise<Program> {
    const id = randomUUID();
    const program: Program = { 
      ...insertProgram, 
      id,
      instructorId: insertProgram.instructorId || null,
      isPopular: insertProgram.isPopular || "false"
    };
    this.programs.set(id, program);
    return program;
  }

  async getAllTestimonials(): Promise<Testimonial[]> {
    return Array.from(this.testimonials.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getFeaturedTestimonials(): Promise<Testimonial[]> {
    return Array.from(this.testimonials.values())
      .filter(testimonial => testimonial.isFeatured === "true")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getTestimonialsByProgramId(programId: string): Promise<Testimonial[]> {
    return Array.from(this.testimonials.values())
      .filter(testimonial => testimonial.programId === programId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getTestimonialsByInstructorId(instructorId: string): Promise<Testimonial[]> {
    return Array.from(this.testimonials.values())
      .filter(testimonial => testimonial.instructorId === instructorId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createTestimonial(insertTestimonial: InsertTestimonial): Promise<Testimonial> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const testimonial: Testimonial = {
      ...insertTestimonial,
      id,
      createdAt,
      company: insertTestimonial.company || null,
      imageUrl: insertTestimonial.imageUrl || null,
      programId: insertTestimonial.programId || null,
      instructorId: insertTestimonial.instructorId || null,
      isFeatured: insertTestimonial.isFeatured || "false"
    };
    this.testimonials.set(id, testimonial);
    return testimonial;
  }

  async getAllNotices(): Promise<Notice[]> {
    return Array.from(this.notices.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getPublishedNotices(): Promise<Notice[]> {
    return Array.from(this.notices.values())
      .filter(notice => notice.isPublished === "true")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getImportantNotices(): Promise<Notice[]> {
    return Array.from(this.notices.values())
      .filter(notice => notice.isImportant === "true" && notice.isPublished === "true")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getNoticesByCategory(category: string): Promise<Notice[]> {
    return Array.from(this.notices.values())
      .filter(notice => notice.category === category && notice.isPublished === "true")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getNoticeById(id: string): Promise<Notice | undefined> {
    const notice = this.notices.get(id);
    return notice && notice.isPublished === "true" ? notice : undefined;
  }

  async createNotice(insertNotice: InsertNotice): Promise<Notice> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const notice: Notice = {
      ...insertNotice,
      id,
      createdAt: now,
      updatedAt: now,
      isImportant: insertNotice.isImportant || "false",
      isPublished: insertNotice.isPublished || "true"
    };
    this.notices.set(id, notice);
    return notice;
  }

  // Category methods
  async getAllCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getActiveCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).filter(category => category.isActive === "true");
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(category => category.name === name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const newCategory: Category = {
      id: randomUUID(),
      name: category.name,
      displayName: category.displayName,
      description: category.description ?? null,
      icon: category.icon ?? null,
      color: category.color ?? null,
      isActive: "true",
      createdAt: new Date().toISOString()
    };
    this.categories.set(newCategory.id, newCategory);
    return newCategory;
  }

  async updateCategory(id: string, categoryData: Partial<InsertCategory>): Promise<Category | null> {
    const category = this.categories.get(id);
    if (!category) return null;

    const updatedCategory: Category = {
      ...category,
      ...categoryData
    };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Bulk upload and transaction methods
  async stageBulkInstructors(instructors: InsertInstructor[], fileName: string, admin?: string): Promise<{
    changesetId: string;
    summary: { total: number; success: number; failed: number; duplicates: number };
    errors: Array<{ line: number; name: string; status: string; message: string }>;
  }> {
    const changesetId = randomUUID();
    const beforeSnapshot = new Map(this.instructors);
    const validationResults: Array<{ line: number; name: string; status: string; message: string }> = [];
    const instructorsToAdd: InsertInstructor[] = [];
    
    let successCount = 0;
    let failedCount = 0;
    let duplicateCount = 0;

    // Get all categories for validation
    const categories = await this.getActiveCategories();
    const categoryNames = categories.map(cat => cat.name);
    
    // Get existing instructor names for duplicate check
    const existingInstructors = Array.from(this.instructors.values());
    const existingNames = new Set(existingInstructors.map(inst => inst.name.toLowerCase()));

    // Validate each instructor
    for (let i = 0; i < instructors.length; i++) {
      const instructor = instructors[i];
      const lineNumber = i + 2; // +2 because CSV has header and is 1-indexed
      
      // Check for required fields
      if (!instructor.name || !instructor.title || !instructor.category) {
        validationResults.push({
          line: lineNumber,
          name: instructor.name || '이름 없음',
          status: 'failed',
          message: '필수 항목이 누락되었습니다 (이름, 직책, 카테고리)'
        });
        failedCount++;
        continue;
      }

      // Check for duplicate names
      if (existingNames.has(instructor.name.toLowerCase())) {
        validationResults.push({
          line: lineNumber,
          name: instructor.name,
          status: 'duplicate',
          message: '이미 존재하는 강사입니다.'
        });
        duplicateCount++;
        continue;
      }

      // Check category validity
      if (!categoryNames.includes(instructor.category)) {
        validationResults.push({
          line: lineNumber,
          name: instructor.name,
          status: 'failed',
          message: `유효하지 않은 카테고리: ${instructor.category}`
        });
        failedCount++;
        continue;
      }

      // Valid instructor
      instructorsToAdd.push(instructor);
      validationResults.push({
        line: lineNumber,
        name: instructor.name,
        status: 'success',
        message: '성공적으로 추가되었습니다.'
      });
      successCount++;
    }

    // Store transaction state
    const transactionState: TransactionState = {
      id: changesetId,
      fileName,
      admin,
      instructorsToAdd,
      validationResults,
      summary: {
        total: instructors.length,
        success: successCount,
        failed: failedCount,
        duplicates: duplicateCount
      },
      beforeSnapshot,
      createdAt: new Date()
    };

    this.pendingTransactions.set(changesetId, transactionState);

    return {
      changesetId,
      summary: transactionState.summary,
      errors: validationResults
    };
  }

  async commitBulkInstructors(changesetId: string): Promise<{ batchId: string }> {
    const transaction = this.pendingTransactions.get(changesetId);
    if (!transaction) {
      throw new Error('트랜잭션을 찾을 수 없습니다.');
    }

    const insertedIds: string[] = [];
    
    // Add all valid instructors
    for (const instructorData of transaction.instructorsToAdd) {
      const instructor = await this.createInstructor(instructorData);
      insertedIds.push(instructor.id);
    }

    // Create upload batch record
    const batchId = randomUUID();
    const uploadBatch: UploadBatch = {
      id: batchId,
      createdAt: transaction.createdAt.toISOString(),
      fileName: transaction.fileName,
      admin: transaction.admin || null,
      status: 'committed',
      summaryJson: JSON.stringify(transaction.summary),
      errorDetailsJson: JSON.stringify(transaction.validationResults),
      insertedIdsJson: JSON.stringify(insertedIds),
      beforeSnapshotJson: JSON.stringify(Array.from(transaction.beforeSnapshot.entries())),
      checksum: null
    };

    this.uploadBatches.set(batchId, uploadBatch);
    
    // Clean up transaction
    this.pendingTransactions.delete(changesetId);

    return { batchId };
  }

  async rollbackBulkInstructors(changesetId: string): Promise<void> {
    const transaction = this.pendingTransactions.get(changesetId);
    if (!transaction) {
      throw new Error('트랜잭션을 찾을 수 없습니다.');
    }

    // Simply remove the pending transaction (no actual data was changed)
    this.pendingTransactions.delete(changesetId);
  }

  async listUploadBatches(): Promise<UploadBatch[]> {
    return Array.from(this.uploadBatches.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async restoreUploadBatch(batchId: string): Promise<void> {
    const batch = this.uploadBatches.get(batchId);
    if (!batch) {
      throw new Error('업로드 배치를 찾을 수 없습니다.');
    }

    if (batch.status !== 'committed') {
      throw new Error('커밋된 배치만 복구할 수 있습니다.');
    }

    try {
      // Parse the before snapshot and inserted IDs
      const beforeSnapshot = new Map<string, Instructor>(JSON.parse(batch.beforeSnapshotJson || '[]'));
      const insertedIds: string[] = JSON.parse(batch.insertedIdsJson || '[]');

      // Remove all inserted instructors
      for (const id of insertedIds) {
        this.instructors.delete(id);
      }

      // Restore the before snapshot
      this.instructors = beforeSnapshot;

      // Update batch status to rolled_back
      const updatedBatch: UploadBatch = {
        ...batch,
        status: 'rolled_back'
      };
      this.uploadBatches.set(batchId, updatedBatch);

    } catch (error) {
      throw new Error('스냅샷 데이터를 복구하는 중 오류가 발생했습니다.');
    }
  }

  async createUploadBatch(batch: InsertUploadBatch): Promise<UploadBatch> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const uploadBatch: UploadBatch = {
      ...batch,
      id,
      createdAt,
      admin: batch.admin || null,
      status: batch.status || 'pending',
      errorDetailsJson: batch.errorDetailsJson || null,
      insertedIdsJson: batch.insertedIdsJson || null,
      beforeSnapshotJson: batch.beforeSnapshotJson || null,
      checksum: batch.checksum || null
    };
    this.uploadBatches.set(id, uploadBatch);
    return uploadBatch;
  }
}

export const storage = new MemStorage();
