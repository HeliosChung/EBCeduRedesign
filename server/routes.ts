import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInquirySchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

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

  const httpServer = createServer(app);
  return httpServer;
}
