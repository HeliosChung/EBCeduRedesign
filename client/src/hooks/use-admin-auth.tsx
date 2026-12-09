import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const LOCAL_ADMIN_SESSION_KEY = "ebc_local_admin_session";

interface AdminAuthContextValue {
  isAdmin: boolean;
  authChecked: boolean;
  adminEmail: string;
  isSupabaseMode: boolean;
  signInWithSupabase: (email: string, password: string) => Promise<void>;
  enterLocalAdminMode: () => void;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function readLocalAdminSession(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    return Boolean(readLocalAdminSession());
  });
  const [adminEmail, setAdminEmail] = useState<string>(() => {
    if (isSupabaseConfigured) return "";
    return readLocalAdminSession() || "";
  });

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthChecked(true);
      return;
    }

    let active = true;
    const verifyUser = async (user: { id: string; email?: string } | null) => {
      if (!active) return;
      if (!user) {
        setIsAdmin(false);
        setAdminEmail("");
        setAuthChecked(true);
        return;
      }
      // Verify membership in admin_users table (RLS enforces self/admin read)
      const { data, error } = await client
        .from("admin_users")
        .select("user_id, role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;
      if (!error && data) {
        setIsAdmin(true);
        setAdminEmail(user.email || "");
      } else {
        setIsAdmin(false);
        setAdminEmail("");
      }
      setAuthChecked(true);
    };

    client.auth.getSession().then(({ data }) => {
      verifyUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      verifyUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithSupabase = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("Supabase 환경변수가 설정되어 있지 않습니다.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    if (data.user) {
      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();
      if (!adminRow) {
        await supabase.auth.signOut();
        throw new Error("운영진 권한(admin_users)이 등록되지 않은 계정입니다.");
      }
      setIsAdmin(true);
      setAdminEmail(data.user.email || email.trim());
    }
  }, []);

  const enterLocalAdminMode = useCallback(() => {
    const email = "admin@ebcedu.local";
    try {
      window.sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, email);
    } catch {
      // ignore
    }
    setIsAdmin(true);
    setAdminEmail(email);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      window.sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setIsAdmin(false);
    setAdminEmail("");
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        isAdmin,
        authChecked,
        adminEmail,
        isSupabaseMode: isSupabaseConfigured,
        signInWithSupabase,
        enterLocalAdminMode,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return ctx;
}
