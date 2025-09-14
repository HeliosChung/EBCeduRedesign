#!/usr/bin/env tsx
import { createServer } from "../server/index";
import { storage } from "../server/storage";
import * as bcrypt from "bcrypt";

async function createTestAdmin() {
  console.log("🔧 Creating test admin account...");
  
  try {
    // 1. RBAC 시드 데이터 로드 (roles, permissions 생성)
    console.log("📋 Loading RBAC seed data...");
    await (storage as any).seedRBAC();
    await (storage as any).assignRolePermissions();
    
    // 2. 테스트용 관리자 계정 생성
    console.log("👤 Creating admin user...");
    const adminUsername = "admin";
    const adminPassword = "admin123!";
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    const adminUser = await storage.createUser({
      username: adminUsername,
      password: hashedPassword,
    });
    
    // 3. super_admin 역할 할당
    console.log("🔑 Assigning admin role...");
    const superAdminRole = await storage.getRoleByName("super_admin");
    if (superAdminRole && adminUser) {
      await storage.assignRoleToUser({
        userId: adminUser.id,
        roleId: superAdminRole.id,
        assignedBy: adminUser.id, // 자기 자신이 할당
      });
    }
    
    console.log("✅ Test admin account created successfully!");
    console.log("🔐 Login credentials:");
    console.log(`   Username: ${adminUsername}`);
    console.log(`   Password: ${adminPassword}`);
    console.log("");
    console.log("🔒 This account has super_admin privileges and can:");
    console.log("   • Manage all instructors");
    console.log("   • Handle file uploads");
    console.log("   • Approve/reject profile requests");
    console.log("   • Manage roles and permissions");
    console.log("   • Access all admin features");
    
  } catch (error) {
    console.error("❌ Failed to create admin account:", error);
    process.exit(1);
  }
}

// Run the script
createTestAdmin().then(() => {
  console.log("🎉 Script completed successfully!");
  process.exit(0);
}).catch((error) => {
  console.error("💥 Script failed:", error);
  process.exit(1);
});