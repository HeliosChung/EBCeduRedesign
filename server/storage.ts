import { type User, type InsertUser, type Instructor, type InsertInstructor, type Inquiry, type InsertInquiry, type Program, type InsertProgram, type Testimonial, type InsertTestimonial } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllInstructors(): Promise<Instructor[]>;
  getInstructorsByCategory(category: string): Promise<Instructor[]>;
  createInstructor(instructor: InsertInstructor): Promise<Instructor>;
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private instructors: Map<string, Instructor>;
  private inquiries: Map<string, Inquiry>;
  private programs: Map<string, Program>;
  private testimonials: Map<string, Testimonial>;

  constructor() {
    this.users = new Map();
    this.instructors = new Map();
    this.inquiries = new Map();
    this.programs = new Map();
    this.testimonials = new Map();
    this.seedInstructors();
    this.seedPrograms();
    this.seedTestimonials();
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
        skills: ["React", "Node.js"]
      },
      {
        name: "이수진",
        title: "AI/ML 엔지니어",
        category: "IT",
        imageUrl: "https://pixabay.com/get/g95f3ae1a5fe2b99742f8651e4e0254c5344d3e3878901d67fa529c17f97148e82b74899b002bbfc71d79b30432000f5f93d939d9380e095e3533ae9d59359e3a_1280.jpg",
        experience: ["전 카카오 AI 연구원", "Python, TensorFlow 전문", "AI 논문 20편 발표"],
        skills: ["Python", "AI/ML"]
      },
      {
        name: "박민수",
        title: "모바일 앱 개발자",
        category: "IT",
        imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 쿠팡 모바일팀 리드", "React Native, Flutter 전문", "앱스토어 1위 앱 개발"],
        skills: ["Flutter", "React Native"]
      },
      // Business & Marketing
      {
        name: "최영희",
        title: "디지털 마케팅 전문가",
        category: "Business",
        imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 구글 코리아 마케팅 디렉터", "디지털 마케팅 10년 경력", "ROI 300% 달성 경험"],
        skills: ["SEO", "SEM"]
      },
      {
        name: "정도현",
        title: "경영 컨설턴트",
        category: "Business",
        imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 맥킨지 컨설턴트", "MBA 하버드 비즈니스 스쿨", "스타트업 10곳 성공 멘토링"],
        skills: ["전략", "경영"]
      },
      {
        name: "한소영",
        title: "브랜드 마케팅 전문가",
        category: "Business",
        imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 삼성전자 브랜드팀", "글로벌 브랜딩 경험", "칸 광고제 수상 경력"],
        skills: ["브랜딩", "SNS"]
      },
      // Design & Creative
      {
        name: "김하은",
        title: "UX/UI 디자이너",
        category: "Design",
        imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 에어비앤비 디자이너", "Figma, Adobe 전문", "앱 디자인 어워드 수상"],
        skills: ["UX/UI", "Figma"]
      },
      {
        name: "이준호",
        title: "그래픽 디자이너",
        category: "Design",
        imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 LG전자 디자인센터", "브랜드 아이덴티티 전문", "레드닷 디자인 어워드 수상"],
        skills: ["브랜딩", "Adobe"]
      },
      {
        name: "박지수",
        title: "모션 그래픽 아티스트",
        category: "Design",
        imageUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
        experience: ["전 넥슨 게임 디자이너", "After Effects 전문", "영화/게임 VFX 경력"],
        skills: ["Motion", "VFX"]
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

  async createInstructor(insertInstructor: InsertInstructor): Promise<Instructor> {
    const id = randomUUID();
    const instructor: Instructor = { ...insertInstructor, id };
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
}

export const storage = new MemStorage();
