#!/usr/bin/env tsx
import { storage } from "../server/storage";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function fixAdminPassword() {
  console.log("🔧 Fixing admin password with correct hash method...");
  
  try {
    // admin123! 을 scrypt 방식으로 해시
    const adminPassword = "admin123!";
    const correctHash = await hashPassword(adminPassword);
    
    console.log("🔐 Generated correct password hash");
    
    // 새로운 admin 사용자 생성
    console.log("👤 Creating new admin user...")
    const newAdminUser = await storage.createUser({
      username: "admin",
      password: correctHash,
    });
    
    console.log("✅ Admin password fixed successfully!");
    console.log("🔐 Login credentials:");
    console.log("   Username: admin");
    console.log("   Password: admin123!");
    
  } catch (error) {
    console.error("❌ Failed to fix admin password:", error);
    process.exit(1);
  }
}

// Run the script
fixAdminPassword().then(() => {
  console.log("🎉 Password fix completed!");
  process.exit(0);
}).catch((error) => {
  console.error("💥 Script failed:", error);
  process.exit(1);
});