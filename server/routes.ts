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

  const httpServer = createServer(app);
  return httpServer;
}
