/**
 * REST API Client
 * ---------------
 * A fully typed client that connects the React frontend to the
 * Node.js + MySQL backend described in docs/API_DOCUMENTATION.md.
 *
 * Usage (anywhere in the app):
 *   import { apiClient } from "@/lib/apiClient";
 *   const { data } = await apiClient.students.list({ page: 1, limit: 20 });
 *   const student  = await apiClient.students.get(id);
 *   await apiClient.students.create({ name: "Sara", ... });
 *
 * Tokens are stored in localStorage under the keys:
 *   ums_access_token   — short-lived JWT (15 min)
 *   ums_refresh_token  — long-lived JWT (7 days)
 */

import { API_BASE_URL } from "@/config/api";

// ─── Token helpers ────────────────────────────────────────────────────────────
const TOKEN_KEY   = "ums_access_token";
const REFRESH_KEY = "ums_refresh_token";

export function getAccessToken()  { return localStorage.getItem(TOKEN_KEY);   }
export function getRefreshToken() { return localStorage.getItem(REFRESH_KEY); }
export function setTokens(access: string, refresh: string) {
  localStorage.setItem(TOKEN_KEY,   access);
  localStorage.setItem(REFRESH_KEY, refresh);
}
export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function parseApiError(
  payload: unknown,
  fallbackCode: string,
  fallbackMessage: string,
) {
  const errorPayload = payload && typeof payload === "object"
    ? payload as { code?: unknown; error?: unknown; message?: unknown }
    : {};

  const code =
    typeof errorPayload.code === "string" && errorPayload.code.length > 0
      ? errorPayload.code
      : typeof errorPayload.error === "string" && errorPayload.error.length > 0
        ? errorPayload.error
        : fallbackCode;

  const message =
    typeof errorPayload.message === "string" && errorPayload.message.length > 0
      ? errorPayload.message
      : typeof errorPayload.error === "string" && errorPayload.error.length > 0
        ? errorPayload.error
        : fallbackMessage;

  return { code, message };
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
async function request<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  params?: Record<string, string | number | boolean | undefined>,
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "VITE_API_BASE_URL is not set. Add it to your .env file to use the REST API.",
    );
  }

  // Build query string
  let url = `${API_BASE_URL}${path}`;
  if (params) {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join("&");
    if (qs) url += `?${qs}`;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
    headers["x-access-token"] = token;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Auto-refresh on 401
  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const nextToken = getAccessToken();
      if (nextToken) {
        headers["Authorization"] = `Bearer ${nextToken}`;
        headers["x-access-token"] = nextToken;
      }
      const retry = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      if (!retry.ok) {
        const err = await retry.json().catch(() => ({}));
        const apiError = parseApiError(err, "UNAUTHORIZED", "Unauthorized");
        throw new ApiError(retry.status, apiError.code, apiError.message);
      }
      return retry.status === 204 ? (undefined as T) : retry.json();
    } else {
      clearTokens();
      window.location.href = "/auth/login";
      throw new ApiError(401, "UNAUTHORIZED", "Session expired");
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const apiError = parseApiError(err, "API_ERROR", res.statusText);
    throw new ApiError(res.status, apiError.code, apiError.message);
  }

  return res.status === 204 ? (undefined as T) : res.json();
}

async function uploadForm<T>(path: string, formData: FormData): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "VITE_API_BASE_URL is not set. Add it to your .env file to use the REST API.",
    );
  }

  const headers: Record<string, string> = {};
  const token = getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers["x-access-token"] = token;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const apiError = parseApiError(err, "UPLOAD_ERROR", res.statusText);
    throw new ApiError(res.status, apiError.code, apiError.message);
  }

  return res.json();
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (!res.ok) return false;
    const { accessToken, refreshToken } = await res.json();
    setTokens(accessToken, refreshToken);
    return true;
  } catch {
    return false;
  }
}

// ─── ApiError class ────────────────────────────────────────────────────────────
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ─── Generic paginated response ───────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ─── Common query params ──────────────────────────────────────────────────────
export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  from?: string;
  to?: string;
  [key: string]: string | number | boolean | undefined;
}

// ─── Types mirrored from the REST API schema ──────────────────────────────────
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  department?: string;
  employeeId?: string;
  studentId?: string;
  program?: string;
  semester?: number;
  avatar?: string;
}

export interface Student {
  id: string;
  student_id: string;
  name: string;
  email: string;
  department: string;
  program: string;
  semester: number;
  status: string;
  fee_status: string;
  gpa?: number;
  attendance?: number;
  enrolled_date: string;
  created_at: string;
}

export interface Employee {
  id: string;
  emp_id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  type: string;
  status: string;
  gender?: string;
  salary?: number;
  phone?: string;
  avatar?: string;
  join_date: string;
  created_at: string;
}

export interface LeaveRequest {
  id: string;
  emp_id: string;
  emp_name: string;
  department: string;
  leave_type: string;
  from_date: string;
  to_date: string;
  days: number;
  status: string;
  applied_on: string;
  avatar?: string;
  reason?: string;
  created_at: string;
}

export interface Application {
  id: string;
  application_no: string;
  applicant_name: string;
  email: string;
  program: string;
  score: number;
  doc_status: string;
  status: string;
  applied_date: string;
  created_at: string;
}

export interface AttendanceCourse {
  id: string;
  code: string;
  title: string;
  faculty: string;
  section: string;
  enrolled: number;
  avg_attend?: number;
  below_threshold?: number;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  name: string;
  course: string;
  faculty: string;
  total: number;
  attended: number;
  pct?: number;
  created_at: string;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  publisher?: string;
  edition?: string;
  year?: number;
  total_copies: number;
  available_copies: number;
  rating?: number;
  cover_color?: string;
  location?: string;
  description?: string;
  created_at: string;
}

export interface IssueRecord {
  id: string;
  book_id: string;
  book_title: string;
  student_id: string;
  student_name: string;
  department: string;
  issue_date: string;
  due_date: string;
  return_date?: string;
  status: string;
  fine_amount?: number;
  fine_paid?: boolean;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_no: string;
  student: string;
  student_id: string;
  program: string;
  semester: string;
  amount: number;
  paid: number;
  due: number;
  due_date: string;
  status: string;
  created_at: string;
}

export interface ExamSchedule {
  id: string;
  title: string;
  course: string;
  type: string;
  exam_date: string;
  time: string;
  room: string;
  status: string;
  created_at: string;
}

export interface ExamResult {
  id: string;
  student: string;
  student_id: string;
  course: string;
  internal?: number;
  midterm?: number;
  final?: number;
  total?: number;
  grade?: string;
  status: string;
  owner_id?: string;
  created_at: string;
}

export interface TimetableEntry {
  id: string;
  title: string;
  course: string;
  type: string;
  day: string;
  time: string;
  room: string;
  faculty: string;
  students: number;
  created_at: string;
}

export interface HostelRoom {
  id: string;
  room_no: string;
  block: string;
  floor: number;
  type: string;
  capacity: number;
  status: string;
  created_at: string;
}

export interface HostelAssignment {
  id: string;
  student_id: string;
  student_name: string;
  room_no: string;
  block: string;
  floor: number;
  department: string;
  contact?: string;
  check_in: string;
  check_out?: string;
  status: string;
  fee_status: string;
  created_at: string;
}

export interface TransportRoute {
  id: string;
  route_no: string;
  name: string;
  driver: string;
  driver_phone?: string;
  vehicle: string;
  plate_no: string;
  capacity: number;
  enrolled: number;
  departure_time: string;
  return_time: string;
  distance?: string;
  fee_per_month?: number;
  status: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id?: string;
  title: string;
  body: string;
  type: string;
  module: string;
  link?: string;
  read: boolean;
  created_at: string;
}

// ─── API client ───────────────────────────────────────────────────────────────
export const apiClient = {

  // ── Auth ─────────────────────────────────────────────────────────────────
  auth: {
    login: (email: string, password: string) =>
      request<{ user: AuthUser; accessToken: string; refreshToken: string }>(
        "POST", "/auth/login", { email, password },
      ),

    register: (email: string, password: string, name: string, role: string) =>
      request<{ user: AuthUser; accessToken: string; refreshToken: string }>(
        "POST", "/auth/register", { email, password, name, role },
      ),

    me: () => request<AuthUser>("GET", "/auth/me"),

    logout: async () => {
      const refreshToken = getRefreshToken();
      try {
        await request<void>("POST", "/auth/logout", { refreshToken });
      } finally {
        clearTokens();
      }
    },

    changePassword: (currentPassword: string, newPassword: string) =>
      request<{ message: string }>("POST", "/auth/change-password", { currentPassword, newPassword }),
  },

  // ── Profile ───────────────────────────────────────────────────────────────
  profile: {
    get: () => request<AuthUser>("GET", "/profile"),

    update: (fields: Partial<{
      name: string;
      avatar: string | null;
      department: string | null;
      student_id: string | null;
      employee_id: string | null;
      program: string | null;
      semester: number | null;
    }>) =>
      request<{ message: string; profile: AuthUser }>("PUT", "/profile", fields),

    uploadAvatar: (file: File) => {
      const form = new FormData();
      form.append("avatar", file);
      return uploadForm<{ message: string; avatar_url: string; profile: AuthUser }>(
        "/profile/avatar",
        form,
      );
    },

    changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) =>
      request<{ message: string }>("PUT", "/profile/password", {
        currentPassword,
        newPassword,
        confirmPassword,
      }),
  },

  // ── Students ──────────────────────────────────────────────────────────────
  students: {
    list: (params?: ListParams & { department?: string; program?: string; status?: string; fee_status?: string }) =>
      request<PaginatedResponse<Student>>("GET", "/students", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<Student>("GET", `/students/${id}`),

    create: (data: Omit<Student, "id" | "created_at">) =>
      request<Student>("POST", "/students", data),

    update: (id: string, data: Partial<Student>) =>
      request<Student>("PUT", `/students/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/students/${id}`),
  },

  // ── Employees ─────────────────────────────────────────────────────────────
  employees: {
    list: (params?: ListParams & { department?: string; type?: string; status?: string }) =>
      request<PaginatedResponse<Employee>>("GET", "/employees", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<Employee>("GET", `/employees/${id}`),

    create: (data: Omit<Employee, "id" | "created_at">) =>
      request<Employee>("POST", "/employees", data),

    update: (id: string, data: Partial<Employee>) =>
      request<Employee>("PUT", `/employees/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/employees/${id}`),
  },

  // ── Leave Requests ────────────────────────────────────────────────────────
  leaveRequests: {
    list: (params?: ListParams & { status?: string; department?: string; emp_id?: string }) =>
      request<PaginatedResponse<LeaveRequest>>("GET", "/leave-requests", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<LeaveRequest>("GET", `/leave-requests/${id}`),

    create: (data: Omit<LeaveRequest, "id" | "created_at">) =>
      request<LeaveRequest>("POST", "/leave-requests", data),

    updateStatus: (id: string, status: "approved" | "rejected") =>
      request<LeaveRequest>("PATCH", `/leave-requests/${id}/status`, { status }),

    update: (id: string, data: Partial<LeaveRequest>) =>
      request<LeaveRequest>("PUT", `/leave-requests/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/leave-requests/${id}`),
  },

  // ── Applications ──────────────────────────────────────────────────────────
  applications: {
    list: (params?: ListParams & { program?: string; status?: string; doc_status?: string }) =>
      request<PaginatedResponse<Application>>("GET", "/applications", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<Application>("GET", `/applications/${id}`),

    create: (data: Omit<Application, "id" | "created_at">) =>
      request<Application>("POST", "/applications", data),

    update: (id: string, data: Partial<Application>) =>
      request<Application>("PUT", `/applications/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/applications/${id}`),
  },

  // ── Attendance ────────────────────────────────────────────────────────────
  attendance: {
    listCourses: (params?: ListParams & { faculty?: string }) =>
      request<PaginatedResponse<AttendanceCourse>>("GET", "/attendance/courses", undefined, params as Record<string, string | number | boolean | undefined>),

    getCourse: (id: string) =>
      request<AttendanceCourse>("GET", `/attendance/courses/${id}`),

    createCourse: (data: Omit<AttendanceCourse, "id" | "created_at">) =>
      request<AttendanceCourse>("POST", "/attendance/courses", data),

    updateCourse: (id: string, data: Partial<AttendanceCourse>) =>
      request<AttendanceCourse>("PUT", `/attendance/courses/${id}`, data),

    deleteCourse: (id: string) =>
      request<void>("DELETE", `/attendance/courses/${id}`),

    listRecords: (params?: ListParams & { student_id?: string; course?: string }) =>
      request<PaginatedResponse<AttendanceRecord>>("GET", "/attendance/records", undefined, params as Record<string, string | number | boolean | undefined>),

    getRecord: (id: string) =>
      request<AttendanceRecord>("GET", `/attendance/records/${id}`),

    createRecord: (data: Omit<AttendanceRecord, "id" | "created_at">) =>
      request<AttendanceRecord>("POST", "/attendance/records", data),

    updateRecord: (id: string, data: Partial<AttendanceRecord>) =>
      request<AttendanceRecord>("PUT", `/attendance/records/${id}`, data),

    deleteRecord: (id: string) =>
      request<void>("DELETE", `/attendance/records/${id}`),
  },

  // ── Library — Books ───────────────────────────────────────────────────────
  books: {
    list: (params?: ListParams & { category?: string; available?: boolean }) =>
      request<PaginatedResponse<Book>>("GET", "/books/books", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<Book>("GET", `/books/books/${id}`),

    create: (data: Omit<Book, "id" | "created_at">) =>
      request<Book>("POST", "/books/books", data),

    update: (id: string, data: Partial<Book>) =>
      request<Book>("PUT", `/books/books/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/books/books/${id}`),
  },

  // ── Library — Issue Records ───────────────────────────────────────────────
  issueRecords: {
    list: (params?: ListParams & { student_id?: string; book_id?: string; status?: string }) =>
      request<PaginatedResponse<IssueRecord>>("GET", "/issue-records/issue-records", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<IssueRecord>("GET", `/issue-records/issue-records/${id}`),

    create: (data: Omit<IssueRecord, "id" | "created_at" | "return_date" | "fine_amount" | "fine_paid">) =>
      request<IssueRecord>("POST", "/issue-records/issue-records", data),

    returnBook: (id: string, return_date: string) =>
      request<IssueRecord>("PATCH", `/issue-records/issue-records/${id}/return`, { return_date }),

    update: (id: string, data: Partial<IssueRecord>) =>
      request<IssueRecord>("PUT", `/issue-records/issue-records/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/issue-records/issue-records/${id}`),
  },

  // ── Finance — Invoices ────────────────────────────────────────────────────
  invoices: {
    list: (params?: ListParams & { student_id?: string; status?: string; program?: string; semester?: string }) =>
      request<PaginatedResponse<Invoice>>("GET", "/invoices", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<Invoice>("GET", `/invoices/${id}`),

    create: (data: Omit<Invoice, "id" | "created_at">) =>
      request<Invoice>("POST", "/invoices", data),

    update: (id: string, data: Partial<Invoice>) =>
      request<Invoice>("PUT", `/invoices/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/invoices/${id}`),

    summary: () =>
      request<{
        total_billed: number;
        total_collected: number;
        total_outstanding: number;
        total_invoices: number;
        paid_count: number;
        pending_count: number;
        overdueCount: number;
        overdue_count: number;
      }>("GET", "/invoices/summary"),
  },

  // ── Exams — Schedule ──────────────────────────────────────────────────────
  examSchedule: {
    list: (params?: ListParams & { course?: string; type?: string; status?: string }) =>
      request<PaginatedResponse<ExamSchedule>>("GET", "/exams/schedule", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<ExamSchedule>("GET", `/exams/schedule/${id}`),

    create: (data: Omit<ExamSchedule, "id" | "created_at">) =>
      request<ExamSchedule>("POST", "/exams/schedule", data),

    update: (id: string, data: Partial<ExamSchedule>) =>
      request<ExamSchedule>("PUT", `/exams/schedule/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/exams/schedule/${id}`),
  },

  // ── Exams — Results ───────────────────────────────────────────────────────
  examResults: {
    list: (params?: ListParams & { student_id?: string; course?: string; grade?: string; status?: string }) =>
      request<PaginatedResponse<ExamResult>>("GET", "/exams/results", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<ExamResult>("GET", `/exams/results/${id}`),

    create: (data: Omit<ExamResult, "id" | "created_at">) =>
      request<ExamResult>("POST", "/exams/results", data),

    update: (id: string, data: Partial<ExamResult>) =>
      request<ExamResult>("PUT", `/exams/results/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/exams/results/${id}`),
  },

  // ── Timetable ─────────────────────────────────────────────────────────────
  timetable: {
    list: (params?: { day?: string; course?: string; faculty?: string; room?: string }) =>
      request<{ data: TimetableEntry[] }>("GET", "/timetable", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<TimetableEntry>("GET", `/timetable/${id}`),

    create: (data: Omit<TimetableEntry, "id" | "created_at">) =>
      request<TimetableEntry>("POST", "/timetable", data),

    update: (id: string, data: Partial<TimetableEntry>) =>
      request<TimetableEntry>("PUT", `/timetable/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/timetable/${id}`),
  },

  // ── Hostel — Rooms ────────────────────────────────────────────────────────
  hostelRooms: {
    list: (params?: ListParams & { block?: string; floor?: number; type?: string; status?: string }) =>
      request<PaginatedResponse<HostelRoom>>("GET", "/hostel/rooms", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<HostelRoom>("GET", `/hostel/rooms/${id}`),

    create: (data: Omit<HostelRoom, "id" | "created_at">) =>
      request<HostelRoom>("POST", "/hostel/rooms", data),

    update: (id: string, data: Partial<HostelRoom>) =>
      request<HostelRoom>("PUT", `/hostel/rooms/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/hostel/rooms/${id}`),
  },

  // ── Hostel — Assignments ──────────────────────────────────────────────────
  hostelAssignments: {
    list: (params?: ListParams & { student_id?: string; block?: string; status?: string; fee_status?: string }) =>
      request<PaginatedResponse<HostelAssignment>>("GET", "/hostel/assignments", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<HostelAssignment>("GET", `/hostel/assignments/${id}`),

    create: (data: Omit<HostelAssignment, "id" | "created_at">) =>
      request<HostelAssignment>("POST", "/hostel/assignments", data),

    update: (id: string, data: Partial<HostelAssignment>) =>
      request<HostelAssignment>("PUT", `/hostel/assignments/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/hostel/assignments/${id}`),
  },

  // ── Transport Routes ──────────────────────────────────────────────────────
  transport: {
    list: (params?: ListParams & { status?: string }) =>
      request<{ data: TransportRoute[]; total: number }>("GET", "/transport", undefined, params as Record<string, string | number | boolean | undefined>),

    get: (id: string) =>
      request<TransportRoute>("GET", `/transport/${id}`),

    create: (data: Omit<TransportRoute, "id" | "created_at">) =>
      request<TransportRoute>("POST", "/transport", data),

    update: (id: string, data: Partial<TransportRoute>) =>
      request<TransportRoute>("PUT", `/transport/${id}`, data),

    delete: (id: string) =>
      request<void>("DELETE", `/transport/${id}`),
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  notifications: {
    list: (params?: { page?: number; limit?: number; read?: boolean; module?: string }) =>
      request<Notification[]>(
        "GET", "/notifications", undefined, params as Record<string, string | number | boolean | undefined>,
      ),

    create: (data: Omit<Notification, "id" | "created_at" | "read">) =>
      request<Notification>("POST", "/notifications", data),

    markRead: (id: string) =>
      request<{ message: string }>("PATCH", `/notifications/${id}/read`, {}),

    markAllRead: () =>
      request<{ message: string }>("POST", "/notifications/read-all", {}),
  },

  // ── Reports / Export ──────────────────────────────────────────────────────
  reports: {
    /**
     * Returns a CSV blob URL ready to trigger a browser download.
     * Usage:
     *   const url = await apiClient.reports.exportCsv("finance", { from, to });
     *   const a = document.createElement("a");
     *   a.href = url; a.download = "finance.csv"; a.click();
     *   URL.revokeObjectURL(url);
     */
    exportCsv: async (
      module: "finance" | "attendance" | "hr" | "hr/leave" | "exams" | "transport",
      params: { from?: string; to?: string },
    ): Promise<string> => {
      if (!API_BASE_URL) throw new Error("VITE_API_BASE_URL not set");
      const qs = Object.entries({ ...params, format: "csv" })
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
        .join("&");
      const url = `${API_BASE_URL}/reports/export/${module}${qs ? `?${qs}` : ""}`;
      const token = getAccessToken();
      const res = await fetch(url, {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
              "x-access-token": token,
            }
          : undefined,
      });
      if (!res.ok) throw new ApiError(res.status, "EXPORT_ERROR", "Export failed");
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    },
  },
};

export default apiClient;

