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
import { ObjectStorageService, ObjectNotFoundError } from "../objectStorage";
import { ObjectPermission } from "../objectAcl";

// 🔒 외부 이미지 URL 보안 검증 함수
function validateExternalImageUrl(url: string): { isValid: boolean; error?: string } {
  try {
    const parsedUrl = new URL(url);
    
    // HTTPS 프로토콜만 허용
    if (parsedUrl.protocol !== 'https:') {
      return { isValid: false, error: "HTTPS 프로토콜만 허용됩니다." };
    }
    
    // 허용된 도메인 패턴 확인 (선택적)
    const allowedDomains = [
      'imgur.com', 'i.imgur.com',
      'cloudinary.com', 'res.cloudinary.com',
      'amazonaws.com', 's3.amazonaws.com',
      'googleusercontent.com',
      'unsplash.com', 'images.unsplash.com'
    ];
    
    const hostname = parsedUrl.hostname.toLowerCase();
    const isAllowedDomain = allowedDomains.some(domain => 
      hostname === domain || hostname.endsWith('.' + domain)
    );
    
    if (!isAllowedDomain) {
      console.warn(`External URL from unverified domain: ${hostname}`);
    }
    
    return { isValid: true };
  } catch (error) {
    return { isValid: false, error: "유효하지 않은 URL 형식입니다." };
  }
}

// 📄 업로드된 파일 서버측 검증 함수
async function validateUploadedFile(objectPath: string, objectStorageService: ObjectStorageService): Promise<void> {
  try {
    // Object Storage에서 파일 정보 조회
    const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
    const [metadata] = await objectFile.getMetadata();
    
    // 파일 크기 검증 (5MB 제한)
    const maxSize = 5 * 1024 * 1024; // 5MB
    const fileSize = typeof metadata.size === 'string' ? parseInt(metadata.size) : metadata.size;
    if (fileSize && fileSize > maxSize) {
      throw new Error("파일 검증 실패: 파일 크기가 5MB를 초과합니다.");
    }
    
    // 파일 타입 검증
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (metadata.contentType && !allowedTypes.includes(metadata.contentType)) {
      throw new Error("파일 검증 실패: 지원되지 않는 파일 형식입니다.");
    }
    
  } catch (error: any) {
    if (error instanceof ObjectNotFoundError) {
      throw new Error("파일 검증 실패: 업로드된 파일을 찾을 수 없습니다.");
    }
    throw error;
  }
}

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

// 🖼️ 강사 프로필 이미지 업로드 관련 API

/**
 * POST /api/me/profile-image/upload-url
 * 강사 프로필 이미지 업로드를 위한 Presigned URL 생성
 */
router.post("/me/profile-image/upload-url", requireAuth, requireInstructor, async (req, res) => {
  try {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    
    res.json({ uploadURL });
  } catch (error) {
    console.error("Profile image upload URL generation error:", error);
    res.status(500).json({ 
      message: "업로드 URL 생성 중 오류가 발생했습니다.",
      code: "UPLOAD_URL_ERROR" 
    });
  }
});

/**
 * PUT /api/me/profile-image
 * 업로드된 프로필 이미지 경로 저장 및 ACL 설정
 */
router.put("/me/profile-image", requireAuth, requireInstructor, async (req, res) => {
  try {
    const { imageUrl, instructorId, isExternalUrl = false } = req.body;
    
    if (!imageUrl || !instructorId) {
      return res.status(400).json({ 
        message: "이미지 URL과 강사 ID가 필요합니다.",
        code: "MISSING_PARAMETERS" 
      });
    }

    // 🔒 외부 URL 보안 검증
    if (isExternalUrl) {
      const urlValidationResult = validateExternalImageUrl(imageUrl);
      if (!urlValidationResult.isValid) {
        return res.status(400).json({ 
          message: urlValidationResult.error,
          code: "INVALID_EXTERNAL_URL" 
        });
      }
    }

    // 강사 프로필 소유권 확인
    const instructors = await storage.getAllInstructors();
    const instructor = instructors.find(inst => inst.id === instructorId);
    if (!instructor || instructor.userId !== req.user!.id) {
      return res.status(403).json({ 
        message: "해당 강사 프로필에 대한 권한이 없습니다.",
        code: "FORBIDDEN" 
      });
    }

    const objectStorageService = new ObjectStorageService();
    let objectPath: string;
    
    if (isExternalUrl) {
      // 외부 URL의 경우 ACL 정책 없이 직접 저장
      objectPath = imageUrl;
    } else {
      // 업로드된 파일의 경우 ACL 정책 설정 (공개 읽기 권한)
      objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        imageUrl,
        {
          owner: req.user!.id,
          visibility: "public" // 프로필 이미지는 공개
        }
      );

      // 🔒 서버측 파일 검증 (업로드된 파일만)
      await validateUploadedFile(objectPath, objectStorageService);
    }

    // 강사 프로필 이미지 URL 업데이트
    await storage.updateInstructor(instructorId, { imageUrl: objectPath });

    res.json({ 
      objectPath,
      message: "프로필 이미지가 성공적으로 업로드되었습니다." 
    });
    
  } catch (error: any) {
    console.error("Profile image update error:", error);
    
    // 환경변수 누락 오류 처리
    if (error.message?.includes('not set')) {
      return res.status(500).json({ 
        message: "Object Storage 설정이 필요합니다. 관리자에게 문의하세요.",
        code: "STORAGE_CONFIG_ERROR" 
      });
    }
    
    // 파일 검증 오류 처리
    if (error.message?.includes('파일 검증')) {
      return res.status(400).json({ 
        message: error.message,
        code: "FILE_VALIDATION_ERROR" 
      });
    }
    
    res.status(500).json({ 
      message: "프로필 이미지 업데이트 중 오류가 발생했습니다.",
      code: "UPDATE_ERROR" 
    });
  }
});

/**
 * GET /objects/*
 * 업로드된 프로필 이미지 제공 (공개 접근)
 */
router.get("/objects/:objectPath(*)", async (req, res) => {
  try {
    const objectStorageService = new ObjectStorageService();
    const objectFile = await objectStorageService.getObjectEntityFile(`/objects/${req.params.objectPath}`);
    
    // ACL 확인 (공개 이미지는 인증 없이 접근 가능)
    const canAccess = await objectStorageService.canAccessObjectEntity({
      objectFile,
      requestedPermission: ObjectPermission.READ
    });
    
    if (!canAccess) {
      return res.status(403).json({ 
        message: "이미지 접근 권한이 없습니다.",
        code: "FORBIDDEN" 
      });
    }
    
    await objectStorageService.downloadObject(objectFile, res);
    
  } catch (error) {
    console.error("Object download error:", error);
    if (error instanceof ObjectNotFoundError) {
      return res.status(404).json({ 
        message: "이미지를 찾을 수 없습니다.",
        code: "IMAGE_NOT_FOUND" 
      });
    }
    res.status(500).json({ 
      message: "이미지 로드 중 오류가 발생했습니다.",
      code: "DOWNLOAD_ERROR" 
    });
  }
});

export default router;