export type UserRole =
  | "super_admin"
  | "registrar"
  | "admissions_officer"
  | "finance_officer"
  | "exam_officer"
  | "hod"
  | "faculty"
  | "student"
  | "parent"
  | "librarian"
  | "hostel_manager"
  | "transport_manager"
  | "hr_manager"
  | "helpdesk";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  avatar?: string;
  studentId?: string;
  employeeId?: string;
}

export interface NavItem {
  title: string;
  url: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
  roles?: UserRole[];
}

export interface StatCard {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: string;
  variant: "primary" | "success" | "warning" | "error" | "info" | "accent";
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  email: string;
  department: string;
  program: string;
  semester: number;
  status: "active" | "suspended" | "graduated" | "on_leave";
  feeStatus: "paid" | "pending" | "overdue";
  attendance: number;
  gpa: number;
  photo?: string;
  enrolledDate: string;
}

export interface Application {
  id: string;
  applicationNo: string;
  applicantName: string;
  program: string;
  score: number;
  docStatus: "pending" | "verified" | "incomplete";
  status: "applied" | "under_review" | "shortlisted" | "accepted" | "rejected" | "waitlisted";
  appliedDate: string;
  email: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  creditHours: number;
  department: string;
  faculty: string;
  students: number;
  schedule: string;
  status: "active" | "inactive";
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  department: string;
  subject: string;
  totalClasses: number;
  attended: number;
  percentage: number;
  status: "good" | "warning" | "critical";
}
