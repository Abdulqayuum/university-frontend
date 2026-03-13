export type AppRole =
  | "super_admin"
  | "registrar"
  | "admissions_officer"
  | "finance_officer"
  | "exam_officer"
  | "hod"
  | "faculty"
  | "student"
  | "librarian"
  | "hostel_manager"
  | "transport_manager"
  | "hr_manager";

/* ─── Mock user profiles per role ─────────────────────────────────── */
export interface MockUser {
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

export const MOCK_USERS: Record<AppRole, MockUser> = {
  super_admin: {
    id: "u001", name: "Dr. Sarah Mitchell", email: "admin@university.edu",
    role: "super_admin", employeeId: "EMP-001",
  },
  registrar: {
    id: "u002", name: "Prof. Tariq Hussain", email: "registrar@university.edu",
    role: "registrar", department: "Registry", employeeId: "EMP-042",
  },
  admissions_officer: {
    id: "u003", name: "Amina Farooq", email: "admissions@university.edu",
    role: "admissions_officer", department: "Admissions", employeeId: "EMP-078",
  },
  finance_officer: {
    id: "u004", name: "Bilal Chaudhry", email: "finance@university.edu",
    role: "finance_officer", department: "Finance", employeeId: "EMP-055",
  },
  exam_officer: {
    id: "u005", name: "Dr. Nadia Khan", email: "exams@university.edu",
    role: "exam_officer", department: "Examination", employeeId: "EMP-061",
  },
  hod: {
    id: "u006", name: "Dr. Imran Sheikh", email: "hod.cs@university.edu",
    role: "hod", department: "Computer Science", employeeId: "EMP-023",
  },
  faculty: {
    id: "u007", name: "Ms. Zara Malik", email: "faculty@university.edu",
    role: "faculty", department: "Computer Science", employeeId: "EMP-118",
  },
  student: {
    id: "u008", name: "Ahmed Hassan", email: "ahmed.hassan@student.edu",
    role: "student", department: "Computer Science", studentId: "UMS-2023-041",
    program: "BS Computer Science", semester: 5,
  },
  librarian: {
    id: "u009", name: "Fatima Zaidi", email: "library@university.edu",
    role: "librarian", department: "Library", employeeId: "EMP-091",
  },
  hostel_manager: {
    id: "u010", name: "Usman Raza", email: "hostel@university.edu",
    role: "hostel_manager", department: "Hostel", employeeId: "EMP-102",
  },
  transport_manager: {
    id: "u011", name: "Khalid Mehmood", email: "transport@university.edu",
    role: "transport_manager", department: "Transport", employeeId: "EMP-133",
  },
  hr_manager: {
    id: "u012", name: "Sana Iqbal", email: "hr@university.edu",
    role: "hr_manager", department: "Human Resources", employeeId: "EMP-047",
  },
};

/* ─── Route access matrix ─────────────────────────────────────────── */
// Routes each role is ALLOWED to access. "*" = unrestricted for that role.
// If a role's list doesn't contain the route, access is denied → /app/forbidden

const SUPER_ADMIN_ROUTES = "*"; // access everything

export const ROLE_ALLOWED_ROUTES: Record<AppRole, string[] | "*"> = {
  super_admin: "*",

  registrar: [
    "/app/dashboard", "/app/students", "/app/students/records",
    "/app/admissions", "/app/admissions/enrollment", "/app/admissions/merit",
    "/app/academics", "/app/academics/courses",
    "/app/attendance", "/app/exams", "/app/timetable", "/app/communication",
    "/app/reports", "/app/settings", "/app/notifications",
  ],

  admissions_officer: [
    "/app/dashboard", "/app/admissions", "/app/admissions/enrollment", "/app/admissions/merit",
    "/app/students", "/app/communication", "/app/settings", "/app/notifications",
  ],

  finance_officer: [
    "/app/dashboard", "/app/finance", "/app/finance/invoices",
    "/app/students", "/app/reports", "/app/communication", "/app/settings", "/app/notifications",
  ],

  exam_officer: [
    "/app/dashboard", "/app/exams", "/app/results", "/app/students",
    "/app/timetable", "/app/communication", "/app/settings", "/app/notifications",
  ],

  hod: [
    "/app/dashboard", "/app/academics", "/app/academics/courses",
    "/app/students", "/app/students/records",
    "/app/attendance", "/app/exams", "/app/results", "/app/timetable", "/app/faculty",
    "/app/communication", "/app/reports", "/app/settings", "/app/notifications",
  ],

  faculty: [
    "/app/dashboard", "/app/academics", "/app/academics/courses",
    "/app/attendance", "/app/exams", "/app/results", "/app/timetable",
    "/app/students", "/app/students/records",
    "/app/communication", "/app/reports", "/app/settings", "/app/notifications",
  ],

  student: [
    "/app/dashboard", "/app/attendance", "/app/exams", "/app/results",
    "/app/timetable", "/app/finance", "/app/finance/invoices",
    "/app/library", "/app/communication", "/app/settings", "/app/notifications",
  ],

  librarian: [
    "/app/dashboard", "/app/library", "/app/students", "/app/communication",
    "/app/settings", "/app/notifications",
  ],

  hostel_manager: [
    "/app/dashboard", "/app/hostel", "/app/students", "/app/communication",
    "/app/settings", "/app/notifications",
  ],

  transport_manager: [
    "/app/dashboard", "/app/transport", "/app/students", "/app/communication",
    "/app/settings", "/app/notifications",
  ],

  hr_manager: [
    "/app/dashboard", "/app/hr", "/app/communication", "/app/reports",
    "/app/settings", "/app/notifications",
  ],
};

/* ─── Role display metadata ───────────────────────────────────────── */
export const ROLE_META: Record<AppRole, { label: string; description: string; color: string }> = {
  super_admin:        { label: "Super Admin",        description: "Full system access",           color: "text-primary" },
  registrar:          { label: "Registrar",           description: "Student records & enrollment", color: "text-info" },
  admissions_officer: { label: "Admissions Officer",  description: "Applications & admissions",    color: "text-accent-foreground" },
  finance_officer:    { label: "Finance Officer",     description: "Fees & financial records",     color: "text-success" },
  exam_officer:       { label: "Exam Officer",        description: "Exams & grading",              color: "text-warning" },
  hod:                { label: "Head of Department",  description: "Dept. management",             color: "text-primary" },
  faculty:            { label: "Faculty",             description: "Teaching & grading",           color: "text-info" },
  student:            { label: "Student",             description: "Personal academic portal",     color: "text-success" },
  librarian:          { label: "Librarian",           description: "Library management",           color: "text-info" },
  hostel_manager:     { label: "Hostel Manager",      description: "Hostel & rooms",               color: "text-warning" },
  transport_manager:  { label: "Transport Manager",   description: "Routes & vehicles",            color: "text-success" },
  hr_manager:         { label: "HR Manager",          description: "Staff & leave management",     color: "text-primary" },
};

/* ─── Helper: can a role visit a path? ───────────────────────────── */
export function canAccess(role: AppRole, pathname: string): boolean {
  const allowed = ROLE_ALLOWED_ROUTES[role];
  if (allowed === "*") return true;
  // exact or prefix match (handles /app/hr/:id etc.)
  return allowed.some((r) => pathname === r || pathname.startsWith(r + "/"));
}
