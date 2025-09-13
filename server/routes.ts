import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { insertInquirySchema, insertInstructorSchema, insertCategorySchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import * as XLSX from 'xlsx';
import { parse } from 'csv-parse';
import type { Readable } from 'stream';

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
  // 파일 업로드 API
  app.post("/api/admin/upload", upload.single('image'), async (req, res) => {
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
  app.post("/api/admin/instructors", async (req, res) => {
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
  app.put("/api/admin/instructors/:id", async (req, res) => {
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
  app.delete("/api/admin/instructors/:id", async (req, res) => {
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
  app.get("/api/admin/categories", async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "카테고리 조회에 실패했습니다." });
    }
  });

  // 카테고리 추가 API
  app.post("/api/admin/categories", async (req, res) => {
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
  app.put("/api/admin/categories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validation = insertCategorySchema.partial().safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ message: error.message });
      }

      const category = await storage.updateCategory(id, validation.data);
      if (!category) {
        return res.status(404).json({ message: "카테고리를 찾을 수 없습니다." });
      }

      res.json(category);
    } catch (error) {
      res.status(500).json({ message: "카테고리 수정에 실패했습니다." });
    }
  });

  // 카테고리 삭제 API
  app.delete("/api/admin/categories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteCategory(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "카테고리를 찾을 수 없습니다." });
      }

      res.json({ message: "카테고리가 삭제되었습니다." });
    } catch (error) {
      res.status(500).json({ message: "카테고리 삭제에 실패했습니다." });
    }
  });

  // 강사 정보 일괄 업로드 API (2단계 프로세스 지원)
  app.post("/api/admin/instructors/bulk-upload", bulkUpload.single('file'), async (req, res) => {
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
  app.post("/api/admin/instructors/bulk-upload/commit", async (req, res) => {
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
  app.post("/api/admin/instructors/bulk-upload/rollback", async (req, res) => {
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
  app.get("/api/admin/uploads", async (req, res) => {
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
  app.post("/api/admin/uploads/:id/restore", async (req, res) => {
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

  const httpServer = createServer(app);
  return httpServer;
}
