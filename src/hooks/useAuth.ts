import { useEffect, useState } from "react";
import { db } from "@/lib/backendClient";
import { AppRole } from "@/lib/rbac";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  department?: string;
  studentId?: string;
  employeeId?: string;
  program?: string;
  semester?: number;
  avatar?: string;
}

function normalizeUser(raw: Record<string, unknown>): AuthUser {
  const role = (raw.role as AppRole | undefined) ?? "student";

  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? "User"),
    email: String(raw.email ?? ""),
    role,
    department: (raw.department as string | undefined) ?? undefined,
    studentId: (raw.student_id as string | undefined) ?? (raw.studentId as string | undefined),
    employeeId: (raw.employee_id as string | undefined) ?? (raw.employeeId as string | undefined),
    program: (raw.program as string | undefined) ?? undefined,
    semester: typeof raw.semester === "number" ? raw.semester : undefined,
    avatar: (raw.avatar as string | undefined) ?? undefined,
  };
}

function persistUser(user: AuthUser | null) {
  if (!user) {
    localStorage.removeItem("ums_role");
    localStorage.removeItem("ums_user");
    return;
  }

  localStorage.setItem("ums_role", user.role);
  localStorage.setItem("ums_user", JSON.stringify(user));
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<AppRole>("student");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const applyUser = (rawUser: Record<string, unknown> | null) => {
      if (!active) {
        return;
      }

      if (!rawUser) {
        setUser(null);
        setRole("student");
        persistUser(null);
        return;
      }

      const nextUser = normalizeUser(rawUser);
      setUser(nextUser);
      setRole(nextUser.role);
      persistUser(nextUser);
    };

    const { data: { subscription } } = db.auth.onAuthStateChange((_event, session) => {
      applyUser((session?.user as Record<string, unknown> | null) ?? null);
      setReady(true);
    });

    const handleUserUpdate = (event: Event) => {
      const detail = (event as CustomEvent<Record<string, unknown> | null>).detail;
      applyUser(detail ?? null);
    };

    window.addEventListener("ums-user-updated", handleUserUpdate as EventListener);

    db.auth.getSession().then(({ data: { session } }) => {
      applyUser((session?.user as Record<string, unknown> | null) ?? null);
      setReady(true);
    });

    return () => {
      active = false;
      window.removeEventListener("ums-user-updated", handleUserUpdate as EventListener);
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await db.auth.signOut();
    persistUser(null);
    setUser(null);
    setRole("student");
  };

  return { user, role, ready, signOut };
}
