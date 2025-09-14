import { type User, type InsertUser, type Instructor, type InsertInstructor, type Inquiry, type InsertInquiry, type Program, type InsertProgram, type Testimonial, type InsertTestimonial, type Notice, type InsertNotice, type Category, type InsertCategory, type UploadBatch, type InsertUploadBatch, type Role, type InsertRole, type Permission, type InsertPermission, type RolePermission, type InsertRolePermission, type UserRole, type InsertUserRole, type InstructorProfileRequest, type InsertInstructorProfileRequest } from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";
import { scryptSync, randomBytes } from "crypto";
import { db } from "./db";
import { 
  users, 
  categories, 
  instructors, 
  inquiries, 
  programs, 
  testimonials, 
  notices, 
  uploadBatches, 
  roles, 
  permissions, 
  rolePermissions, 
  userRoles, 
  instructorProfileRequests 
} from "@shared/schema";
import { eq, and, count, desc, asc, like, ilike, sql, inArray } from "drizzle-orm";

export interface IStorage {
  sessionStore: session.Store;
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllInstructors(): Promise<Instructor[]>;
  getInstructorsByCategory(category: string): Promise<Instructor[]>;
  getInstructorById(id: string): Promise<Instructor | undefined>;
  createInstructor(instructor: InsertInstructor): Promise<Instructor>;
  updateInstructor(id: string, instructor: Partial<InsertInstructor>): Promise<Instructor | null>;
  deleteInstructor(id: string): Promise<boolean>;
  
  // 🔗 User-Instructor relationship methods
  getUserInstructors(userId: string): Promise<Instructor[]>;
  getInstructorsByUser(userId: string, category?: string): Promise<Instructor[]>;
  getUserInstructorInCategory(userId: string, category: string): Promise<Instructor | undefined>;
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
  getCategoryReferenceCount(categoryName: string): Promise<number>;
  getAllCategoryReferenceCounts(): Promise<Array<{ categoryName: string; count: number }>>;
  isCategoryReferencedByInstructors(categoryName: string): Promise<boolean>;
  updateCategoryNameCascade(oldCategoryName: string, newCategoryName: string): Promise<number>;
  
  // Bulk upload and transaction methods
  stageBulkInstructors(instructors: InsertInstructor[], fileName: string, admin?: string): Promise<{
    changesetId: string;
    summary: { total: number; success: number; failed: number; duplicates: number; missingCategories: number };
    errors: Array<{ line: number; name: string; status: string; message: string }>;
    missingCategories?: Array<{ category: string; instructors: Array<{ line: number; name: string }> }>;
  }>;
  commitBulkInstructors(changesetId: string): Promise<{ batchId: string }>;
  rollbackBulkInstructors(changesetId: string): Promise<void>;
  listUploadBatches(): Promise<UploadBatch[]>;
  restoreUploadBatch(batchId: string): Promise<void>;
  createUploadBatch(batch: InsertUploadBatch): Promise<UploadBatch>;

  // RBAC methods
  getAllRoles(): Promise<Role[]>;
  getActiveRoles(): Promise<Role[]>;
  getRoleById(id: string): Promise<Role | undefined>;
  getRoleByName(name: string): Promise<Role | undefined>;
  createRole(role: InsertRole): Promise<Role>;
  updateRole(id: string, role: Partial<InsertRole>): Promise<Role | null>;
  deleteRole(id: string): Promise<boolean>;
  
  getAllPermissions(): Promise<Permission[]>;
  getActivePermissions(): Promise<Permission[]>;
  getPermissionById(id: string): Promise<Permission | undefined>;
  getPermissionsByCategory(category: string): Promise<Permission[]>;
  createPermission(permission: InsertPermission): Promise<Permission>;
  updatePermission(id: string, permission: Partial<InsertPermission>): Promise<Permission | null>;
  deletePermission(id: string): Promise<boolean>;
  
  getRolePermissions(roleId: string): Promise<Permission[]>;
  assignPermissionToRole(rolePermission: InsertRolePermission): Promise<RolePermission>;
  removePermissionFromRole(roleId: string, permissionId: string): Promise<boolean>;
  
  getUserRoles(userId: string): Promise<Role[]>;
  getUserPermissions(userId: string): Promise<Permission[]>;
  assignRoleToUser(userRole: InsertUserRole): Promise<UserRole>;
  removeRoleFromUser(userId: string, roleId: string): Promise<boolean>;
  
  userHasPermission(userId: string, permissionName: string): Promise<boolean>;
  
  // Instructor Profile Request methods
  createInstructorProfileRequest(request: InsertInstructorProfileRequest): Promise<InstructorProfileRequest>;
  getAllInstructorProfileRequests(): Promise<InstructorProfileRequest[]>;
  getPendingInstructorProfileRequests(): Promise<InstructorProfileRequest[]>;
  getInstructorProfileRequestById(id: string): Promise<InstructorProfileRequest | undefined>;
  getInstructorProfileRequestsByUser(userId: string): Promise<InstructorProfileRequest[]>;
  getInstructorProfileRequestsByInstructor(instructorId: string): Promise<InstructorProfileRequest[]>;
  updateInstructorProfileRequestStatus(
    id: string, 
    status: "approved" | "rejected", 
    reviewedBy: string, 
    rejectionReason?: string
  ): Promise<InstructorProfileRequest | null>;
  deleteInstructorProfileRequest(id: string): Promise<boolean>;
}

// Transaction state for staged bulk operations
interface TransactionState {
  id: string;
  fileName: string;
  admin?: string;
  instructorsToAdd: InsertInstructor[];
  validationResults: Array<{ line: number; name: string; status: string; message: string }>;
  summary: { total: number; success: number; failed: number; duplicates: number; missingCategories: number };
  beforeSnapshot: Map<string, Instructor>;
  createdAt: Date;
}

const MemoryStore = createMemoryStore(session);

export class MemStorage implements IStorage {
  public sessionStore: session.Store;
  private users: Map<string, User>;
  private instructors: Map<string, Instructor>;
  private inquiries: Map<string, Inquiry>;
  private programs: Map<string, Program>;
  private testimonials: Map<string, Testimonial>;
  private notices: Map<string, Notice>;
  private categories: Map<string, Category>;
  private uploadBatches: Map<string, UploadBatch>;
  private pendingTransactions: Map<string, TransactionState>;
  
  // RBAC 관련 Map들
  private roles: Map<string, Role>;
  private permissions: Map<string, Permission>;
  private rolePermissions: Map<string, RolePermission>;
  private userRoles: Map<string, UserRole>;
  
  // Instructor Profile Request Map
  private instructorProfileRequests: Map<string, InstructorProfileRequest>;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // 24 hours
    });
    this.users = new Map();
    this.instructors = new Map();
    this.inquiries = new Map();
    this.programs = new Map();
    this.testimonials = new Map();
    this.notices = new Map();
    this.categories = new Map();
    this.uploadBatches = new Map();
    this.pendingTransactions = new Map();
    this.roles = new Map();
    this.permissions = new Map();
    this.rolePermissions = new Map();
    this.userRoles = new Map();
    this.instructorProfileRequests = new Map();
    
    this.seedCategories();
    this.seedInstructors();
    this.seedPrograms();
    this.seedTestimonials();
    this.seedNotices();
    this.seedRBAC(); // RBAC 데이터 초기화
    this.seedAdmin(); // 관리자 계정 자동 생성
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
        imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b830?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400",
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
    
    // Check if the category name is being changed
    const isNameChanged = categoryData.name && categoryData.name !== category.name;
    const oldCategoryName = category.name;
    const newCategoryName = categoryData.name;
    
    // Update the category first
    this.categories.set(id, updatedCategory);
    
    // If the name was changed, cascade the update to all referenced entities
    if (isNameChanged && newCategoryName) {
      console.log(`Category name changed from "${oldCategoryName}" to "${newCategoryName}". Performing cascade update...`);
      const updatedReferencesCount = await this.updateCategoryNameCascade(oldCategoryName, newCategoryName);
      console.log(`Cascade update completed. Updated ${updatedReferencesCount} references.`);
    }
    
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  async getCategoryReferenceCount(categoryName: string): Promise<number> {
    const instructors = Array.from(this.instructors.values());
    return instructors.filter(instructor => instructor.category === categoryName).length;
  }

  async getAllCategoryReferenceCounts(): Promise<Array<{ categoryName: string; count: number }>> {
    const categories = Array.from(this.categories.values());
    const instructors = Array.from(this.instructors.values());
    
    return categories.map(category => ({
      categoryName: category.name,
      count: instructors.filter(instructor => instructor.category === category.name).length
    }));
  }

  async isCategoryReferencedByInstructors(categoryName: string): Promise<boolean> {
    const count = await this.getCategoryReferenceCount(categoryName);
    return count > 0;
  }

  async updateCategoryNameCascade(oldCategoryName: string, newCategoryName: string): Promise<number> {
    let updatedCount = 0;
    
    // Update all instructors that reference the old category name
    for (const [instructorId, instructor] of this.instructors.entries()) {
      if (instructor.category === oldCategoryName) {
        const updatedInstructor: Instructor = {
          ...instructor,
          category: newCategoryName
        };
        this.instructors.set(instructorId, updatedInstructor);
        updatedCount++;
      }
    }
    
    // Update all programs that reference the old category name  
    for (const [programId, program] of this.programs.entries()) {
      if (program.category === oldCategoryName) {
        const updatedProgram: Program = {
          ...program,
          category: newCategoryName
        };
        this.programs.set(programId, updatedProgram);
        updatedCount++;
      }
    }
    
    // Update all testimonials that reference the old category name (if applicable)
    for (const [testimonialId, testimonial] of this.testimonials.entries()) {
      if ('category' in testimonial && testimonial.category === oldCategoryName) {
        const updatedTestimonial: Testimonial = {
          ...testimonial,
          category: newCategoryName
        };
        this.testimonials.set(testimonialId, updatedTestimonial);
        updatedCount++;
      }
    }
    
    // Update all notices that reference the old category name (if applicable)
    for (const [noticeId, notice] of this.notices.entries()) {
      if ('category' in notice && notice.category === oldCategoryName) {
        const updatedNotice: Notice = {
          ...notice,
          category: newCategoryName
        };
        this.notices.set(noticeId, updatedNotice);
        updatedCount++;
      }
    }
    
    return updatedCount;
  }

  // Bulk upload and transaction methods
  async stageBulkInstructors(instructors: InsertInstructor[], fileName: string, admin?: string): Promise<{
    changesetId: string;
    summary: { total: number; success: number; failed: number; duplicates: number; missingCategories: number };
    errors: Array<{ line: number; name: string; status: string; message: string }>;
    missingCategories?: Array<{ category: string; instructors: Array<{ line: number; name: string }> }>;
  }> {
    const changesetId = randomUUID();
    const beforeSnapshot = new Map(this.instructors);
    const validationResults: Array<{ line: number; name: string; status: string; message: string }> = [];
    const instructorsToAdd: InsertInstructor[] = [];
    
    let successCount = 0;
    let failedCount = 0;
    let duplicateCount = 0;
    let missingCategoriesCount = 0;
    
    // Track missing categories
    const missingCategoriesMap = new Map<string, Array<{ line: number; name: string }>>();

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
        // Track missing category
        if (!missingCategoriesMap.has(instructor.category)) {
          missingCategoriesMap.set(instructor.category, []);
        }
        missingCategoriesMap.get(instructor.category)!.push({
          line: lineNumber,
          name: instructor.name
        });
        
        validationResults.push({
          line: lineNumber,
          name: instructor.name,
          status: 'missing_category',
          message: `존재하지 않는 카테고리: ${instructor.category}`
        });
        missingCategoriesCount++;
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
        duplicates: duplicateCount,
        missingCategories: missingCategoriesCount
      },
      beforeSnapshot,
      createdAt: new Date()
    };

    this.pendingTransactions.set(changesetId, transactionState);

    // Convert missing categories map to array format
    const missingCategories = Array.from(missingCategoriesMap.entries()).map(([category, instructors]) => ({
      category,
      instructors
    }));

    return {
      changesetId,
      summary: transactionState.summary,
      errors: validationResults,
      ...(missingCategories.length > 0 && { missingCategories })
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

  // 관리자 계정 자동 생성 (동기적 - auth.ts 호환)
  private seedAdmin() {
    try {
      // admin 계정이 이미 있는지 확인
      const existingAdminId = Array.from(this.users.values()).find(u => u.username === "admin")?.id;
      if (existingAdminId) {
        console.log("🔐 Admin account already exists, skipping creation");
        return;
      }
      
      // admin 계정 생성 (auth.ts와 호환되는 scrypt 해시)
      const adminPassword = process.env.ADMIN_PASSWORD || "admin123!";
      
      // 🔐 보안: production에서는 ADMIN_PASSWORD 필수
      if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
        throw new Error('ADMIN_PASSWORD environment variable is required in production');
      }
      
      // auth.ts와 동일한 해시 방식: salt 생성 → scrypt → hash.salt 포맷
      const salt = randomBytes(16).toString("hex");
      const hashBuffer = scryptSync(adminPassword, salt, 64);
      const hashedPassword = `${hashBuffer.toString("hex")}.${salt}`;
      
      const adminId = randomUUID();
      const adminUser: User = {
        id: adminId,
        username: "admin",
        password: hashedPassword
      };
      
      this.users.set(adminId, adminUser);
      console.log("🔐 Admin account created successfully");
      
      // super_admin 역할 할당
      const superAdminRole = Array.from(this.roles.values()).find(r => r.name === "super_admin");
      if (superAdminRole) {
        const userRoleId = randomUUID();
        const userRole: UserRole = {
          id: userRoleId,
          userId: adminId,
          roleId: superAdminRole.id,
          assignedBy: adminId,
          assignedAt: new Date().toISOString()
        };
        this.userRoles.set(userRoleId, userRole);
        console.log("🔑 Super admin role assigned to admin user");
      }
      
      console.log("✅ Admin setup completed!");
      console.log("🔐 Admin login credentials configured (check ADMIN_PASSWORD env var)");
      
    } catch (error) {
      console.error("❌ Failed to create admin account:", error);
    }
  }

  // RBAC 시스템 초기 데이터 설정
  private seedRBAC() {
    // 권한 데이터 생성
    const permissionData: InsertPermission[] = [
      // 강사 관리 권한
      { name: "instructor.view", displayName: "강사 조회", description: "강사 목록 및 세부 정보 조회", category: "instructor" },
      { name: "instructor.create", displayName: "강사 생성", description: "새로운 강사 추가", category: "instructor" },
      { name: "instructor.update", displayName: "강사 수정", description: "기존 강사 정보 수정", category: "instructor" },
      { name: "instructor.delete", displayName: "강사 삭제", description: "강사 정보 삭제", category: "instructor" },
      
      // 업로드 관리 권한
      { name: "upload.bulk", displayName: "일괄 업로드", description: "강사 정보 일괄 업로드", category: "upload" },
      { name: "upload.template", displayName: "양식 다운로드", description: "업로드 양식 다운로드", category: "upload" },
      { name: "upload.history", displayName: "업로드 이력", description: "업로드 이력 조회", category: "upload" },
      { name: "upload.rollback", displayName: "업로드 롤백", description: "업로드 데이터 롤백", category: "upload" },
      
      // 통계 및 보고서 권한
      { name: "statistics.view", displayName: "통계 조회", description: "각종 통계 데이터 조회", category: "statistics" },
      { name: "statistics.export", displayName: "통계 내보내기", description: "통계 데이터 내보내기", category: "statistics" },
      
      // 관리자 권한
      { name: "admin.role.manage", displayName: "역할 관리", description: "역할 생성, 수정, 삭제", category: "admin" },
      { name: "admin.permission.manage", displayName: "권한 관리", description: "권한 생성, 수정, 삭제", category: "admin" },
      { name: "admin.user.manage", displayName: "사용자 관리", description: "사용자 계정 및 역할 관리", category: "admin" },
      
      // 시스템 권한
      { name: "system.config", displayName: "시스템 설정", description: "시스템 전반 설정 관리", category: "system" },
      { name: "system.logs", displayName: "로그 조회", description: "시스템 로그 조회", category: "system" }
    ];

    permissionData.forEach(permission => {
      this.createPermission(permission);
    });

    // 역할 데이터 생성
    const roleData: InsertRole[] = [
      { name: "super_admin", displayName: "최고 관리자", description: "모든 권한을 가진 최고 관리자" },
      { name: "admin", displayName: "관리자", description: "대부분의 관리 권한을 가진 관리자" },
      { name: "instructor_manager", displayName: "강사 관리자", description: "강사 관련 업무를 담당하는 관리자" },
      { name: "upload_manager", displayName: "업로드 관리자", description: "데이터 업로드 및 관리를 담당하는 관리자" },
      { name: "viewer", displayName: "조회자", description: "데이터 조회만 가능한 사용자" }
    ];

    roleData.forEach(role => {
      this.createRole(role);
    });

    // 역할-권한 매핑
    this.assignRolePermissions();
  }

  private async assignRolePermissions() {
    // 최고 관리자는 모든 권한 부여
    const superAdminRole = await this.getRoleByName("super_admin");
    const allPermissions = await this.getAllPermissions();
    
    if (superAdminRole) {
      for (const permission of allPermissions) {
        await this.assignPermissionToRole({
          roleId: superAdminRole.id,
          permissionId: permission.id
        });
      }
    }

    // 일반 관리자는 시스템 권한 제외한 모든 권한
    const adminRole = await this.getRoleByName("admin");
    if (adminRole) {
      const nonSystemPermissions = allPermissions.filter(p => p.category !== "system");
      for (const permission of nonSystemPermissions) {
        await this.assignPermissionToRole({
          roleId: adminRole.id,
          permissionId: permission.id
        });
      }
    }

    // 강사 관리자는 강사 및 업로드 권한
    const instructorManagerRole = await this.getRoleByName("instructor_manager");
    if (instructorManagerRole) {
      const instructorUploadPermissions = allPermissions.filter(p => 
        p.category === "instructor" || p.category === "upload" || p.category === "statistics"
      );
      for (const permission of instructorUploadPermissions) {
        await this.assignPermissionToRole({
          roleId: instructorManagerRole.id,
          permissionId: permission.id
        });
      }
    }

    // 업로드 관리자는 업로드 권한만
    const uploadManagerRole = await this.getRoleByName("upload_manager");
    if (uploadManagerRole) {
      const uploadPermissions = allPermissions.filter(p => 
        p.category === "upload" || (p.category === "instructor" && p.name === "instructor.view")
      );
      for (const permission of uploadPermissions) {
        await this.assignPermissionToRole({
          roleId: uploadManagerRole.id,
          permissionId: permission.id
        });
      }
    }

    // 조회자는 조회 권한만
    const viewerRole = await this.getRoleByName("viewer");
    if (viewerRole) {
      const viewPermissions = allPermissions.filter(p => 
        p.name.includes(".view") || p.category === "statistics"
      );
      for (const permission of viewPermissions) {
        await this.assignPermissionToRole({
          roleId: viewerRole.id,
          permissionId: permission.id
        });
      }
    }
  }

  // RBAC 메서드들 구현
  async getAllRoles(): Promise<Role[]> {
    return Array.from(this.roles.values());
  }

  async getActiveRoles(): Promise<Role[]> {
    return Array.from(this.roles.values()).filter(role => role.isActive === "true");
  }

  async getRoleById(id: string): Promise<Role | undefined> {
    return this.roles.get(id);
  }

  async getRoleByName(name: string): Promise<Role | undefined> {
    return Array.from(this.roles.values()).find(role => role.name === name);
  }

  async createRole(insertRole: InsertRole): Promise<Role> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const role: Role = {
      ...insertRole,
      id,
      createdAt,
      isActive: insertRole.isActive || "true",
      description: insertRole.description || null
    };
    this.roles.set(id, role);
    return role;
  }

  async updateRole(id: string, updateData: Partial<InsertRole>): Promise<Role | null> {
    const existing = this.roles.get(id);
    if (!existing) return null;

    const updated: Role = { ...existing, ...updateData };
    this.roles.set(id, updated);
    return updated;
  }

  async deleteRole(id: string): Promise<boolean> {
    return this.roles.delete(id);
  }

  async getAllPermissions(): Promise<Permission[]> {
    return Array.from(this.permissions.values());
  }

  async getActivePermissions(): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter(permission => permission.isActive === "true");
  }

  async getPermissionById(id: string): Promise<Permission | undefined> {
    return this.permissions.get(id);
  }

  async getPermissionsByCategory(category: string): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter(permission => permission.category === category);
  }

  async createPermission(insertPermission: InsertPermission): Promise<Permission> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const permission: Permission = {
      ...insertPermission,
      id,
      createdAt,
      isActive: insertPermission.isActive || "true",
      description: insertPermission.description || null
    };
    this.permissions.set(id, permission);
    return permission;
  }

  async updatePermission(id: string, updateData: Partial<InsertPermission>): Promise<Permission | null> {
    const existing = this.permissions.get(id);
    if (!existing) return null;

    const updated: Permission = { ...existing, ...updateData };
    this.permissions.set(id, updated);
    return updated;
  }

  async deletePermission(id: string): Promise<boolean> {
    return this.permissions.delete(id);
  }

  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const rolePermissionIds = Array.from(this.rolePermissions.values())
      .filter(rp => rp.roleId === roleId)
      .map(rp => rp.permissionId);
    
    return rolePermissionIds
      .map(permissionId => this.permissions.get(permissionId))
      .filter(permission => permission !== undefined) as Permission[];
  }

  async assignPermissionToRole(insertRolePermission: InsertRolePermission): Promise<RolePermission> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const rolePermission: RolePermission = {
      ...insertRolePermission,
      id,
      createdAt
    };
    this.rolePermissions.set(id, rolePermission);
    return rolePermission;
  }

  async removePermissionFromRole(roleId: string, permissionId: string): Promise<boolean> {
    const rolePermission = Array.from(this.rolePermissions.entries()).find(
      ([_, rp]) => rp.roleId === roleId && rp.permissionId === permissionId
    );
    
    if (rolePermission) {
      return this.rolePermissions.delete(rolePermission[0]);
    }
    return false;
  }

  async getUserRoles(userId: string): Promise<Role[]> {
    const userRoleIds = Array.from(this.userRoles.values())
      .filter(ur => ur.userId === userId)
      .map(ur => ur.roleId);
    
    return userRoleIds
      .map(roleId => this.roles.get(roleId))
      .filter(role => role !== undefined) as Role[];
  }

  async getUserPermissions(userId: string): Promise<Permission[]> {
    const userRoles = await this.getUserRoles(userId);
    const allPermissions: Permission[] = [];
    
    for (const role of userRoles) {
      const rolePermissions = await this.getRolePermissions(role.id);
      allPermissions.push(...rolePermissions);
    }
    
    // 중복 제거
    const uniquePermissions = Array.from(
      new Map(allPermissions.map(p => [p.id, p])).values()
    );
    
    return uniquePermissions;
  }

  async assignRoleToUser(insertUserRole: InsertUserRole): Promise<UserRole> {
    const id = randomUUID();
    const assignedAt = new Date().toISOString();
    const userRole: UserRole = {
      ...insertUserRole,
      id,
      assignedAt,
      assignedBy: insertUserRole.assignedBy || null
    };
    this.userRoles.set(id, userRole);
    return userRole;
  }

  async removeRoleFromUser(userId: string, roleId: string): Promise<boolean> {
    const userRole = Array.from(this.userRoles.entries()).find(
      ([_, ur]) => ur.userId === userId && ur.roleId === roleId
    );
    
    if (userRole) {
      return this.userRoles.delete(userRole[0]);
    }
    return false;
  }

  async userHasPermission(userId: string, permissionName: string): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    return userPermissions.some(permission => permission.name === permissionName);
  }

  // Instructor Profile Request Methods
  async createInstructorProfileRequest(insertRequest: InsertInstructorProfileRequest): Promise<InstructorProfileRequest> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
    
    const request: InstructorProfileRequest = {
      instructorId: insertRequest.instructorId || null, // 🔒 SECURITY: null 정규화
      requestedBy: insertRequest.requestedBy,
      requestType: insertRequest.requestType,
      requestedDataJson: insertRequest.requestedDataJson,
      currentDataJson: insertRequest.currentDataJson || null, // 🔒 SECURITY: null 정규화
      id,
      status: "pending", // 🔒 SECURITY: 강제로 pending 상태 설정 - 클라이언트 조작 불가
      createdAt,
      updatedAt,
      reviewedBy: null,
      reviewedAt: null,
      rejectionReason: null,
    };
    
    this.instructorProfileRequests.set(id, request);
    return request;
  }

  async getAllInstructorProfileRequests(): Promise<InstructorProfileRequest[]> {
    return Array.from(this.instructorProfileRequests.values());
  }

  async getPendingInstructorProfileRequests(): Promise<InstructorProfileRequest[]> {
    return Array.from(this.instructorProfileRequests.values())
      .filter(request => request.status === "pending");
  }

  async getInstructorProfileRequestById(id: string): Promise<InstructorProfileRequest | undefined> {
    return this.instructorProfileRequests.get(id);
  }

  async getInstructorProfileRequestsByUser(userId: string): Promise<InstructorProfileRequest[]> {
    return Array.from(this.instructorProfileRequests.values())
      .filter(request => request.requestedBy === userId);
  }

  async getInstructorProfileRequestsByInstructor(instructorId: string): Promise<InstructorProfileRequest[]> {
    return Array.from(this.instructorProfileRequests.values())
      .filter(request => request.instructorId === instructorId);
  }

  async updateInstructorProfileRequestStatus(
    id: string, 
    status: "approved" | "rejected", 
    reviewedBy: string, 
    rejectionReason?: string
  ): Promise<InstructorProfileRequest | null> {
    const request = this.instructorProfileRequests.get(id);
    if (!request) {
      return null;
    }

    const updatedRequest: InstructorProfileRequest = {
      ...request,
      status,
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rejectionReason: rejectionReason || null,
    };

    this.instructorProfileRequests.set(id, updatedRequest);
    return updatedRequest;
  }

  async deleteInstructorProfileRequest(id: string): Promise<boolean> {
    return this.instructorProfileRequests.delete(id);
  }

  // 🔗 User-Instructor Relationship Methods
  async getUserInstructors(userId: string): Promise<Instructor[]> {
    return Array.from(this.instructors.values())
      .filter(instructor => instructor.userId === userId);
  }

  async getInstructorsByUser(userId: string, category?: string): Promise<Instructor[]> {
    let userInstructors = Array.from(this.instructors.values())
      .filter(instructor => instructor.userId === userId);
    
    if (category) {
      userInstructors = userInstructors.filter(instructor => instructor.category === category);
    }
    
    return userInstructors;
  }

  async getUserInstructorInCategory(userId: string, category: string): Promise<Instructor | undefined> {
    return Array.from(this.instructors.values())
      .find(instructor => instructor.userId === userId && instructor.category === category);
  }
}

// PostgreSQL-based storage implementation using Drizzle ORM
export class DatabaseStorage implements IStorage {
  public sessionStore: session.Store;

  constructor() {
    const MemoryStore = createMemoryStore(session);
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // 24 hours
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  // Category methods
  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async getActiveCategories(): Promise<Category[]> {
    return await db.select()
      .from(categories)
      .where(eq(categories.isActive, "true"))
      .orderBy(asc(categories.name));
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    const [category] = await db.select()
      .from(categories)
      .where(eq(categories.name, name))
      .limit(1);
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | null> {
    const [updatedCategory] = await db.update(categories)
      .set(category)
      .where(eq(categories.id, id))
      .returning();
    return updatedCategory || null;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return result.rowCount > 0;
  }

  async getCategoryReferenceCount(categoryName: string): Promise<number> {
    const [result] = await db.select({ count: count() })
      .from(instructors)
      .where(eq(instructors.category, categoryName));
    return result.count;
  }

  async getAllCategoryReferenceCounts(): Promise<Array<{ categoryName: string; count: number }>> {
    const result = await db.select({
      categoryName: instructors.category,
      count: count()
    })
    .from(instructors)
    .groupBy(instructors.category);
    return result;
  }

  async isCategoryReferencedByInstructors(categoryName: string): Promise<boolean> {
    const count = await this.getCategoryReferenceCount(categoryName);
    return count > 0;
  }

  async updateCategoryNameCascade(oldCategoryName: string, newCategoryName: string): Promise<number> {
    const result = await db.update(instructors)
      .set({ category: newCategoryName })
      .where(eq(instructors.category, oldCategoryName));
    return result.rowCount;
  }

  // Instructor methods
  async getAllInstructors(): Promise<Instructor[]> {
    return await db.select().from(instructors).orderBy(asc(instructors.name));
  }

  async getInstructorsByCategory(category: string): Promise<Instructor[]> {
    return await db.select()
      .from(instructors)
      .where(eq(instructors.category, category))
      .orderBy(asc(instructors.name));
  }

  async getInstructorById(id: string): Promise<Instructor | undefined> {
    const [instructor] = await db.select()
      .from(instructors)
      .where(eq(instructors.id, id))
      .limit(1);
    return instructor;
  }

  async createInstructor(instructor: InsertInstructor): Promise<Instructor> {
    const [newInstructor] = await db.insert(instructors).values(instructor).returning();
    return newInstructor;
  }

  async updateInstructor(id: string, instructor: Partial<InsertInstructor>): Promise<Instructor | null> {
    const [updatedInstructor] = await db.update(instructors)
      .set(instructor)
      .where(eq(instructors.id, id))
      .returning();
    return updatedInstructor || null;
  }

  async deleteInstructor(id: string): Promise<boolean> {
    const result = await db.delete(instructors).where(eq(instructors.id, id));
    return result.rowCount > 0;
  }

  // User-Instructor relationship methods
  async getUserInstructors(userId: string): Promise<Instructor[]> {
    return await db.select()
      .from(instructors)
      .where(eq(instructors.userId, userId))
      .orderBy(asc(instructors.name));
  }

  async getInstructorsByUser(userId: string, category?: string): Promise<Instructor[]> {
    let query = db.select().from(instructors).where(eq(instructors.userId, userId));
    
    if (category) {
      query = query.where(and(eq(instructors.userId, userId), eq(instructors.category, category)));
    }
    
    return await query.orderBy(asc(instructors.name));
  }

  async getUserInstructorInCategory(userId: string, category: string): Promise<Instructor | undefined> {
    const [instructor] = await db.select()
      .from(instructors)
      .where(and(eq(instructors.userId, userId), eq(instructors.category, category)))
      .limit(1);
    return instructor;
  }

  // Inquiry methods
  async createInquiry(inquiry: InsertInquiry): Promise<Inquiry> {
    const [newInquiry] = await db.insert(inquiries).values(inquiry).returning();
    return newInquiry;
  }

  async getAllInquiries(): Promise<Inquiry[]> {
    return await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
  }

  async getInquiryById(id: string): Promise<Inquiry | undefined> {
    const [inquiry] = await db.select()
      .from(inquiries)
      .where(eq(inquiries.id, id))
      .limit(1);
    return inquiry;
  }

  // Program methods
  async getAllPrograms(): Promise<Program[]> {
    return await db.select().from(programs).orderBy(asc(programs.title));
  }

  async getProgramsByCategory(category: string): Promise<Program[]> {
    return await db.select()
      .from(programs)
      .where(eq(programs.category, category))
      .orderBy(asc(programs.title));
  }

  async getProgramById(id: string): Promise<Program | undefined> {
    const [program] = await db.select()
      .from(programs)
      .where(eq(programs.id, id))
      .limit(1);
    return program;
  }

  async createProgram(program: InsertProgram): Promise<Program> {
    const [newProgram] = await db.insert(programs).values(program).returning();
    return newProgram;
  }

  // Testimonial methods
  async getAllTestimonials(): Promise<Testimonial[]> {
    return await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
  }

  async getFeaturedTestimonials(): Promise<Testimonial[]> {
    return await db.select()
      .from(testimonials)
      .where(eq(testimonials.isFeatured, "true"))
      .orderBy(desc(testimonials.createdAt));
  }

  async getTestimonialsByProgramId(programId: string): Promise<Testimonial[]> {
    return await db.select()
      .from(testimonials)
      .where(eq(testimonials.programId, programId))
      .orderBy(desc(testimonials.createdAt));
  }

  async getTestimonialsByInstructorId(instructorId: string): Promise<Testimonial[]> {
    return await db.select()
      .from(testimonials)
      .where(eq(testimonials.instructorId, instructorId))
      .orderBy(desc(testimonials.createdAt));
  }

  async createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial> {
    const [newTestimonial] = await db.insert(testimonials).values(testimonial).returning();
    return newTestimonial;
  }

  // Notice methods
  async getAllNotices(): Promise<Notice[]> {
    return await db.select().from(notices).orderBy(desc(notices.createdAt));
  }

  async getPublishedNotices(): Promise<Notice[]> {
    return await db.select()
      .from(notices)
      .where(eq(notices.isPublished, "true"))
      .orderBy(desc(notices.createdAt));
  }

  async getImportantNotices(): Promise<Notice[]> {
    return await db.select()
      .from(notices)
      .where(and(eq(notices.isPublished, "true"), eq(notices.isImportant, "true")))
      .orderBy(desc(notices.createdAt));
  }

  async getNoticesByCategory(category: string): Promise<Notice[]> {
    return await db.select()
      .from(notices)
      .where(and(eq(notices.isPublished, "true"), eq(notices.category, category)))
      .orderBy(desc(notices.createdAt));
  }

  async getNoticeById(id: string): Promise<Notice | undefined> {
    const [notice] = await db.select()
      .from(notices)
      .where(eq(notices.id, id))
      .limit(1);
    return notice;
  }

  async createNotice(notice: InsertNotice): Promise<Notice> {
    const [newNotice] = await db.insert(notices).values(notice).returning();
    return newNotice;
  }

  // RBAC methods will be implemented in the next step...
  // Placeholder implementations to satisfy interface requirements
  async getAllRoles(): Promise<Role[]> {
    return await db.select().from(roles).orderBy(asc(roles.name));
  }

  async getActiveRoles(): Promise<Role[]> {
    return await db.select()
      .from(roles)
      .where(eq(roles.isActive, "true"))
      .orderBy(asc(roles.name));
  }

  async getRoleById(id: string): Promise<Role | undefined> {
    const [role] = await db.select()
      .from(roles)
      .where(eq(roles.id, id))
      .limit(1);
    return role;
  }

  async getRoleByName(name: string): Promise<Role | undefined> {
    const [role] = await db.select()
      .from(roles)
      .where(eq(roles.name, name))
      .limit(1);
    return role;
  }

  async createRole(role: InsertRole): Promise<Role> {
    const [newRole] = await db.insert(roles).values(role).returning();
    return newRole;
  }

  async updateRole(id: string, role: Partial<InsertRole>): Promise<Role | null> {
    const [updatedRole] = await db.update(roles)
      .set(role)
      .where(eq(roles.id, id))
      .returning();
    return updatedRole || null;
  }

  async deleteRole(id: string): Promise<boolean> {
    const result = await db.delete(roles).where(eq(roles.id, id));
    return result.rowCount > 0;
  }

  async getAllPermissions(): Promise<Permission[]> {
    return await db.select().from(permissions).orderBy(asc(permissions.name));
  }

  async getActivePermissions(): Promise<Permission[]> {
    return await db.select()
      .from(permissions)
      .where(eq(permissions.isActive, "true"))
      .orderBy(asc(permissions.name));
  }

  async getPermissionById(id: string): Promise<Permission | undefined> {
    const [permission] = await db.select()
      .from(permissions)
      .where(eq(permissions.id, id))
      .limit(1);
    return permission;
  }

  async getPermissionsByCategory(category: string): Promise<Permission[]> {
    return await db.select()
      .from(permissions)
      .where(eq(permissions.category, category))
      .orderBy(asc(permissions.name));
  }

  async createPermission(permission: InsertPermission): Promise<Permission> {
    const [newPermission] = await db.insert(permissions).values(permission).returning();
    return newPermission;
  }

  async updatePermission(id: string, permission: Partial<InsertPermission>): Promise<Permission | null> {
    const [updatedPermission] = await db.update(permissions)
      .set(permission)
      .where(eq(permissions.id, id))
      .returning();
    return updatedPermission || null;
  }

  async deletePermission(id: string): Promise<boolean> {
    const result = await db.delete(permissions).where(eq(permissions.id, id));
    return result.rowCount > 0;
  }

  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const result = await db.select({
      id: permissions.id,
      name: permissions.name,
      displayName: permissions.displayName,
      description: permissions.description,
      category: permissions.category,
      isActive: permissions.isActive,
      createdAt: permissions.createdAt,
    })
    .from(permissions)
    .innerJoin(rolePermissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(rolePermissions.roleId, roleId))
    .orderBy(asc(permissions.name));
    return result;
  }

  async assignPermissionToRole(rolePermission: InsertRolePermission): Promise<RolePermission> {
    const [newRolePermission] = await db.insert(rolePermissions).values(rolePermission).returning();
    return newRolePermission;
  }

  async removePermissionFromRole(roleId: string, permissionId: string): Promise<boolean> {
    const result = await db.delete(rolePermissions)
      .where(and(eq(rolePermissions.roleId, roleId), eq(rolePermissions.permissionId, permissionId)));
    return result.rowCount > 0;
  }

  async getUserRoles(userId: string): Promise<Role[]> {
    const result = await db.select({
      id: roles.id,
      name: roles.name,
      displayName: roles.displayName,
      description: roles.description,
      isActive: roles.isActive,
      createdAt: roles.createdAt,
    })
    .from(roles)
    .innerJoin(userRoles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, userId))
    .orderBy(asc(roles.name));
    return result;
  }

  async getUserPermissions(userId: string): Promise<Permission[]> {
    const result = await db.select({
      id: permissions.id,
      name: permissions.name,
      displayName: permissions.displayName,
      description: permissions.description,
      category: permissions.category,
      isActive: permissions.isActive,
      createdAt: permissions.createdAt,
    })
    .from(permissions)
    .innerJoin(rolePermissions, eq(permissions.id, rolePermissions.permissionId))
    .innerJoin(userRoles, eq(rolePermissions.roleId, userRoles.roleId))
    .where(eq(userRoles.userId, userId))
    .orderBy(asc(permissions.name));
    return result;
  }

  async assignRoleToUser(userRole: InsertUserRole): Promise<UserRole> {
    const [newUserRole] = await db.insert(userRoles).values(userRole).returning();
    return newUserRole;
  }

  async removeRoleFromUser(userId: string, roleId: string): Promise<boolean> {
    const result = await db.delete(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)));
    return result.rowCount > 0;
  }

  async userHasPermission(userId: string, permissionName: string): Promise<boolean> {
    const [result] = await db.select({ count: count() })
      .from(permissions)
      .innerJoin(rolePermissions, eq(permissions.id, rolePermissions.permissionId))
      .innerJoin(userRoles, eq(rolePermissions.roleId, userRoles.roleId))
      .where(and(eq(userRoles.userId, userId), eq(permissions.name, permissionName)))
      .limit(1);
    return result.count > 0;
  }

  // Instructor Profile Request methods
  async createInstructorProfileRequest(request: InsertInstructorProfileRequest): Promise<InstructorProfileRequest> {
    const [newRequest] = await db.insert(instructorProfileRequests).values(request).returning();
    return newRequest;
  }

  async getAllInstructorProfileRequests(): Promise<InstructorProfileRequest[]> {
    return await db.select().from(instructorProfileRequests).orderBy(desc(instructorProfileRequests.createdAt));
  }

  async getPendingInstructorProfileRequests(): Promise<InstructorProfileRequest[]> {
    return await db.select()
      .from(instructorProfileRequests)
      .where(eq(instructorProfileRequests.status, "pending"))
      .orderBy(desc(instructorProfileRequests.createdAt));
  }

  async getInstructorProfileRequestById(id: string): Promise<InstructorProfileRequest | undefined> {
    const [request] = await db.select()
      .from(instructorProfileRequests)
      .where(eq(instructorProfileRequests.id, id))
      .limit(1);
    return request;
  }

  async getInstructorProfileRequestsByUser(userId: string): Promise<InstructorProfileRequest[]> {
    return await db.select()
      .from(instructorProfileRequests)
      .where(eq(instructorProfileRequests.requestedBy, userId))
      .orderBy(desc(instructorProfileRequests.createdAt));
  }

  async getInstructorProfileRequestsByInstructor(instructorId: string): Promise<InstructorProfileRequest[]> {
    return await db.select()
      .from(instructorProfileRequests)
      .where(eq(instructorProfileRequests.instructorId, instructorId))
      .orderBy(desc(instructorProfileRequests.createdAt));
  }

  async updateInstructorProfileRequestStatus(
    id: string, 
    status: "approved" | "rejected", 
    reviewedBy: string, 
    rejectionReason?: string
  ): Promise<InstructorProfileRequest | null> {
    const updateData: any = {
      status,
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    if (rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }
    
    const [updatedRequest] = await db.update(instructorProfileRequests)
      .set(updateData)
      .where(eq(instructorProfileRequests.id, id))
      .returning();
    return updatedRequest || null;
  }

  async deleteInstructorProfileRequest(id: string): Promise<boolean> {
    const result = await db.delete(instructorProfileRequests).where(eq(instructorProfileRequests.id, id));
    return result.rowCount > 0;
  }

  // Upload Batch methods - placeholder implementations
  async stageBulkInstructors(instructors: InsertInstructor[], fileName: string, admin?: string): Promise<{
    changesetId: string;
    summary: { total: number; success: number; failed: number; duplicates: number; missingCategories: number };
    errors: Array<{ line: number; name: string; status: string; message: string }>;
    missingCategories?: Array<{ category: string; instructors: Array<{ line: number; name: string }> }>;
  }> {
    // For now, return a basic implementation - will be enhanced later
    const changesetId = randomUUID();
    return {
      changesetId,
      summary: { total: instructors.length, success: 0, failed: 0, duplicates: 0, missingCategories: 0 },
      errors: []
    };
  }

  async commitBulkInstructors(changesetId: string): Promise<{ batchId: string }> {
    return { batchId: randomUUID() };
  }

  async rollbackBulkInstructors(changesetId: string): Promise<void> {
    // No-op for now
  }

  async listUploadBatches(): Promise<UploadBatch[]> {
    return await db.select().from(uploadBatches).orderBy(desc(uploadBatches.createdAt));
  }

  async restoreUploadBatch(batchId: string): Promise<void> {
    // No-op for now - complex implementation needed
  }

  async createUploadBatch(batch: InsertUploadBatch): Promise<UploadBatch> {
    const [newBatch] = await db.insert(uploadBatches).values(batch).returning();
    return newBatch;
  }
}

export const storage = new DatabaseStorage();
