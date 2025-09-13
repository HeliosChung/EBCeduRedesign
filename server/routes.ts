import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { insertInquirySchema, insertInstructorSchema, insertCategorySchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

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

  const httpServer = createServer(app);
  return httpServer;
}
