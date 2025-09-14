import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { insertInquirySchema, insertInstructorSchema, insertCategorySchema, insertRoleSchema, insertPermissionSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import * as XLSX from 'xlsx';
import { parse } from 'csv-parse';
import type { Readable } from 'stream';
import { setupAuth } from "./auth";
import protectedRoutes from "./routes/protected";
import { requireAuth, requireAdmin } from "./middleware/rbac";

// 파일 업로드 설정
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: uploadStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('이미지 파일만 업로드 가능합니다.'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB 제한
  }
});

// 엑셀/CSV 파일 업로드 설정
const bulkUpload = multer({
  storage: multer.memoryStorage(), // 메모리에 저장하여 직접 파싱
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv' // .csv
    ];
    if (allowedTypes.includes(file.mimetype) || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('엑셀(.xlsx, .xls) 또는 CSV 파일만 업로드 가능합니다.'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB 제한
  }
});

// 파일 파싱 함수들
async function parseExcelFile(buffer: Buffer): Promise<any[]> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(worksheet);
}

async function parseCsvFile(buffer: Buffer): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const results: any[] = [];
    const parser = parse(buffer.toString(), {
      columns: true,
      skip_empty_lines: true,
      delimiter: ','
    });

    parser.on('readable', function() {
      let record;
      while (record = parser.read()) {
        results.push(record);
      }
    });

    parser.on('error', function(err) {
      reject(err);
    });

    parser.on('end', function() {
      resolve(results);
    });
  });
}

// 강사 데이터 검증 및 변환 함수
function validateAndTransformInstructorData(rawData: any, lineNumber: number) {
  const errors: string[] = [];
  
  // 필수 필드 검증
  if (!rawData.name || typeof rawData.name !== 'string' || rawData.name.trim() === '') {
    errors.push(`Line ${lineNumber}: 이름은 필수 항목입니다.`);
  }
  
  if (!rawData.title || typeof rawData.title !== 'string' || rawData.title.trim() === '') {
    errors.push(`Line ${lineNumber}: 직책은 필수 항목입니다.`);
  }
  
  if (!rawData.category || typeof rawData.category !== 'string' || rawData.category.trim() === '') {
    errors.push(`Line ${lineNumber}: 카테고리는 필수 항목입니다.`);
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  // 데이터 변환
  const transformedData = {
    name: rawData.name.trim(),
    title: rawData.title.trim(),
    category: rawData.category.trim(),
    imageUrl: rawData.imageUrl || rawData.image_url || rawData['사진 링크'] || "/api/placeholder/150/150",
    skills: parseArrayField(rawData.skills || rawData['기술 스택'] || rawData['주요 기술'] || ''),
    experience: parseArrayField(rawData.experience || rawData['경력'] || rawData['근무 경험'] || ''),
    education: parseArrayField(rawData.education || rawData['학력'] || rawData['최종 학력'] || ''),
    teachingHistory: parseArrayField(rawData.teachingHistory || rawData.teaching_history || rawData['강의 이력'] || ''),
    publications: parseArrayField(rawData.publications || rawData['저서'] || rawData['출간 도서'] || ''),
    papers: parseArrayField(rawData.papers || rawData['논문'] || rawData['연구 논문'] || ''),
    biography: rawData.biography || rawData['소개'] || rawData['자기소개'] || '',
    specializations: parseArrayField(rawData.specializations || rawData['전문 분야'] || rawData['주요 강의 분야'] || '')
  };

  return { success: true, data: transformedData };
}

function parseArrayField(value: string): string[] {
  if (!value || typeof value !== 'string') return [];
  
  // 여러 구분자로 분리 시도 (쉼표, 세미콜론, 줄바꿈)
  return value
    .split(/[,;\n\r]/)
    .map(item => item.trim())
    .filter(Boolean);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes - /api/register, /api/login, /api/logout, /api/user
  // Blueprint reference: javascript_auth_all_persistance
  setupAuth(app);

  // Get all instructors
  app.get("/api/instructors", async (req, res) => {
    try {
      const instructors = await storage.getAllInstructors();
      res.json(instructors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch instructors" });
    }
  });

  // Get instructors by category
  app.get("/api/instructors/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const instructors = await storage.getInstructorsByCategory(category);
      res.json(instructors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch instructors by category" });
    }
  });

  // Create inquiry
  app.post("/api/inquiries", async (req, res) => {
    try {
      const validation = insertInquirySchema.safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ message: error.message });
      }

      const inquiry = await storage.createInquiry(validation.data);
      res.status(201).json(inquiry);
    } catch (error) {
      res.status(500).json({ message: "Failed to create inquiry" });
    }
  });

  // Removed public inquiry GET endpoints for security - 
  // Personal information should not be publicly accessible

  // Get all programs
  app.get("/api/programs", async (req, res) => {
    try {
      const programs = await storage.getAllPrograms();
      res.json(programs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch programs" });
    }
  });

  // Get programs by category
  app.get("/api/programs/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const programs = await storage.getProgramsByCategory(category);
      res.json(programs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch programs by category" });
    }
  });

  // Get program by id
  app.get("/api/programs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const program = await storage.getProgramById(id);
      if (!program) {
        return res.status(404).json({ message: "Program not found" });
      }
      res.json(program);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch program" });
    }
  });

  // Get all testimonials
  app.get("/api/testimonials", async (req, res) => {
    try {
      const testimonials = await storage.getAllTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch testimonials" });
    }
  });

  // Get featured testimonials
  app.get("/api/testimonials/featured", async (req, res) => {
    try {
      const testimonials = await storage.getFeaturedTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch featured testimonials" });
    }
  });

  // Get testimonials by program id
  app.get("/api/testimonials/program/:programId", async (req, res) => {
    try {
      const { programId } = req.params;
      const testimonials = await storage.getTestimonialsByProgramId(programId);
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch testimonials by program" });
    }
  });

  // Get testimonials by instructor id
  app.get("/api/testimonials/instructor/:instructorId", async (req, res) => {
    try {
      const { instructorId } = req.params;
      const testimonials = await storage.getTestimonialsByInstructorId(instructorId);
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch testimonials by instructor" });
    }
  });

  // Get all published notices
  app.get("/api/notices", async (req, res) => {
    try {
      const notices = await storage.getPublishedNotices();
      res.json(notices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notices" });
    }
  });

  // Get important notices
  app.get("/api/notices/important", async (req, res) => {
    try {
      const notices = await storage.getImportantNotices();
      res.json(notices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch important notices" });
    }
  });

  // Get notices by category
  app.get("/api/notices/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const notices = await storage.getNoticesByCategory(category);
      res.json(notices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notices by category" });
    }
  });

  // Get notice by id
  app.get("/api/notices/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const notice = await storage.getNoticeById(id);
      if (!notice) {
        return res.status(404).json({ message: "Notice not found" });
      }
      res.json(notice);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notice" });
    }
  });

  // 관리자 전용 API
  // 관리자 전용 강사 목록 조회 API
  app.get("/api/admin/instructors", requireAuth, requireAdmin, async (req, res) => {
    try {
      const instructors = await storage.getAllInstructors();
      res.json(instructors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch instructors" });
    }
  });

  // 파일 업로드 API
  app.post("/api/admin/upload", requireAuth, requireAdmin, upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "파일이 업로드되지 않았습니다." });
      }
      
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ url: fileUrl });
    } catch (error) {
      res.status(500).json({ message: "파일 업로드에 실패했습니다." });
    }
  });

  // 강사 추가 API
  app.post("/api/admin/instructors", requireAuth, requireAdmin, async (req, res) => {
    try {
      const validation = insertInstructorSchema.safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ message: error.message });
      }

      const instructor = await storage.createInstructor(validation.data);
      res.status(201).json(instructor);
    } catch (error) {
      res.status(500).json({ message: "강사 추가에 실패했습니다." });
    }
  });

  // 강사 수정 API
  app.put("/api/admin/instructors/:id", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const validation = insertInstructorSchema.partial().safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ message: error.message });
      }

      const instructor = await storage.updateInstructor(id, validation.data);
      if (!instructor) {
        return res.status(404).json({ message: "강사를 찾을 수 없습니다." });
      }

      res.json(instructor);
    } catch (error) {
      res.status(500).json({ message: "강사 수정에 실패했습니다." });
    }
  });

  // 강사 삭제 API
  app.delete("/api/admin/instructors/:id", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteInstructor(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "강사를 찾을 수 없습니다." });
      }

      res.json({ message: "강사가 삭제되었습니다." });
    } catch (error) {
      res.status(500).json({ message: "강사 삭제에 실패했습니다." });
    }
  });

  // 카테고리 조회 API (공용)
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getActiveCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "카테고리 조회에 실패했습니다." });
    }
  });

  // 모든 카테고리 조회 API (관리자용)
  app.get("/api/admin/categories", requireAuth, requireAdmin, async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "카테고리 조회에 실패했습니다." });
    }
  });

  // 카테고리 참조 카운트 조회 API (관리자용)
  app.get("/api/admin/categories/reference-counts", requireAuth, requireAdmin, async (req, res) => {
    try {
      const referenceCounts = await storage.getAllCategoryReferenceCounts();
      res.json(referenceCounts);
    } catch (error) {
      res.status(500).json({ message: "카테고리 참조 카운트 조회에 실패했습니다." });
    }
  });

  // 카테고리 추가 API
  app.post("/api/admin/categories", requireAuth, requireAdmin, async (req, res) => {
    try {
      const validation = insertCategorySchema.safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ message: error.message });
      }

      // 중복 카테고리명 체크
      const existingCategory = await storage.getCategoryByName(validation.data.name);
      if (existingCategory) {
        return res.status(400).json({ message: "이미 존재하는 카테고리명입니다." });
      }

      const category = await storage.createCategory(validation.data);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ message: "카테고리 추가에 실패했습니다." });
    }
  });

  // 카테고리 수정 API
  app.put("/api/admin/categories/:id", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const validation = insertCategorySchema.partial().safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ message: error.message });
      }

      // If name is being updated, check for duplicates
      if (validation.data.name) {
        // Get current category to compare names
        const currentCategories = await storage.getAllCategories();
        const currentCategory = currentCategories.find(cat => cat.id === id);
        
        if (!currentCategory) {
          return res.status(404).json({ message: "카테고리를 찾을 수 없습니다." });
        }

        // Only check for duplicates if the name is actually changing
        if (validation.data.name !== currentCategory.name) {
          const existingCategory = await storage.getCategoryByName(validation.data.name);
          if (existingCategory) {
            return res.status(400).json({ message: "이미 존재하는 카테고리명입니다." });
          }
        }
      }

      const category = await storage.updateCategory(id, validation.data);
      if (!category) {
        return res.status(404).json({ message: "카테고리를 찾을 수 없습니다." });
      }

      res.json(category);
    } catch (error) {
      console.error("Category update error:", error);
      res.status(500).json({ message: "카테고리 수정에 실패했습니다." });
    }
  });

  // 카테고리 삭제 API
  app.delete("/api/admin/categories/:id", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      // 카테고리 존재 여부 확인
      const categories = await storage.getAllCategories();
      const category = categories.find(cat => cat.id === id);
      if (!category) {
        return res.status(404).json({ message: "카테고리를 찾을 수 없습니다." });
      }

      // 참조 무결성 확인 - 해당 카테고리를 사용하는 강사가 있는지 확인
      console.log(`Checking references for category: ${category.name}`);
      const referenceCount = await storage.getCategoryReferenceCount(category.name);
      console.log(`Reference count: ${referenceCount}`);
      const isReferenced = referenceCount > 0;
      console.log(`Is referenced: ${isReferenced}`);
      
      if (isReferenced) {
        console.log(`Blocking deletion of category ${category.name} with ${referenceCount} references`);
        return res.status(409).json({ 
          message: `이 카테고리를 사용하는 강사가 ${referenceCount}명 있어서 삭제할 수 없습니다. 먼저 해당 강사들의 카테고리를 변경해주세요.`,
          referenceCount,
          categoryName: category.name
        });
      }
      
      console.log(`Proceeding with deletion of category ${category.name}`);
      

      const deleted = await storage.deleteCategory(id);
      if (!deleted) {
        return res.status(500).json({ message: "카테고리 삭제에 실패했습니다." });
      }

      res.json({ message: "카테고리가 삭제되었습니다." });
    } catch (error) {
      res.status(500).json({ message: "카테고리 삭제에 실패했습니다." });
    }
  });

  // 강사 정보 일괄 업로드 API (2단계 프로세스 지원)
  app.post("/api/admin/instructors/bulk-upload", requireAuth, requireAdmin, bulkUpload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false,
          message: "파일이 업로드되지 않았습니다.",
          results: []
        });
      }

      const isDryRun = req.query.dryRun === 'true';
      let rawData: any[] = [];

      // 파일 형식에 따른 파싱
      try {
        if (req.file.mimetype.includes('spreadsheet') || req.file.originalname.endsWith('.xlsx') || req.file.originalname.endsWith('.xls')) {
          rawData = await parseExcelFile(req.file.buffer);
        } else if (req.file.mimetype.includes('csv') || req.file.originalname.endsWith('.csv')) {
          rawData = await parseCsvFile(req.file.buffer);
        } else {
          throw new Error('지원하지 않는 파일 형식입니다.');
        }
      } catch (parseError) {
        return res.status(400).json({
          success: false,
          message: "파일 파싱에 실패했습니다: " + (parseError as Error).message,
          results: []
        });
      }

      if (!rawData || rawData.length === 0) {
        return res.status(400).json({
          success: false,
          message: "파일에 유효한 데이터가 없습니다.",
          results: []
        });
      }

      // 데이터 변환
      const instructorsData: any[] = [];
      for (let i = 0; i < rawData.length; i++) {
        const row = rawData[i];
        const validation = validateAndTransformInstructorData(row, i + 2);
        
        if (validation.success && validation.data) {
          instructorsData.push(validation.data);
        }
      }

      if (isDryRun) {
        // Dry run: 검증만 수행하고 트랜잭션 생성
        const stagingResult = await storage.stageBulkInstructors(
          instructorsData, 
          req.file.originalname,
          req.headers['x-admin-user'] as string // Optional admin identifier
        );

        const hasErrors = stagingResult.summary.failed > 0 || stagingResult.summary.duplicates > 0;
        
        res.json({
          success: !hasErrors,
          changesetId: stagingResult.changesetId,
          summary: stagingResult.summary,
          errors: stagingResult.errors,
          requiresConfirmation: hasErrors,
          message: hasErrors 
            ? `총 ${stagingResult.summary.total}개 중 ${stagingResult.summary.success}개 성공 예상, ${stagingResult.summary.failed}개 실패, ${stagingResult.summary.duplicates}개 중복`
            : `총 ${stagingResult.summary.total}개 중 ${stagingResult.summary.success}개 성공 예상`
        });
      } else {
        // Legacy mode: 기존 방식대로 즉시 처리
        const stagingResult = await storage.stageBulkInstructors(
          instructorsData, 
          req.file.originalname
        );

        const hasErrors = stagingResult.summary.failed > 0 || stagingResult.summary.duplicates > 0;
        
        if (!hasErrors) {
          // 오류가 없으면 자동 커밋
          await storage.commitBulkInstructors(stagingResult.changesetId);
          
          res.json({
            success: true,
            message: `총 ${stagingResult.summary.total}개 중 ${stagingResult.summary.success}개 성공, ${stagingResult.summary.failed}개 실패, ${stagingResult.summary.duplicates}개 중복`,
            results: stagingResult.summary
          });
        } else {
          // 오류가 있으면 롤백 옵션 제공
          res.json({
            success: false,
            changesetId: stagingResult.changesetId,
            message: `총 ${stagingResult.summary.total}개 중 ${stagingResult.summary.success}개 성공, ${stagingResult.summary.failed}개 실패, ${stagingResult.summary.duplicates}개 중복`,
            results: stagingResult.summary,
            errors: stagingResult.errors,
            requiresConfirmation: true
          });
        }
      }

    } catch (error) {
      res.status(500).json({
        success: false,
        message: "일괄 업로드 처리 중 오류가 발생했습니다: " + (error as Error).message,
        results: {
          total: 0,
          success: 0,
          failed: 0,
          duplicates: 0,
          details: []
        }
      });
    }
  });

  // 일괄 업로드 커밋 API
  app.post("/api/admin/instructors/bulk-upload/commit", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { changesetId } = req.body;
      
      if (!changesetId) {
        return res.status(400).json({ 
          success: false,
          message: "changesetId가 필요합니다." 
        });
      }

      const result = await storage.commitBulkInstructors(changesetId);
      
      res.json({
        success: true,
        message: "일괄 업로드가 성공적으로 커밋되었습니다.",
        batchId: result.batchId
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: (error as Error).message
      });
    }
  });

  // 일괄 업로드 롤백 API
  app.post("/api/admin/instructors/bulk-upload/rollback", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { changesetId } = req.body;
      
      if (!changesetId) {
        return res.status(400).json({ 
          success: false,
          message: "changesetId가 필요합니다." 
        });
      }

      await storage.rollbackBulkInstructors(changesetId);
      
      res.json({
        success: true,
        message: "일괄 업로드가 성공적으로 롤백되었습니다."
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: (error as Error).message
      });
    }
  });

  // 업로드 이력 조회 API
  app.get("/api/admin/uploads", requireAuth, requireAdmin, async (req, res) => {
    try {
      const uploads = await storage.listUploadBatches();
      res.json(uploads);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "업로드 이력 조회에 실패했습니다: " + (error as Error).message
      });
    }
  });

  // 업로드 배치 복구 API
  app.post("/api/admin/uploads/:id/restore", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      await storage.restoreUploadBatch(id);
      
      res.json({
        success: true,
        message: "이전 상태로 성공적으로 복구되었습니다."
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: (error as Error).message
      });
    }
  });

  // 엑셀/CSV 양식 다운로드 API
  app.get("/api/admin/instructors/template/:format", requireAuth, requireAdmin, (req, res) => {
    try {
      const { format } = req.params;
      
      // 표준화된 양식 데이터 (예시 포함)
      const templateData = [
        {
          name: "김태현",
          title: "시니어 풀스택 개발자",
          category: "IT",
          imageUrl: "https://example.com/profile.jpg",
          experience: "삼성전자 개발팀 5년, 네이버 프론트엔드팀 3년",
          skills: "React, Node.js, TypeScript, AWS",
          education: "서울대학교 컴퓨터공학과 학사, KAIST 전산학과 석사",
          teachingHistory: "코드스테이츠 부트캠프 강사 2년, 패스트캠퍼스 온라인 강의",
          publications: "모던 웹 개발 가이드 (2023), JavaScript 마스터북 (2022)",
          papers: "효율적인 웹 애플리케이션 아키텍처 설계 (한국정보과학회, 2023)",
          biography: "10년 이상의 풀스택 개발 경험을 바탕으로 실무 중심의 교육을 제공합니다.",
          specializations: "웹 애플리케이션 개발, 클라우드 아키텍처, 성능 최적화"
        },
        {
          name: "[필수] 강사 이름",
          title: "[필수] 직책/타이틀",
          category: "[필수] IT, Business, Design 중 선택",
          imageUrl: "[필수] 프로필 이미지 URL",
          experience: "[필수] 주요 경력사항 (쉼표로 구분)",
          skills: "[필수] 전문 기술/스킬 (쉼표로 구분)",
          education: "[선택] 학력 정보 (쉼표로 구분)",
          teachingHistory: "[선택] 강의 이력 (쉼표로 구분)",
          publications: "[선택] 저서/출간물 (쉼표로 구분)",
          papers: "[선택] 논문/연구 (쉼표로 구분)",
          biography: "[선택] 간단한 소개글",
          specializations: "[선택] 전문 분야 (쉼표로 구분)"
        }
      ];

      if (format === 'xlsx') {
        // 엑셀 파일 생성
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(templateData);
        
        // 열 너비 자동 조정
        const columnWidths = [
          { wch: 15 }, // name
          { wch: 25 }, // title
          { wch: 15 }, // category
          { wch: 30 }, // imageUrl
          { wch: 40 }, // experience
          { wch: 30 }, // skills
          { wch: 40 }, // education
          { wch: 40 }, // teachingHistory
          { wch: 40 }, // publications
          { wch: 40 }, // papers
          { wch: 50 }, // biography
          { wch: 30 }  // specializations
        ];
        worksheet['!cols'] = columnWidths;
        
        XLSX.utils.book_append_sheet(workbook, worksheet, '강사정보양식');
        
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Length', String(excelBuffer.length));
        res.setHeader('Cache-Control', 'no-store');
        res.send(excelBuffer);
      } else if (format === 'csv') {
        // CSV 파일 생성
        const worksheet = XLSX.utils.json_to_sheet(templateData);
        const csvContent = XLSX.utils.sheet_to_csv(worksheet);
        
        const csvContentWithBom = '\uFEFF' + csvContent;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Length', String(Buffer.byteLength(csvContentWithBom)));
        res.setHeader('Cache-Control', 'no-store');
        res.send(csvContentWithBom);
      } else {
        res.status(400).json({ success: false, message: "지원하지 않는 파일 형식입니다. (xlsx, csv만 지원)" });
      }
    } catch (error) {
      console.error("Failed to generate template:", error);
      res.status(500).json({ success: false, message: "양식 생성 중 오류가 발생했습니다." });
    }
  });

  // 등록된 모든 강사 데이터를 CSV/XLSX로 다운로드
  app.get('/api/admin/instructors/export/:format', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { format } = req.params;
      
      if (!['csv', 'xlsx'].includes(format)) {
        return res.status(400).json({ 
          success: false, 
          message: "지원하지 않는 파일 형식입니다. (xlsx, csv만 지원)" 
        });
      }

      // 모든 강사 데이터 조회
      const instructors = await storage.getAllInstructors();

      if (instructors.length === 0) {
        return res.status(404).json({
          success: false,
          message: "등록된 강사가 없습니다."
        });
      }

      // 강사 데이터를 플랫한 구조로 변환 (배열 필드는 쉼표로 구분된 문자열로 변환)
      const exportData = instructors.map(instructor => ({
        '강사명': instructor.name,
        '직책': instructor.title,
        '카테고리': instructor.category,
        '프로필이미지URL': instructor.imageUrl,
        '주요경력': instructor.experience?.join(', ') || '',
        '전문기술': instructor.skills?.join(', ') || '',
        '학력정보': instructor.education?.join(', ') || '',
        '강의이력': instructor.teachingHistory?.join(', ') || '',
        '저서출간물': instructor.publications?.join(', ') || '',
        '논문연구': instructor.papers?.join(', ') || '',
        '소개글': instructor.biography || '',
        '전문분야': instructor.specializations?.join(', ') || '',
        '등록ID': instructor.id
      }));

      if (format === 'xlsx') {
        // XLSX 파일 생성
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        
        // 컬럼 너비 조정
        const colWidths = [
          { wch: 12 }, // 강사명
          { wch: 25 }, // 직책
          { wch: 10 }, // 카테고리
          { wch: 30 }, // 프로필이미지URL
          { wch: 40 }, // 주요경력
          { wch: 30 }, // 전문기술
          { wch: 30 }, // 학력정보
          { wch: 30 }, // 강의이력
          { wch: 25 }, // 저서출간물
          { wch: 25 }, // 논문연구
          { wch: 50 }, // 소개글
          { wch: 30 }, // 전문분야
          { wch: 15 }  // 등록ID
        ];
        worksheet['!cols'] = colWidths;
        
        XLSX.utils.book_append_sheet(workbook, worksheet, '등록강사목록');
        
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Length', String(excelBuffer.length));
        res.setHeader('Cache-Control', 'no-store');
        res.send(excelBuffer);
      } else if (format === 'csv') {
        // CSV 파일 생성
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const csvContent = XLSX.utils.sheet_to_csv(worksheet);
        
        const csvContentWithBom = '\uFEFF' + csvContent;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Length', String(Buffer.byteLength(csvContentWithBom)));
        res.setHeader('Cache-Control', 'no-store');
        res.send(csvContentWithBom);
      }
    } catch (error) {
      console.error('Failed to export instructors:', error);
      res.status(500).json({ success: false, message: "강사 데이터 내보내기 중 오류가 발생했습니다." });
    }
  });

  // RBAC API 엔드포인트들
  
  // 역할 관리 API
  app.get('/api/admin/roles', requireAuth, requireAdmin, async (req, res) => {
    try {
      const roles = await storage.getActiveRoles();
      res.json(roles);
    } catch (error) {
      console.error('Failed to get roles:', error);
      res.status(500).json({ success: false, message: "역할 조회 중 오류가 발생했습니다." });
    }
  });

  app.post('/api/admin/roles', requireAuth, requireAdmin, async (req, res) => {
    try {
      const roleData = insertRoleSchema.parse(req.body);
      const role = await storage.createRole(roleData);
      res.json(role);
    } catch (error) {
      console.error('Failed to create role:', error);
      res.status(500).json({ success: false, message: "역할 생성 중 오류가 발생했습니다." });
    }
  });

  app.put('/api/admin/roles/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const roleData = insertRoleSchema.partial().parse(req.body);
      const role = await storage.updateRole(id, roleData);
      if (!role) {
        return res.status(404).json({ success: false, message: "역할을 찾을 수 없습니다." });
      }
      res.json(role);
    } catch (error) {
      console.error('Failed to update role:', error);
      res.status(500).json({ success: false, message: "역할 수정 중 오류가 발생했습니다." });
    }
  });

  app.delete('/api/admin/roles/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteRole(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "역할을 찾을 수 없습니다." });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to delete role:', error);
      res.status(500).json({ success: false, message: "역할 삭제 중 오류가 발생했습니다." });
    }
  });

  // 권한 관리 API
  app.get('/api/admin/permissions', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { category } = req.query;
      let permissions;
      
      if (category && typeof category === 'string') {
        permissions = await storage.getPermissionsByCategory(category);
      } else {
        permissions = await storage.getActivePermissions();
      }
      
      res.json(permissions);
    } catch (error) {
      console.error('Failed to get permissions:', error);
      res.status(500).json({ success: false, message: "권한 조회 중 오류가 발생했습니다." });
    }
  });

  app.post('/api/admin/permissions', requireAuth, requireAdmin, async (req, res) => {
    try {
      const permissionData = insertPermissionSchema.parse(req.body);
      const permission = await storage.createPermission(permissionData);
      res.json(permission);
    } catch (error) {
      console.error('Failed to create permission:', error);
      res.status(500).json({ success: false, message: "권한 생성 중 오류가 발생했습니다." });
    }
  });

  // 역할-권한 매핑 API
  app.get('/api/admin/roles/:roleId/permissions', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { roleId } = req.params;
      const permissions = await storage.getRolePermissions(roleId);
      res.json(permissions);
    } catch (error) {
      console.error('Failed to get role permissions:', error);
      res.status(500).json({ success: false, message: "역할 권한 조회 중 오류가 발생했습니다." });
    }
  });

  app.post('/api/admin/roles/:roleId/permissions', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { roleId } = req.params;
      const { permissionId } = req.body;
      
      const rolePermission = await storage.assignPermissionToRole({
        roleId,
        permissionId
      });
      
      res.json(rolePermission);
    } catch (error) {
      console.error('Failed to assign permission to role:', error);
      res.status(500).json({ success: false, message: "역할 권한 할당 중 오류가 발생했습니다." });
    }
  });

  app.delete('/api/admin/roles/:roleId/permissions/:permissionId', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { roleId, permissionId } = req.params;
      const removed = await storage.removePermissionFromRole(roleId, permissionId);
      
      if (!removed) {
        return res.status(404).json({ success: false, message: "권한 할당을 찾을 수 없습니다." });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to remove permission from role:', error);
      res.status(500).json({ success: false, message: "역할 권한 제거 중 오류가 발생했습니다." });
    }
  });

  // 사용자-역할 매핑 API
  app.get('/api/admin/users/:userId/roles', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const roles = await storage.getUserRoles(userId);
      res.json(roles);
    } catch (error) {
      console.error('Failed to get user roles:', error);
      res.status(500).json({ success: false, message: "사용자 역할 조회 중 오류가 발생했습니다." });
    }
  });

  app.post('/api/admin/users/:userId/roles', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { roleId, assignedBy } = req.body;
      
      const userRole = await storage.assignRoleToUser({
        userId,
        roleId,
        assignedBy: assignedBy || null
      });
      
      res.json(userRole);
    } catch (error) {
      console.error('Failed to assign role to user:', error);
      res.status(500).json({ success: false, message: "사용자 역할 할당 중 오류가 발생했습니다." });
    }
  });

  app.delete('/api/admin/users/:userId/roles/:roleId', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId, roleId } = req.params;
      const removed = await storage.removeRoleFromUser(userId, roleId);
      
      if (!removed) {
        return res.status(404).json({ success: false, message: "역할 할당을 찾을 수 없습니다." });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to remove role from user:', error);
      res.status(500).json({ success: false, message: "사용자 역할 제거 중 오류가 발생했습니다." });
    }
  });

  // 권한 체크 API
  app.get('/api/admin/users/:userId/permissions', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const permissions = await storage.getUserPermissions(userId);
      res.json(permissions);
    } catch (error) {
      console.error('Failed to get user permissions:', error);
      res.status(500).json({ success: false, message: "사용자 권한 조회 중 오류가 발생했습니다." });
    }
  });

  app.get('/api/admin/users/:userId/has-permission/:permissionName', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId, permissionName } = req.params;
      const hasPermission = await storage.userHasPermission(userId, permissionName);
      res.json({ hasPermission });
    } catch (error) {
      console.error('Failed to check user permission:', error);
      res.status(500).json({ success: false, message: "사용자 권한 체크 중 오류가 발생했습니다." });
    }
  });

  // 🔒 Protected Routes: RBAC 미들웨어가 적용된 보호된 라우트
  app.use('/api', protectedRoutes);

  const httpServer = createServer(app);
  return httpServer;
}
