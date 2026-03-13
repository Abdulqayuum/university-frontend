export type NotifModule = "hr" | "library" | "attendance" | "transport" | "admissions" | "finance" | "exams" | "hostel";
export type NotifType = "leave_request" | "overdue_fine" | "low_attendance" | "fee_overdue" | "application" | "payment" | "exam" | "complaint" | "system";

export interface Notification {
  id: string;
  title: string;
  body: string;
  module: NotifModule;
  type: NotifType;
  time: string;          // human-readable relative time
  timestamp: number;     // for sorting
  read: boolean;
  link?: string;
}

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    title: "Leave Request Pending",
    body: "Muhammad Akram (Driver) submitted a 3-day sick leave request.",
    module: "hr",
    type: "leave_request",
    time: "2m ago",
    timestamp: Date.now() - 2 * 60 * 1000,
    read: false,
    link: "/app/hr",
  },
  {
    id: "n2",
    title: "Leave Request Pending",
    body: "Dr. Fatima Qureshi (Faculty) submitted annual leave for 5 days.",
    module: "hr",
    type: "leave_request",
    time: "18m ago",
    timestamp: Date.now() - 18 * 60 * 1000,
    read: false,
    link: "/app/hr",
  },
  {
    id: "n3",
    title: "Overdue Library Fine",
    body: "Sara Khan (UMS-2023-017) has PKR 1,200 in overdue fines — 12 days late.",
    module: "library",
    type: "overdue_fine",
    time: "34m ago",
    timestamp: Date.now() - 34 * 60 * 1000,
    read: false,
    link: "/app/library",
  },
  {
    id: "n4",
    title: "Overdue Library Fine",
    body: "Omar Farooq (UMS-2021-089) has PKR 840 in overdue fines — 8 days late.",
    module: "library",
    type: "overdue_fine",
    time: "34m ago",
    timestamp: Date.now() - 34 * 60 * 1000,
    read: false,
    link: "/app/library",
  },
  {
    id: "n5",
    title: "Low Attendance Warning",
    body: "Bilal Ahmad (CS-301) attendance dropped to 62% — below 75% threshold.",
    module: "attendance",
    type: "low_attendance",
    time: "1h ago",
    timestamp: Date.now() - 65 * 60 * 1000,
    read: false,
    link: "/app/attendance",
  },
  {
    id: "n6",
    title: "Low Attendance Warning",
    body: "3 students in EE-201 have attendance below 65% this semester.",
    module: "attendance",
    type: "low_attendance",
    time: "1h ago",
    timestamp: Date.now() - 70 * 60 * 1000,
    read: false,
    link: "/app/attendance",
  },
  {
    id: "n7",
    title: "Transport Fee Overdue",
    body: "Sara Khan (RT-03 DHA) transport fee is overdue — last due: Feb 28.",
    module: "transport",
    type: "fee_overdue",
    time: "2h ago",
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    read: false,
    link: "/app/transport",
  },
  {
    id: "n8",
    title: "Transport Fee Overdue",
    body: "Usman Riaz (RT-05 Johar Town) transport fee is overdue — 8 days pending.",
    module: "transport",
    type: "fee_overdue",
    time: "2h ago",
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    read: false,
    link: "/app/transport",
  },
  {
    id: "n9",
    title: "New Admission Application",
    body: "Zara Ahmed applied for BS Computer Science — documents under review.",
    module: "admissions",
    type: "application",
    time: "3h ago",
    timestamp: Date.now() - 3 * 60 * 60 * 1000,
    read: true,
    link: "/app/admissions",
  },
  {
    id: "n10",
    title: "Fee Payment Received",
    body: "Semester fee payment received from Ali Raza — INV-2024-0871 (PKR 45,000).",
    module: "finance",
    type: "payment",
    time: "4h ago",
    timestamp: Date.now() - 4 * 60 * 60 * 1000,
    read: true,
    link: "/app/finance",
  },
  {
    id: "n11",
    title: "Exam Schedule Published",
    body: "Spring 2025 mid-term exam schedule has been published for all departments.",
    module: "exams",
    type: "exam",
    time: "5h ago",
    timestamp: Date.now() - 5 * 60 * 60 * 1000,
    read: true,
    link: "/app/exams",
  },
  {
    id: "n12",
    title: "Hostel Complaint – Critical",
    body: "Room B-204: Water leakage reported as critical — awaiting maintenance.",
    module: "hostel",
    type: "complaint",
    time: "6h ago",
    timestamp: Date.now() - 6 * 60 * 60 * 1000,
    read: true,
    link: "/app/hostel",
  },
];

export const MODULE_LABELS: Record<NotifModule, string> = {
  hr: "HR",
  library: "Library",
  attendance: "Attendance",
  transport: "Transport",
  admissions: "Admissions",
  finance: "Finance",
  exams: "Exams",
  hostel: "Hostel",
};

export const TYPE_LABELS: Record<NotifType, string> = {
  leave_request: "Leave Request",
  overdue_fine: "Overdue Fine",
  low_attendance: "Low Attendance",
  fee_overdue: "Fee Overdue",
  application: "Application",
  payment: "Payment",
  exam: "Exam",
  complaint: "Complaint",
  system: "System",
};

export const MODULE_COLORS: Record<NotifModule, string> = {
  hr: "bg-primary/10 text-primary border-primary/20",
  library: "bg-info/10 text-info border-info/20",
  attendance: "bg-warning/10 text-warning border-warning/20",
  transport: "bg-success/10 text-success border-success/20",
  admissions: "bg-accent/10 text-accent-foreground border-accent/20",
  finance: "bg-success/10 text-success border-success/20",
  exams: "bg-secondary/10 text-secondary-foreground border-secondary/20",
  hostel: "bg-destructive/10 text-destructive border-destructive/20",
};

export const TYPE_ICONS: Record<NotifType, string> = {
  leave_request: "UserCheck",
  overdue_fine: "BookOpen",
  low_attendance: "AlertTriangle",
  fee_overdue: "Bus",
  application: "ClipboardList",
  payment: "DollarSign",
  exam: "FlaskConical",
  complaint: "Building2",
  system: "Bell",
};
