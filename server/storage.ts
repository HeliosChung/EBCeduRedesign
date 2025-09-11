import { type User, type InsertUser, type Instructor, type InsertInstructor, type Inquiry, type InsertInquiry } from "@shared/schema";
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private instructors: Map<string, Instructor>;
  private inquiries: Map<string, Inquiry>;

  constructor() {
    this.users = new Map();
    this.instructors = new Map();
    this.inquiries = new Map();
    this.seedInstructors();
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
}

export const storage = new MemStorage();
