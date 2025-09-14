// Blueprint reference: javascript_auth_all_persistance
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser, insertUserSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  // 보안: 세션 시크릿이 설정되지 않으면 앱 실행 거부
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable is required for security');
  }

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === 'production', // HTTPS 필수 in production
      httpOnly: true, // XSS 공격 방지
      maxAge: 24 * 60 * 60 * 1000, // 24시간
      sameSite: 'lax', // CSRF 보호
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.password))) {
        return done(null, false);
      } else {
        return done(null, user);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    const user = await storage.getUser(id);
    done(null, user);
  });

  app.post("/api/register", async (req, res, next) => {
    // Zod 검증 추가
    const validation = insertUserSchema.safeParse(req.body);
    if (!validation.success) {
      const error = fromZodError(validation.error);
      return res.status(400).json({ message: error.message });
    }

    // 사용자명/비밀번호 기본 검증
    const { username, password } = validation.data;
    if (username.length < 2 || username.length > 15) {
      return res.status(400).json({ message: "사용자명은 2-15자 사이여야 합니다." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "비밀번호는 최소 6자 이상이어야 합니다." });
    }

    const existingUser = await storage.getUserByUsername(username);
    if (existingUser) {
      return res.status(400).json({ message: "이미 존재하는 사용자명입니다." });
    }

    try {
      const user = await storage.createUser({
        username,
        password: await hashPassword(password),
      });

      req.login(user, async (err) => {
        if (err) return next(err);
        
        try {
          // 사용자 역할 정보 조회
          const userRoles = await storage.getUserRoles(user.id);
          const primaryRole = userRoles.length > 0 ? userRoles[0].name : 'user';
          
          res.status(201).json({ 
            id: user.id, 
            username: user.username,
            role: primaryRole
          }); // 비밀번호 제외, 역할 포함하여 반환
        } catch (error) {
          console.error('Get user roles error on registration:', error);
          // 역할 조회 실패 시에도 기본 사용자 정보는 반환
          res.status(201).json({ 
            id: user.id, 
            username: user.username,
            role: 'user'
          });
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: "회원가입 중 오류가 발생했습니다." });
    }
  });

  app.post("/api/login", async (req, res, next) => {
    // Zod 검증 추가
    const validation = insertUserSchema.pick({ username: true, password: true }).safeParse(req.body);
    if (!validation.success) {
      const error = fromZodError(validation.error);
      return res.status(400).json({ message: error.message });
    }

    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: "사용자명 또는 비밀번호가 올바르지 않습니다." });
      }

      req.login(user, async (err) => {
        if (err) return next(err);
        
        try {
          // 사용자 역할 정보 조회
          const userRoles = await storage.getUserRoles(user.id);
          const primaryRole = userRoles.length > 0 ? userRoles[0].name : 'user';
          
          res.status(200).json({ 
            id: user.id, 
            username: user.username,
            role: primaryRole
          }); // 비밀번호 제외, 역할 포함하여 반환
        } catch (error) {
          console.error('Get user roles error on login:', error);
          // 역할 조회 실패 시에도 기본 사용자 정보는 반환
          res.status(200).json({ 
            id: user.id, 
            username: user.username,
            role: 'user'
          });
        }
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;
    
    try {
      // 사용자 역할 정보 조회
      const userRoles = await storage.getUserRoles(user.id);
      const primaryRole = userRoles.length > 0 ? userRoles[0].name : 'user';
      
      res.json({ 
        id: user.id, 
        username: user.username,
        role: primaryRole
      }); // 비밀번호 제외, 역할 포함하여 반환
    } catch (error) {
      console.error('Get user roles error:', error);
      // 역할 조회 실패 시에도 기본 사용자 정보는 반환
      res.json({ 
        id: user.id, 
        username: user.username,
        role: 'user'
      });
    }
  });
}