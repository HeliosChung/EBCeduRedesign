import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description"),
  icon: text("icon"), // Icon name for UI
  color: text("color"), // Color class for UI
  isActive: text("is_active", { enum: ["true", "false"] }).notNull().default("true"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const instructors = pgTable("instructors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // 🔗 강사-사용자 연결 (nullable for existing data compatibility)
  name: text("name").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(), // Reference to categories.name
  imageUrl: text("image_url").notNull(),
  experience: text("experience").array().notNull(),
  skills: text("skills").array().notNull(),
  education: text("education").array().notNull().default(sql`'{}'`),
  teachingHistory: text("teaching_history").array().notNull().default(sql`'{}'`),
  publications: text("publications").array().notNull().default(sql`'{}'`),
  papers: text("papers").array().notNull().default(sql`'{}'`),
  biography: text("biography"),
  specializations: text("specializations").array().notNull().default(sql`'{}'`),
});

export const inquiries = pgTable("inquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  instructorId: varchar("instructor_id").references(() => instructors.id),
  inquiryType: text("inquiry_type", { enum: ["general", "consultation", "reservation"] }).notNull(),
  status: text("status", { enum: ["pending", "responded", "closed"] }).notNull().default("pending"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const programs = pgTable("programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  category: text("category").notNull(), // Reference to categories.name
  description: text("description").notNull(),
  duration: text("duration").notNull(),
  level: text("level", { enum: ["Beginner", "Intermediate", "Advanced"] }).notNull(),
  price: text("price").notNull(),
  features: text("features").array().notNull(),
  curriculum: text("curriculum").array().notNull(),
  imageUrl: text("image_url").notNull(),
  instructorId: varchar("instructor_id").references(() => instructors.id),
  isPopular: text("is_popular", { enum: ["true", "false"] }).notNull().default("false"),
});

export const testimonials = pgTable("testimonials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  position: text("position").notNull(),
  company: text("company"),
  content: text("content").notNull(),
  rating: text("rating", { enum: ["1", "2", "3", "4", "5"] }).notNull(),
  imageUrl: text("image_url"),
  programId: varchar("program_id").references(() => programs.id),
  instructorId: varchar("instructor_id").references(() => instructors.id),
  isFeatured: text("is_featured", { enum: ["true", "false"] }).notNull().default("false"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const notices = pgTable("notices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category", { enum: ["general", "course", "event", "system"] }).notNull(),
  isImportant: text("is_important", { enum: ["true", "false"] }).notNull().default("false"),
  isPublished: text("is_published", { enum: ["true", "false"] }).notNull().default("true"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
});

export const uploadBatches = pgTable("upload_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  fileName: text("file_name").notNull(),
  admin: text("admin"), // optional admin identifier
  status: text("status", { enum: ["pending", "committed", "rolled_back"] }).notNull().default("pending"),
  summaryJson: text("summary_json").notNull(), // JSON string with {total, success, failed, duplicates}
  errorDetailsJson: text("error_details_json"), // JSON string with error details
  insertedIdsJson: text("inserted_ids_json"), // JSON string with array of inserted IDs
  beforeSnapshotJson: text("before_snapshot_json"), // JSON string with snapshot before upload
  checksum: text("checksum"), // file checksum for verification
});

// RBAC 시스템을 위한 테이블들
export const roles = pgTable("roles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description"),
  isActive: text("is_active", { enum: ["true", "false"] }).notNull().default("true"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const permissions = pgTable("permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 권한 카테고리 (예: 'instructor', 'upload', 'statistics', 'admin')
  isActive: text("is_active", { enum: ["true", "false"] }).notNull().default("true"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const rolePermissions = pgTable("role_permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roleId: varchar("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
  permissionId: varchar("permission_id").notNull().references(() => permissions.id, { onDelete: "cascade" }),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const userRoles = pgTable("user_roles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  roleId: varchar("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
  assignedBy: varchar("assigned_by").references(() => users.id),
  assignedAt: text("assigned_at").notNull().default(sql`(datetime('now'))`),
});

// 강사 프로필 변경 요청 테이블
export const instructorProfileRequests = pgTable("instructor_profile_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  instructorId: varchar("instructor_id").references(() => instructors.id), // nullable - 새 강사 생성 요청의 경우
  requestedBy: varchar("requested_by").notNull().references(() => users.id),
  requestType: text("request_type", { enum: ["create_new", "update_existing"] }).notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  requestedDataJson: text("requested_data_json").notNull(), // JSON string with requested changes
  currentDataJson: text("current_data_json"), // JSON string with current data snapshot (for updates)
  rejectionReason: text("rejection_reason"), // Optional reason for rejection
  reviewedBy: varchar("reviewed_by").references(() => users.id), // Admin who reviewed
  reviewedAt: text("reviewed_at"), // Review timestamp
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertInstructorSchema = createInsertSchema(instructors).omit({
  id: true,
}).extend({
  userId: z.string().optional(), // 🔗 사용자 연결 (선택사항 - 기존 데이터 호환성)
  experience: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  education: z.array(z.string()).default([]),
  teachingHistory: z.array(z.string()).default([]),
  publications: z.array(z.string()).default([]),
  papers: z.array(z.string()).default([]),
  specializations: z.array(z.string()).default([]),
});

export const insertInquirySchema = createInsertSchema(inquiries).omit({
  id: true,
  createdAt: true,
  status: true, // Status must be set server-side only for security
});

export const insertProgramSchema = createInsertSchema(programs).omit({
  id: true,
});

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({
  id: true,
  createdAt: true,
});

export const insertNoticeSchema = createInsertSchema(notices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
});

export const insertUploadBatchSchema = createInsertSchema(uploadBatches).omit({
  id: true,
  createdAt: true,
});

export const insertRoleSchema = createInsertSchema(roles).omit({
  id: true,
  createdAt: true,
});

export const insertPermissionSchema = createInsertSchema(permissions).omit({
  id: true,
  createdAt: true,
});

export const insertRolePermissionSchema = createInsertSchema(rolePermissions).omit({
  id: true,
  createdAt: true,
});

export const insertUserRoleSchema = createInsertSchema(userRoles).omit({
  id: true,
  assignedAt: true,
});

export const insertInstructorProfileRequestSchema = createInsertSchema(instructorProfileRequests).omit({
  id: true,
  status: true, // 🔒 SECURITY: status는 서버에서만 설정 - 클라이언트 조작 방지
  createdAt: true,
  updatedAt: true,
  reviewedBy: true,
  reviewedAt: true,
  rejectionReason: true,
}).extend({
  requestedDataJson: z.string(), // JSON string validation
  currentDataJson: z.string().optional(), // Optional for new instructor requests
}).refine((data) => {
  // 🔒 SECURITY: requestType에 따른 조건부 검증
  if (data.requestType === "update_existing") {
    return data.instructorId != null && data.currentDataJson != null;
  } else if (data.requestType === "create_new") {
    return data.instructorId == null; // 새 강사 생성시 instructorId는 null이어야 함
  }
  return true;
}, {
  message: "Invalid request data for the specified request type",
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertInstructor = z.infer<typeof insertInstructorSchema>;
export type Instructor = typeof instructors.$inferSelect;
export type InsertInquiry = z.infer<typeof insertInquirySchema>;
export type Inquiry = typeof inquiries.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;
export type Program = typeof programs.$inferSelect;
export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type Testimonial = typeof testimonials.$inferSelect;
export type InsertNotice = z.infer<typeof insertNoticeSchema>;
export type Notice = typeof notices.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;
export type InsertUploadBatch = z.infer<typeof insertUploadBatchSchema>;
export type UploadBatch = typeof uploadBatches.$inferSelect;
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = typeof roles.$inferSelect;
export type InsertPermission = z.infer<typeof insertPermissionSchema>;
export type Permission = typeof permissions.$inferSelect;
export type InsertRolePermission = z.infer<typeof insertRolePermissionSchema>;
export type RolePermission = typeof rolePermissions.$inferSelect;
export type InsertUserRole = z.infer<typeof insertUserRoleSchema>;
export type UserRole = typeof userRoles.$inferSelect;
export type InsertInstructorProfileRequest = z.infer<typeof insertInstructorProfileRequestSchema>;
export type InstructorProfileRequest = typeof instructorProfileRequests.$inferSelect;
