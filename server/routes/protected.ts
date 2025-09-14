import { Router } from "express";
import { storage } from "../storage";
import { 
  requireAuth, 
  requirePermission, 
  requireOwnership, 
  requireAdmin,
  requireInstructor,
  enforceUserIdFromSession 
} from "../middleware/rbac";
import { insertInstructorSchema, insertInstructorProfileRequestSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

const router = Router();

// 🔗 사용자별 강사 프로필 관리 API

/**
 * GET /api/me/instructors
 * 현재 사용자의 모든 강사 프로필 조회
 */
router.get("/me/instructors", requireAuth, requireInstructor, async (req, res) => {
  try {
    const userInstructors = await storage.getUserInstructors(req.user!.id);
    res.json(userInstructors);
  } catch (error) {
    console.error('Get user instructors error:', error);
    res.status(500).json({ 
      message: "강사 프로필 조회 중 오류가 발생했습니다.",
      code: "FETCH_ERROR" 
    });
  }
});

/**
 * GET /api/me/instructors/:category
 * 현재 사용자의 특정 카테고리 강사 프로필 조회
 */
router.get("/me/instructors/:category", requireAuth, requireInstructor, async (req, res) => {
  try {
    const instructor = await storage.getUserInstructorInCategory(
      req.user!.id, 
      req.params.category
    );
    
    if (!instructor) {
      return res.status(404).json({ 
        message: "해당 카테고리의 강사 프로필을 찾을 수 없습니다.",
        code: "INSTRUCTOR_NOT_FOUND" 
      });
    }

    res.json(instructor);
  } catch (error) {
    console.error('Get user instructor by category error:', error);
    res.status(500).json({ 
      message: "강사 프로필 조회 중 오류가 발생했습니다.",
      code: "FETCH_ERROR" 
    });
  }
});

/**
 * POST /api/me/instructors
 * 🔒 보안 강화: 현재 사용자의 새 강사 프로필 생성 (userId 세션 강제)
 */
router.post("/me/instructors", 
  requireAuth,
  requireInstructor, // 🔒 SECURITY: Instructor role required
  enforceUserIdFromSession, // 🔒 SECURITY: userId를 세션에서 강제 설정
  async (req, res) => {
    try {
      // Zod 검증
      const validation = insertInstructorSchema.safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ 
          message: error.message,
          code: "VALIDATION_ERROR" 
        });
      }

      // 같은 카테고리에 이미 강사 프로필이 있는지 확인
      const existingInstructor = await storage.getUserInstructorInCategory(
        req.user!.id,
        validation.data.category
      );

      if (existingInstructor) {
        return res.status(409).json({ 
          message: "이미 해당 카테고리의 강사 프로필이 존재합니다.",
          code: "INSTRUCTOR_EXISTS" 
        });
      }

      const instructor = await storage.createInstructor(validation.data);
      res.status(201).json(instructor);
    } catch (error) {
      console.error('Create instructor error:', error);
      res.status(500).json({ 
        message: "강사 프로필 생성 중 오류가 발생했습니다.",
        code: "CREATE_ERROR" 
      });
    }
  }
);

/**
 * PUT /api/me/instructors/:id
 * 🔒 소유권 확인: 본인의 강사 프로필만 수정 가능
 */
router.put("/me/instructors/:id",
  requireAuth,
  requireInstructor, // 🔒 SECURITY: Instructor role required
  requireOwnership("instructor"), // 🔒 SECURITY: 소유권 확인
  async (req, res) => {
    try {
      const validation = insertInstructorSchema.partial().safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ 
          message: error.message,
          code: "VALIDATION_ERROR" 
        });
      }

      const instructor = await storage.updateInstructor(req.params.id, validation.data);
      if (!instructor) {
        return res.status(404).json({ 
          message: "강사 프로필을 찾을 수 없습니다.",
          code: "INSTRUCTOR_NOT_FOUND" 
        });
      }

      res.json(instructor);
    } catch (error) {
      console.error('Update instructor error:', error);
      res.status(500).json({ 
        message: "강사 프로필 수정 중 오류가 발생했습니다.",
        code: "UPDATE_ERROR" 
      });
    }
  }
);

// 🔒 강사 프로필 변경 요청 관리 API

/**
 * GET /api/me/instructor-requests
 * 현재 사용자의 강사 프로필 변경 요청들 조회
 */
router.get("/me/instructor-requests", requireAuth, requireInstructor, async (req, res) => {
  try {
    const requests = await storage.getInstructorProfileRequestsByUser(req.user!.id);
    res.json(requests);
  } catch (error) {
    console.error('Get user requests error:', error);
    res.status(500).json({ 
      message: "요청 목록 조회 중 오류가 발생했습니다.",
      code: "FETCH_ERROR" 
    });
  }
});

/**
 * POST /api/me/instructor-requests
 * 🔒 보안 강화: 강사 프로필 변경 요청 생성 (requestedBy 세션 강제)
 */
router.post("/me/instructor-requests",
  requireAuth,
  requireInstructor, // 🔒 SECURITY: Instructor role required
  enforceUserIdFromSession, // 🔒 SECURITY: requestedBy를 세션에서 강제 설정
  async (req, res) => {
    try {
      const validation = insertInstructorProfileRequestSchema.safeParse(req.body);
      if (!validation.success) {
        const error = fromZodError(validation.error);
        return res.status(400).json({ 
          message: error.message,
          code: "VALIDATION_ERROR" 
        });
      }

      const request = await storage.createInstructorProfileRequest(validation.data);
      res.status(201).json(request);
    } catch (error) {
      console.error('Create request error:', error);
      res.status(500).json({ 
        message: "변경 요청 생성 중 오류가 발생했습니다.",
        code: "CREATE_ERROR" 
      });
    }
  }
);

// 🔒 관리자 전용 API (권한 필요)

/**
 * GET /api/admin/instructor-requests/pending
 * 🔒 관리자 권한: 대기 중인 강사 프로필 변경 요청들 조회
 */
router.get("/admin/instructor-requests/pending",
  requireAuth,
  requireAdmin, // 🔒 SECURITY: 관리자 권한 필요
  async (req, res) => {
    try {
      const pendingRequests = await storage.getPendingInstructorProfileRequests();
      res.json(pendingRequests);
    } catch (error) {
      console.error('Get pending requests error:', error);
      res.status(500).json({ 
        message: "대기 중인 요청 조회 중 오류가 발생했습니다.",
        code: "FETCH_ERROR" 
      });
    }
  }
);

/**
 * PUT /api/admin/instructor-requests/:id/approve
 * 🔒 관리자 권한: 강사 프로필 변경 요청 승인
 */
router.put("/admin/instructor-requests/:id/approve",
  requireAuth,
  requireAdmin, // 🔒 SECURITY: 관리자 권한 필요
  async (req, res) => {
    try {
      const request = await storage.updateInstructorProfileRequestStatus(
        req.params.id,
        "approved",
        req.user!.id
      );

      if (!request) {
        return res.status(404).json({ 
          message: "요청을 찾을 수 없습니다.",
          code: "REQUEST_NOT_FOUND" 
        });
      }

      res.json(request);
    } catch (error) {
      console.error('Approve request error:', error);
      res.status(500).json({ 
        message: "요청 승인 중 오류가 발생했습니다.",
        code: "APPROVE_ERROR" 
      });
    }
  }
);

/**
 * PUT /api/admin/instructor-requests/:id/reject
 * 🔒 관리자 권한: 강사 프로필 변경 요청 거부
 */
router.put("/admin/instructor-requests/:id/reject",
  requireAuth,
  requireAdmin, // 🔒 SECURITY: 관리자 권한 필요
  async (req, res) => {
    try {
      const { rejectionReason } = req.body;
      
      if (!rejectionReason || typeof rejectionReason !== 'string') {
        return res.status(400).json({ 
          message: "거부 사유가 필요합니다.",
          code: "REJECTION_REASON_REQUIRED" 
        });
      }

      const request = await storage.updateInstructorProfileRequestStatus(
        req.params.id,
        "rejected",
        req.user!.id,
        rejectionReason
      );

      if (!request) {
        return res.status(404).json({ 
          message: "요청을 찾을 수 없습니다.",
          code: "REQUEST_NOT_FOUND" 
        });
      }

      res.json(request);
    } catch (error) {
      console.error('Reject request error:', error);
      res.status(500).json({ 
        message: "요청 거부 중 오류가 발생했습니다.",
        code: "REJECT_ERROR" 
      });
    }
  }
);

export default router;