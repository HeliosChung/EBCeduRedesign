import { Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import { User } from "@shared/schema";

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/**
 * 🔒 RBAC Middleware: 권한 기반 접근 제어
 * 사용자의 권한을 확인하여 보호된 라우트에 대한 접근을 제어합니다.
 */

// 인증 확인 미들웨어
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ 
      message: "로그인이 필요합니다.",
      code: "AUTHENTICATION_REQUIRED" 
    });
  }
  next();
}

// 권한 확인 미들웨어 팩토리
export function requirePermission(permissionName: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: "로그인이 필요합니다.",
        code: "AUTHENTICATION_REQUIRED" 
      });
    }

    try {
      const hasPermission = await storage.userHasPermission(req.user.id, permissionName);
      
      if (!hasPermission) {
        return res.status(403).json({ 
          message: "이 작업을 수행할 권한이 없습니다.",
          code: "PERMISSION_DENIED",
          required_permission: permissionName 
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ 
        message: "권한 확인 중 오류가 발생했습니다.",
        code: "PERMISSION_CHECK_ERROR" 
      });
    }
  };
}

// 역할 확인 미들웨어 팩토리
export function requireRole(roleName: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: "로그인이 필요합니다.",
        code: "AUTHENTICATION_REQUIRED" 
      });
    }

    try {
      const userRoles = await storage.getUserRoles(req.user.id);
      const hasRole = userRoles.some(role => role.name === roleName);
      
      if (!hasRole) {
        return res.status(403).json({ 
          message: "이 작업을 수행할 권한이 없습니다.",
          code: "ROLE_REQUIRED",
          required_role: roleName 
        });
      }

      next();
    } catch (error) {
      console.error('Role check error:', error);
      return res.status(500).json({ 
        message: "역할 확인 중 오류가 발생했습니다.",
        code: "ROLE_CHECK_ERROR" 
      });
    }
  };
}

// 리소스 소유권 확인 미들웨어 팩토리
export function requireOwnership(resourceType: "instructor" | "instructor_request") {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: "로그인이 필요합니다.",
        code: "AUTHENTICATION_REQUIRED" 
      });
    }

    const resourceId = req.params.id;
    if (!resourceId) {
      return res.status(400).json({ 
        message: "리소스 ID가 필요합니다.",
        code: "RESOURCE_ID_REQUIRED" 
      });
    }

    try {
      let isOwner = false;

      switch (resourceType) {
        case "instructor":
          const instructor = await storage.getInstructorById(resourceId);
          isOwner = instructor?.userId === req.user.id;
          break;
          
        case "instructor_request":
          const request = await storage.getInstructorProfileRequestById(resourceId);
          isOwner = request?.requestedBy === req.user.id;
          break;
      }

      if (!isOwner) {
        return res.status(403).json({ 
          message: "본인의 리소스만 수정할 수 있습니다.",
          code: "OWNERSHIP_REQUIRED" 
        });
      }

      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({ 
        message: "소유권 확인 중 오류가 발생했습니다.",
        code: "OWNERSHIP_CHECK_ERROR" 
      });
    }
  };
}

// 관리자 권한 확인 미들웨어
export const requireAdmin = requireAnyRole(["admin", "super_admin"]);

// 강사 권한 확인 미들웨어
export const requireInstructor = requireRole("instructor");

// 다중 역할 중 하나라도 있으면 허용하는 미들웨어
export function requireAnyRole(roleNames: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: "로그인이 필요합니다.",
        code: "AUTHENTICATION_REQUIRED" 
      });
    }

    try {
      const userRoles = await storage.getUserRoles(req.user.id);
      const hasAnyRole = userRoles.some(role => roleNames.includes(role.name));
      
      if (!hasAnyRole) {
        return res.status(403).json({ 
          message: "이 작업을 수행할 권한이 없습니다.",
          code: "ROLE_REQUIRED",
          required_roles: roleNames 
        });
      }

      next();
    } catch (error) {
      console.error('Multi-role check error:', error);
      return res.status(500).json({ 
        message: "역할 확인 중 오류가 발생했습니다.",
        code: "ROLE_CHECK_ERROR" 
      });
    }
  };
}

// 🔒 SECURITY: userId 세션 강제 설정 미들웨어 (Task 3 보안 문제 해결)
export function enforceUserIdFromSession(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ 
      message: "로그인이 필요합니다.",
      code: "AUTHENTICATION_REQUIRED" 
    });
  }

  // 클라이언트가 제공한 userId를 무시하고 세션의 사용자 ID로 강제 설정
  if (req.body && typeof req.body === 'object') {
    req.body.userId = req.user.id;
    req.body.requestedBy = req.user.id; // For profile requests
  }

  next();
}