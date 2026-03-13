import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, ClipboardList, DollarSign, AlertTriangle, BookOpen, BarChart2,
  ArrowUp, ArrowDown, Clock, UserCheck, Building2, Bus, TrendingUp,
  GraduationCap, Bell, ChevronRight, CheckCircle2, Flame, Activity,
  Shield, FileText, Calendar, Loader2, Wifi, WifiOff,
} from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { useNotifications } from "@/hooks/useNotifications";
import { AppRole, MOCK_USERS, ROLE_META } from "@/lib/rbac";
import { db } from "@/lib/backendClient";
import { useAuth } from "@/hooks/useAuth";

/* ─── static chart data ──────────────────────────────────────────────── */
const enrollmentData = [
  { month: "Aug", students: 11200 },
  { month: "Sep", students: 11800 },
  { month: "Oct", students: 12100 },
  { month: "Nov", students: 12300 },
  { month: "Dec", students: 12150 },
  { month: "Jan", students: 12400 },
  { month: "Feb", students: 12550 },
];

const feeData = [
  { month: "Aug", collected: 2.4, target: 2.8 },
  { month: "Sep", collected: 3.1, target: 3.2 },
  { month: "Oct", collected: 2.8, target: 3.0 },
  { month: "Nov", collected: 2.6, target: 2.9 },
  { month: "Dec", collected: 1.9, target: 2.5 },
  { month: "Jan", collected: 3.4, target: 3.5 },
  { month: "Feb", collected: 3.2, target: 3.4 },
];

const deptData = [
  { name: "Engineering", value: 3420, color: "hsl(215,65%,28%)" },
  { name: "Business",    value: 2890, color: "hsl(43,89%,50%)" },
  { name: "Medicine",    value: 1960, color: "hsl(142,76%,36%)" },
  { name: "Arts",        value: 1540, color: "hsl(200,80%,45%)" },
  { name: "Law",         value: 980,  color: "hsl(270,55%,45%)" },
  { name: "Others",      value: 1610, color: "hsl(215,15%,60%)" },
];

/* ─── live KPI hook ───────────────────────────────────────────────────── */
interface LiveKpis {
  totalStudents: number | null;
  pendingAdmissions: number | null;
  overdueInvoices: number | null;
  pendingLeaves: number | null;
  avgAttendance: number | null;
  belowAttendance: number | null;
  upcomingExams: number | null;
  overdueLibraryFines: number | null;
}

function useLiveKpis(): { kpis: LiveKpis; loading: boolean } {
  const [kpis, setKpis] = useState<LiveKpis>({
    totalStudents: null, pendingAdmissions: null, overdueInvoices: null,
    pendingLeaves: null, avgAttendance: null, belowAttendance: null,
    upcomingExams: null, overdueLibraryFines: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchKpis() {
      try {
        const today = new Date().toISOString().split("T")[0];
        const [students, admissions, invoices, leaves, attendance, exams, fines] = await Promise.all([
          db.from("students").select("id", { count: "exact", head: true }).eq("status", "active"),
          db.from("applications").select("id", { count: "exact", head: true }).in("status", ["applied", "shortlisted", "under_review"]),
          db.from("invoices").select("id", { count: "exact", head: true }).eq("status", "overdue"),
          db.from("leave_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
          db.from("attendance_records").select("pct"),
          db.from("exam_schedule").select("id", { count: "exact", head: true }).eq("status", "scheduled").gte("exam_date", today),
          db.from("issue_records").select("fine_amount").eq("status", "issued").not("fine_amount", "is", null),
        ]);

        if (cancelled) return;

        const attRows = attendance.data ?? [];
        const avgAtt = attRows.length > 0
          ? attRows.reduce((s, r) => s + (Number(r.pct) || 0), 0) / attRows.length
          : null;
        const belowAtt = attRows.filter((r) => Number(r.pct) < 75).length;
        const totalFines = (fines.data ?? []).reduce((s, r) => s + (Number(r.fine_amount) || 0), 0);

        setKpis({
          totalStudents: students.count ?? null,
          pendingAdmissions: admissions.count ?? null,
          overdueInvoices: invoices.count ?? null,
          pendingLeaves: leaves.count ?? null,
          avgAttendance: avgAtt !== null ? Math.round(avgAtt * 10) / 10 : null,
          belowAttendance: belowAtt,
          upcomingExams: exams.count ?? null,
          overdueLibraryFines: totalFines,
        });
      } catch (err) {
        console.error("KPI fetch error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchKpis();
    return () => { cancelled = true; };
  }, []);

  return { kpis, loading };
}

function KpiVal({ v, loading, prefix = "", suffix = "" }: { v: number | null; loading: boolean; prefix?: string; suffix?: string }) {
  if (loading) return <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />;
  if (v === null) return <span className="text-muted-foreground">—</span>;
  return <>{prefix}{v.toLocaleString()}{suffix}</>;
}

/* ─── realtime activity feed ─────────────────────────────────────────── */
interface ActivityItem {
  id: string;
  module: string;
  text: string;
  time: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
  link: string;
  isNew?: boolean;
}

function timeAgo(isoString: string): string {
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} day ago`;
}

const SEED_ITEMS: ActivityItem[] = [
  { id: "seed-1", module: "Admissions", text: "Application approved — Zara Ahmed (BS Computer Science)", time: "5 min ago", icon: CheckCircle2, color: "text-success", bg: "bg-success-muted", link: "/app/admissions" },
  { id: "seed-2", module: "Finance",    text: "Semester fee received — Ali Raza · INV-2024-0871 · PKR 45,000", time: "22 min ago", icon: DollarSign, color: "text-success", bg: "bg-success-muted", link: "/app/finance" },
  { id: "seed-3", module: "HR",         text: "Leave request submitted — Muhammad Akram (Driver) · 3-day sick leave", time: "1 hr ago", icon: UserCheck, color: "text-primary", bg: "bg-primary-muted", link: "/app/hr" },
  { id: "seed-4", module: "Attendance", text: "Low attendance alert — Bilal Ahmad (CS-301) dropped to 62%", time: "1 hr ago", icon: AlertTriangle, color: "text-warning", bg: "bg-warning-muted", link: "/app/attendance" },
  { id: "seed-5", module: "Library",    text: "Overdue fine accruing — Sara Khan · PKR 1,200 · 12 days late", time: "2 hr ago", icon: BookOpen, color: "text-info", bg: "bg-info-muted", link: "/app/library" },
  { id: "seed-6", module: "Transport",  text: "Transport fee overdue — Usman Riaz (RT-05 Johar Town) · 8 days", time: "2 hr ago", icon: Bus, color: "text-warning", bg: "bg-warning-muted", link: "/app/transport" },
  { id: "seed-7", module: "Hostel",     text: "Critical complaint — Room B-204 water leakage reported", time: "3 hr ago", icon: Building2, color: "text-error", bg: "bg-error-muted", link: "/app/hostel" },
  { id: "seed-8", module: "Exams",      text: "Spring 2025 mid-term schedule published for all departments", time: "5 hr ago", icon: GraduationCap, color: "text-info", bg: "bg-info-muted", link: "/app/exams" },
];

function useRealtimeActivity() {
  const [feed, setFeed] = useState<ActivityItem[]>(SEED_ITEMS);
  const [connected, setConnected] = useState(false);
  const newIds = useRef<Set<string>>(new Set());

  const prepend = useCallback((item: ActivityItem) => {
    newIds.current.add(item.id);
    setFeed(prev => [{ ...item, isNew: true }, ...prev].slice(0, 30));
    // clear "new" glow after 4 s
    setTimeout(() => {
      setFeed(prev => prev.map(i => i.id === item.id ? { ...i, isNew: false } : i));
      newIds.current.delete(item.id);
    }, 4000);
  }, []);

  useEffect(() => {
    const channel = db
      .channel("dashboard-activity")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "students" },
        (payload) => {
          const row = payload.new as { id: string; name: string; program: string; created_at: string };
          prepend({
            id: `student-${row.id}`,
            module: "Students",
            text: `New student enrolled — ${row.name} · ${row.program}`,
            time: timeAgo(row.created_at),
            icon: Users,
            color: "text-primary",
            bg: "bg-primary-muted",
            link: "/app/students",
          });
        })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "students" },
        (payload) => {
          const row = payload.new as { id: string; name: string; status: string; created_at: string };
          prepend({
            id: `student-upd-${row.id}-${Date.now()}`,
            module: "Students",
            text: `Student record updated — ${row.name} · Status: ${row.status}`,
            time: "just now",
            icon: Users,
            color: "text-info",
            bg: "bg-info-muted",
            link: "/app/students",
          });
        })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "invoices" },
        (payload) => {
          const row = payload.new as { id: string; student: string; invoice_no: string; amount: number; created_at: string };
          prepend({
            id: `invoice-${row.id}`,
            module: "Finance",
            text: `New invoice created — ${row.student} · ${row.invoice_no} · PKR ${Number(row.amount).toLocaleString()}`,
            time: timeAgo(row.created_at),
            icon: DollarSign,
            color: "text-success",
            bg: "bg-success-muted",
            link: "/app/finance",
          });
        })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "invoices" },
        (payload) => {
          const row = payload.new as { id: string; student: string; invoice_no: string; status: string };
          const isOverdue = row.status === "overdue";
          prepend({
            id: `invoice-upd-${row.id}-${Date.now()}`,
            module: "Finance",
            text: `Invoice ${row.status} — ${row.student} · ${row.invoice_no}`,
            time: "just now",
            icon: isOverdue ? AlertTriangle : DollarSign,
            color: isOverdue ? "text-error" : "text-success",
            bg: isOverdue ? "bg-error-muted" : "bg-success-muted",
            link: "/app/finance",
          });
        })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "leave_requests" },
        (payload) => {
          const row = payload.new as { id: string; emp_name: string; leave_type: string; days: number; created_at: string };
          prepend({
            id: `leave-${row.id}`,
            module: "HR",
            text: `Leave request submitted — ${row.emp_name} · ${row.leave_type} · ${row.days} day${row.days !== 1 ? "s" : ""}`,
            time: timeAgo(row.created_at),
            icon: UserCheck,
            color: "text-primary",
            bg: "bg-primary-muted",
            link: "/app/hr",
          });
        })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "leave_requests" },
        (payload) => {
          const row = payload.new as { id: string; emp_name: string; status: string };
          const approved = row.status === "approved";
          prepend({
            id: `leave-upd-${row.id}-${Date.now()}`,
            module: "HR",
            text: `Leave ${row.status} — ${row.emp_name}`,
            time: "just now",
            icon: approved ? CheckCircle2 : AlertTriangle,
            color: approved ? "text-success" : "text-error",
            bg: approved ? "bg-success-muted" : "bg-error-muted",
            link: "/app/hr",
          });
        })
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => { db.removeChannel(channel); };
  }, [prepend]);

  return { feed, connected };
}

/* ─── alert strip items ──────────────────────────────────────────────── */
const alertStrip = [
  { label: "1 critical hostel complaint awaiting maintenance", icon: Flame, color: "text-error", bg: "bg-error-muted", link: "/app/hostel" },
  { label: "7 HR leave requests pending approval", icon: UserCheck, color: "text-warning", bg: "bg-warning-muted", link: "/app/hr" },
  { label: "12 students below 75% attendance threshold", icon: AlertTriangle, color: "text-warning", bg: "bg-warning-muted", link: "/app/attendance" },
  { label: "2 transport fee overdue students", icon: Bus, color: "text-primary", bg: "bg-primary-muted", link: "/app/transport" },
];

/* ─── quick bottom stats ─────────────────────────────────────────────── */
const quickStats = [
  { label: "Active Programs", value: "94", sub: "Across 8 faculties", icon: BookOpen, color: "text-primary" },
  { label: "Active Faculty",  value: "684", sub: "7 on leave",          icon: Users,    color: "text-info" },
  { label: "Hostel Occupancy",value: "78%", sub: "468/600 beds filled", icon: Building2, color: "text-success" },
  { label: "Pending Tickets", value: "17",  sub: "IT & Admin support",  icon: Bell,     color: "text-warning" },
];

/* ─── components ─────────────────────────────────────────────────────── */
interface ModuleStatCardProps {
  title: string;
  value: React.ReactNode;
  sub: string;
  positive: boolean | null;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  iconBg: string;
  iconColor: string;
  link: string;
}
function ModuleStatCard({
  title, value, sub, positive, icon: Icon, iconBg, iconColor, link,
}: ModuleStatCardProps) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(link)}
      className="bg-card rounded-xl border border-border p-4 hover:shadow-md transition-all cursor-pointer group animate-fade-in"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide leading-none">{title}</p>
          <div className="text-xl font-bold text-foreground mt-1.5 leading-none flex items-center min-h-[28px]">{value}</div>
          <div className="flex items-center gap-1 mt-1.5">
            {positive === true && <ArrowUp className="w-3 h-3 text-success flex-shrink-0" />}
            {positive === false && <ArrowDown className="w-3 h-3 text-error flex-shrink-0" />}
            <span className={`text-[11px] ${positive === true ? "text-success" : positive === false ? "text-error" : "text-muted-foreground"}`}>
              {sub}
            </span>
          </div>
        </div>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg} group-hover:scale-110 transition-transform`}>
          <Icon className={`w-4.5 h-4.5 ${iconColor}`} style={{ width: "1.125rem", height: "1.125rem" }} />
        </div>
      </div>
      <div className="flex items-center gap-0.5 mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] text-primary font-medium">View module</span>
        <ChevronRight className="w-3 h-3 text-primary" />
      </div>
    </div>
  );
}

/* ─── Role-specific student dashboard data ───────────────────────────── */
const studentGpa = [
  { month: "Sep", gpa: 2.8 }, { month: "Oct", gpa: 3.0 },
  { month: "Nov", gpa: 2.9 }, { month: "Dec", gpa: 3.1 },
  { month: "Jan", gpa: 3.2 }, { month: "Feb", gpa: 3.3 },
];
const studentAttendance = [
  { subject: "CS-301",  att: 78 }, { subject: "CS-302", att: 91 },
  { subject: "MATH-201",att: 85 }, { subject: "ENG-101", att: 72 },
  { subject: "PHY-201", att: 88 },
];

function StudentDashboard({ user }: { user: typeof MOCK_USERS["student"] }) {
  const navigate = useNavigate();
  return (
    <div className="space-y-5">
      {/* Personal card */}
      <div className="bg-card rounded-xl border border-border p-5 flex flex-col sm:flex-row gap-4">
        <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-xl flex-shrink-0">
          {user.name.split(" ").map(n => n[0]).join("").slice(0,2)}
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-foreground">{user.name}</h2>
          <div className="flex flex-wrap gap-3 mt-1">
            <span className="text-xs text-muted-foreground">{user.studentId}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{user.program}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">Semester {user.semester}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{user.department}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {[
            { label: "GPA", value: "3.30", color: "text-success" },
            { label: "Attendance", value: "82.8%", color: "text-warning" },
            { label: "Credits", value: "75/130", color: "text-info" },
          ].map(s => (
            <div key={s.label} className="bg-muted/40 rounded-lg px-3 py-2 text-center min-w-[70px]">
              <div className={`text-base font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* My KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { title: "Fee Status",     value: "PKR 45,000", sub: "Due Mar 31", positive: false, icon: DollarSign, iconBg: "bg-warning-muted", iconColor: "text-warning", link: "/app/finance" },
          { title: "Library Books",  value: "2 issued",   sub: "1 due in 3 days", positive: null, icon: BookOpen, iconBg: "bg-info-muted", iconColor: "text-info", link: "/app/library" },
          { title: "Next Exam",      value: "CS-302",     sub: "Mar 15, 9 AM", positive: null, icon: GraduationCap, iconBg: "bg-primary-muted", iconColor: "text-primary", link: "/app/exams" },
          { title: "Attendance Avg", value: "82.8%",      sub: "2 subjects at risk", positive: false, icon: TrendingUp, iconBg: "bg-error-muted", iconColor: "text-error", link: "/app/attendance" },
        ].map(s => (
          <div key={s.title} onClick={() => navigate(s.link)} className="bg-card rounded-xl border border-border p-4 cursor-pointer hover:shadow-md transition-all group">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">{s.title}</p>
                <p className="text-lg font-bold text-foreground mt-1">{s.value}</p>
                <div className="flex items-center gap-1 mt-1">
                  {s.positive === false && <ArrowDown className="w-3 h-3 text-error" />}
                  <span className={`text-[11px] ${s.positive === false ? "text-error" : "text-muted-foreground"}`}>{s.sub}</span>
                </div>
              </div>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.iconBg}`}>
                <s.icon className={`w-4 h-4 ${s.iconColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* GPA trend + attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-1">My GPA Trend</h3>
          <p className="text-xs text-muted-foreground mb-4">Semester performance</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={studentGpa} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215,20%,92%)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
              <YAxis domain={[2.5, 4.0]} tick={{ fontSize: 11, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(215,20%,88%)", fontSize: 11 }} />
              <Line type="monotone" dataKey="gpa" stroke="hsl(215,65%,28%)" strokeWidth={2.5} dot={{ r: 4 }} name="GPA" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-1">Attendance by Subject</h3>
          <p className="text-xs text-muted-foreground mb-4">This semester (%)</p>
          <div className="space-y-2.5">
            {studentAttendance.map(s => (
              <div key={s.subject} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground font-medium">{s.subject}</span>
                  <span className={`font-semibold ${s.att < 75 ? "text-error" : s.att < 85 ? "text-warning" : "text-success"}`}>{s.att}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${s.att}%`, background: s.att < 75 ? "hsl(0,72%,51%)" : s.att < 85 ? "hsl(38,92%,50%)" : "hsl(142,76%,36%)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming schedule */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" />Today's Schedule</h3>
        <div className="space-y-2">
          {[
            { time: "08:00", subject: "CS-301 — Data Structures", room: "CS-Block 201", type: "Lecture" },
            { time: "10:00", subject: "MATH-201 — Calculus II", room: "Block-B 105", type: "Lecture" },
            { time: "12:00", subject: "CS-302 Lab — OOP", room: "Lab-3", type: "Lab" },
            { time: "14:00", subject: "ENG-101 — Technical Writing", room: "Humanities 302", type: "Lecture" },
          ].map(cls => (
            <div key={cls.time} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/40 transition-colors">
              <div className="text-xs font-mono font-bold text-muted-foreground w-10 flex-shrink-0">{cls.time}</div>
              <div className="w-1 h-8 bg-primary rounded-full flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">{cls.subject}</p>
                <p className="text-[10px] text-muted-foreground">{cls.room}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${cls.type === "Lab" ? "bg-info-muted text-info" : "bg-primary-muted text-primary"}`}>{cls.type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FacultyDashboard({ user }: { user: typeof MOCK_USERS["faculty"] }) {
  const navigate = useNavigate();
  return (
    <div className="space-y-5">
      <div className="bg-card rounded-xl border border-border p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg flex-shrink-0">
          {user.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground">{user.name}</h2>
          <p className="text-xs text-muted-foreground">{user.department} · {user.employeeId}</p>
        </div>
        <div className="ml-auto flex gap-2">
          {[{ label: "Courses", value: "4" },{ label: "Students", value: "186" },{ label: "Pending Grades", value: "12" }].map(s => (
            <div key={s.label} className="bg-muted/40 rounded-lg px-3 py-2 text-center">
              <div className="text-base font-bold text-foreground">{s.value}</div>
              <div className="text-[10px] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { title: "Avg. Class Attendance", value: "79.6%", sub: "3 students below 65%", positive: false, icon: UserCheck, iconBg: "bg-warning-muted", iconColor: "text-warning", link: "/app/attendance" },
          { title: "Exams to Grade",        value: "2",     sub: "Due this week",         positive: null, icon: GraduationCap, iconBg: "bg-primary-muted", iconColor: "text-primary", link: "/app/exams" },
          { title: "Course Completion",     value: "68%",   sub: "4 courses active",      positive: true, icon: BookOpen, iconBg: "bg-success-muted", iconColor: "text-success", link: "/app/academics" },
          { title: "Student Complaints",    value: "1",     sub: "Pending response",      positive: false, icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error", link: "/app/communication" },
        ].map(s => (
          <div key={s.title} onClick={() => navigate(s.link)} className="bg-card rounded-xl border border-border p-4 cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">{s.title}</p>
                <p className="text-xl font-bold text-foreground mt-1">{s.value}</p>
                <div className="flex items-center gap-1 mt-1">
                  {s.positive === false && <ArrowDown className="w-3 h-3 text-error" />}
                  {s.positive === true  && <ArrowUp   className="w-3 h-3 text-success" />}
                  <span className={`text-[11px] ${s.positive === false ? "text-error" : s.positive === true ? "text-success" : "text-muted-foreground"}`}>{s.sub}</span>
                </div>
              </div>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.iconBg}`}><s.icon className={`w-4 h-4 ${s.iconColor}`} /></div>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">My Courses — Attendance Overview</h3>
        <div className="space-y-3">
          {[
            { course: "CS-301 Data Structures", section: "Sec A", students: 45, att: 79 },
            { course: "CS-302 OOP",             section: "Sec B", students: 42, att: 84 },
            { course: "CS-401 Algorithms",      section: "Sec A", students: 38, att: 91 },
            { course: "CS-201 Intro to CS",     section: "Sec C", students: 61, att: 71 },
          ].map(c => (
            <div key={c.course} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-foreground">{c.course} <span className="text-muted-foreground font-normal">({c.section})</span></span>
                  <span className={`font-semibold ${c.att < 75 ? "text-error" : c.att < 85 ? "text-warning" : "text-success"}`}>{c.att}% · {c.students} students</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${c.att}%`, background: c.att < 75 ? "hsl(0,72%,51%)" : c.att < 85 ? "hsl(38,92%,50%)" : "hsl(142,76%,36%)" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SpecialistDashboard({ role, user }: { role: AppRole; user: typeof MOCK_USERS["hr_manager"] }) {
  const navigate = useNavigate();
  const meta = ROLE_META[role];

  const ROLE_FOCUS: Partial<Record<AppRole, { stats: {title:string;value:string;sub:string;link:string;icon:React.ElementType;iconBg:string;iconColor:string}[]; primaryLink: string; primaryLabel: string }>> = {
    finance_officer: {
      primaryLink: "/app/finance", primaryLabel: "Open Finance Module",
      stats: [
        { title: "Total Collected (Feb)", value: "PKR 8.8M", sub: "94% of target", link: "/app/finance", icon: DollarSign, iconBg: "bg-success-muted", iconColor: "text-success" },
        { title: "Overdue Fees",          value: "390",       sub: "3.1% of total", link: "/app/finance", icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error" },
        { title: "Pending Invoices",      value: "24",        sub: "This month",    link: "/app/finance", icon: FileText, iconBg: "bg-warning-muted", iconColor: "text-warning" },
        { title: "Scholarships Active",   value: "182",       sub: "PKR 2.1M total",link: "/app/finance", icon: Users, iconBg: "bg-primary-muted", iconColor: "text-primary" },
      ],
    },
    librarian: {
      primaryLink: "/app/library", primaryLabel: "Open Library Module",
      stats: [
        { title: "Books Issued",   value: "284", sub: "38 overdue",          link: "/app/library", icon: BookOpen, iconBg: "bg-primary-muted", iconColor: "text-primary" },
        { title: "Overdue Fines",  value: "PKR 4,840", sub: "6 students",   link: "/app/library", icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error" },
        { title: "New Arrivals",   value: "12", sub: "This week",            link: "/app/library", icon: BookOpen, iconBg: "bg-info-muted", iconColor: "text-info" },
        { title: "Active Members", value: "9,840", sub: "Students + Faculty",link: "/app/library", icon: Users, iconBg: "bg-success-muted", iconColor: "text-success" },
      ],
    },
    hostel_manager: {
      primaryLink: "/app/hostel", primaryLabel: "Open Hostel Module",
      stats: [
        { title: "Occupancy",        value: "78%",  sub: "468/600 beds",    link: "/app/hostel", icon: Building2, iconBg: "bg-success-muted", iconColor: "text-success" },
        { title: "Open Complaints",  value: "3",    sub: "1 critical",      link: "/app/hostel", icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error" },
        { title: "Pending Requests", value: "8",    sub: "Room changes",    link: "/app/hostel", icon: FileText, iconBg: "bg-warning-muted", iconColor: "text-warning" },
        { title: "Vacancies",        value: "132",  sub: "Available beds",  link: "/app/hostel", icon: Building2, iconBg: "bg-info-muted", iconColor: "text-info" },
      ],
    },
    transport_manager: {
      primaryLink: "/app/transport", primaryLabel: "Open Transport Module",
      stats: [
        { title: "Active Routes",   value: "8",      sub: "2 under maintenance", link: "/app/transport", icon: Bus, iconBg: "bg-primary-muted", iconColor: "text-primary" },
        { title: "Fee Overdue",     value: "2",      sub: "Sara K., Usman R.",   link: "/app/transport", icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error" },
        { title: "Avg Utilization", value: "82.8%",  sub: "+3.2% this month",   link: "/app/transport", icon: TrendingUp, iconBg: "bg-success-muted", iconColor: "text-success" },
        { title: "Fuel Cost (Feb)", value: "PKR 139K",sub: "+3% vs Jan",         link: "/app/transport", icon: BarChart2, iconBg: "bg-warning-muted", iconColor: "text-warning" },
      ],
    },
    hr_manager: {
      primaryLink: "/app/hr", primaryLabel: "Open HR Module",
      stats: [
        { title: "Total Staff",       value: "1,002", sub: "684 faculty, 318 staff", link: "/app/hr", icon: Users, iconBg: "bg-primary-muted", iconColor: "text-primary" },
        { title: "Pending Leaves",    value: "7",     sub: "2 urgent approvals",     link: "/app/hr", icon: UserCheck, iconBg: "bg-warning-muted", iconColor: "text-warning" },
        { title: "Open Positions",    value: "12",    sub: "4 urgent",               link: "/app/hr", icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error" },
        { title: "On Leave Today",    value: "7",     sub: "Faculty & staff",        link: "/app/hr", icon: Calendar, iconBg: "bg-info-muted", iconColor: "text-info" },
      ],
    },
    admissions_officer: {
      primaryLink: "/app/admissions", primaryLabel: "Open Admissions Module",
      stats: [
        { title: "New Applications",   value: "24",  sub: "8 shortlisted",    link: "/app/admissions", icon: ClipboardList, iconBg: "bg-warning-muted", iconColor: "text-warning" },
        { title: "Under Review",       value: "11",  sub: "Pending decision", link: "/app/admissions", icon: FileText, iconBg: "bg-primary-muted", iconColor: "text-primary" },
        { title: "Accepted (Feb)",     value: "38",  sub: "+12% this month",  link: "/app/admissions", icon: CheckCircle2, iconBg: "bg-success-muted", iconColor: "text-success" },
        { title: "Rejected",           value: "9",   sub: "Incomplete docs",  link: "/app/admissions", icon: AlertTriangle, iconBg: "bg-error-muted", iconColor: "text-error" },
      ],
    },
  };

  const focus = ROLE_FOCUS[role];

  return (
    <div className="space-y-5">
      <div className="bg-card rounded-xl border border-border p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg flex-shrink-0">
          {user.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
        </div>
        <div className="flex-1">
          <h2 className="text-base font-bold text-foreground">{user.name}</h2>
          <p className="text-xs text-muted-foreground">{meta.label} · {user.department ?? "University"}</p>
        </div>
        <div className={`text-xs px-3 py-1.5 rounded-full font-semibold bg-primary-muted ${meta.color}`}>
          {meta.label}
        </div>
        {focus && (
          <button onClick={() => navigate(focus.primaryLink)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-all">
            {focus.primaryLabel} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {focus && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {focus.stats.map(s => (
            <div key={s.title} onClick={() => navigate(s.link)} className="bg-card rounded-xl border border-border p-4 cursor-pointer hover:shadow-md transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">{s.title}</p>
                  <p className="text-xl font-bold text-foreground mt-1">{s.value}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{s.sub}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.iconBg}`}><s.icon className={`w-4 h-4 ${s.iconColor}`} /></div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-card rounded-xl border border-border p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Your Access Scope</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {(["Dashboard", "Students", "Communication", "Settings", "Notifications", focus?.primaryLabel?.replace("Open ","")?.replace(" Module","")].filter(Boolean) as string[]).map(item => (
            <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3.5 h-3.5 text-success flex-shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── main page ──────────────────────────────────────────────────────── */
export default function Dashboard() {
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();
  const { user: authUser } = useAuth();
  const { kpis, loading: kpisLoading } = useLiveKpis();
  const { feed: activityFeed, connected: rtConnected } = useRealtimeActivity();
  const [activityLimit, setActivityLimit] = useState(5);
  const [role, setRole] = useState<AppRole>("super_admin");

  useEffect(() => {
    // Use real auth role if available, fallback to localStorage
    if (authUser?.role) {
      setRole(authUser.role);
    } else {
      const r = (localStorage.getItem("ums_role") as AppRole) || "super_admin";
      setRole(r);
    }
  }, [authUser]);

  const user = MOCK_USERS[role];
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  /* ── Role-specific views ── */
  if (role === "student") {
    return (
      <AppLayout title="My Dashboard">
        <StudentDashboard user={MOCK_USERS["student"]} />
      </AppLayout>
    );
  }
  if (role === "faculty" || role === "hod") {
    return (
      <AppLayout title="Faculty Dashboard">
        <FacultyDashboard user={MOCK_USERS["faculty"]} />
      </AppLayout>
    );
  }
  if (["finance_officer","librarian","hostel_manager","transport_manager","hr_manager","admissions_officer","exam_officer","registrar"].includes(role)) {
    return (
      <AppLayout title={`${ROLE_META[role].label} Dashboard`}>
        <SpecialistDashboard role={role} user={user as typeof MOCK_USERS["hr_manager"]} />
      </AppLayout>
    );
  }

  // Super Admin / default admin view
  return (
    <AppLayout title="Dashboard">
      <div className="space-y-5">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-foreground">University Overview</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Spring Semester 2025 · Academic Year 2024–25</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {unreadCount > 0 && (
              <button
                onClick={() => navigate("/app/notifications")}
                className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full bg-error-muted text-error font-medium hover:bg-error hover:text-white transition-colors"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{unreadCount} unread alerts</span>
              </button>
            )}
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-card border border-border rounded-lg px-2.5 py-1.5">
              <Clock className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="font-medium text-foreground">{timeStr}</span>
              <span className="hidden sm:inline">· {dateStr}</span>
            </div>
          </div>
        </div>

        {/* ── Alert Strip ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
          {alertStrip.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.label}
                onClick={() => navigate(a.link)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border text-left hover:shadow-sm transition-all ${a.bg}`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${a.color}`} />
                <span className={`text-xs font-medium leading-snug ${a.color}`}>{a.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Module KPI Cards (live) ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { title: "Total Students",      value: <KpiVal v={kpis.totalStudents}      loading={kpisLoading} />,                      sub: "Active enrollments",          positive: true as const,  icon: Users,        iconBg: "bg-primary-muted",  iconColor: "text-primary",  link: "/app/students" },
            { title: "Pending Admissions",  value: <KpiVal v={kpis.pendingAdmissions}  loading={kpisLoading} />,                      sub: "Awaiting review",             positive: null,           icon: ClipboardList,iconBg: "bg-warning-muted",  iconColor: "text-warning",  link: "/app/admissions" },
            { title: "Overdue Invoices",    value: <KpiVal v={kpis.overdueInvoices}    loading={kpisLoading} />,                      sub: "Fee collection at risk",      positive: false as const, icon: DollarSign,   iconBg: "bg-error-muted",    iconColor: "text-error",    link: "/app/finance" },
            { title: "Pending HR Leaves",   value: <KpiVal v={kpis.pendingLeaves}      loading={kpisLoading} />,                      sub: "Awaiting approval",           positive: null,           icon: UserCheck,    iconBg: "bg-primary-muted",  iconColor: "text-primary",  link: "/app/hr" },
            { title: "Avg. Attendance",     value: <KpiVal v={kpis.avgAttendance}      loading={kpisLoading} suffix="%" />,           sub: `${kpisLoading ? "…" : kpis.belowAttendance} below threshold`, positive: true as const,  icon: TrendingUp,   iconBg: "bg-success-muted",  iconColor: "text-success",  link: "/app/attendance" },
            { title: "Library Fines (PKR)", value: <KpiVal v={kpis.overdueLibraryFines} loading={kpisLoading} />,                    sub: "Active overdue fines",        positive: false as const, icon: BookOpen,     iconBg: "bg-info-muted",     iconColor: "text-info",     link: "/app/library" },
            { title: "Upcoming Exams",      value: <KpiVal v={kpis.upcomingExams}      loading={kpisLoading} />,                      sub: "Scheduled this semester",     positive: null,           icon: GraduationCap,iconBg: "bg-primary-muted",  iconColor: "text-primary",  link: "/app/exams" },
            { title: "Hostel Complaints",   value: "—",                                                                               sub: "Check hostel module",         positive: false as const, icon: Building2,    iconBg: "bg-error-muted",    iconColor: "text-error",    link: "/app/hostel" },
          ].map((s) => (
            <ModuleStatCard key={s.title} {...s} />
          ))}
        </div>

        {/* ── Charts row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Enrollment trend */}
          <div className="lg:col-span-2 bg-card rounded-xl border border-border p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Student Enrollment Trend</h3>
                <p className="text-xs text-muted-foreground">Monthly active enrollment</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-success-muted text-success font-medium flex items-center gap-1">
                <ArrowUp className="w-3 h-3" /> +4.2%
              </span>
            </div>
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={enrollmentData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="hsl(215,65%,28%)" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="hsl(215,65%,28%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(215,20%,92%)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(215,20%,88%)", fontSize: 11 }} />
                <Area type="monotone" dataKey="students" stroke="hsl(215,65%,28%)" strokeWidth={2} fill="url(#enrollGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Department distribution */}
          <div className="bg-card rounded-xl border border-border p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-foreground mb-1">By Department</h3>
            <p className="text-xs text-muted-foreground mb-2">Student distribution</p>
            <div className="flex gap-4 items-center">
              <PieChart width={110} height={110} className="flex-shrink-0">
                <Pie data={deptData} cx={50} cy={50} innerRadius={30} outerRadius={52} paddingAngle={2} dataKey="value">
                  {deptData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
              <div className="space-y-1.5 flex-1 min-w-0">
                {deptData.slice(0, 5).map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-muted-foreground truncate">{d.name}</span>
                    </div>
                    <span className="font-medium text-foreground ml-1 flex-shrink-0">{d.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom section: Fee chart + Activity Feed + Quick Stats ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Fee collection chart */}
          <div className="bg-card rounded-xl border border-border p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-foreground mb-1">Fee Collection</h3>
            <p className="text-xs text-muted-foreground mb-3">Collected vs Target (M PKR)</p>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={feeData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(215,20%,92%)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(215,20%,88%)", fontSize: 11 }} />
                <Bar dataKey="target"    fill="hsl(215,20%,90%)"  radius={[4,4,0,0]} name="Target" />
                <Bar dataKey="collected" fill="hsl(215,65%,28%)" radius={[4,4,0,0]} name="Collected" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Activity feed — realtime */}
          <div className="lg:col-span-2 bg-card rounded-xl border border-border p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Recent Activity</h3>
                {/* Live indicator */}
                <span
                  title={rtConnected ? "Live — receiving realtime updates" : "Connecting to realtime…"}
                  className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full border transition-colors ${
                    rtConnected
                      ? "bg-success-muted text-success border-success/20"
                      : "bg-muted text-muted-foreground border-border"
                  }`}
                >
                  {rtConnected ? (
                    <>
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-success" />
                      </span>
                      Live
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-2.5 h-2.5" />
                      Connecting
                    </>
                  )}
                </span>
              </div>
              <button
                onClick={() => navigate("/app/notifications")}
                className="text-[11px] text-primary font-medium hover:underline flex items-center gap-0.5"
              >
                View all <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-0 divide-y divide-border">
              {activityFeed.slice(0, activityLimit).map((act) => {
                const Icon = act.icon;
                return (
                  <div
                    key={act.id}
                    onClick={() => navigate(act.link)}
                    className={`flex items-start gap-3 py-2.5 cursor-pointer hover:bg-muted/40 -mx-2 px-2 rounded-lg transition-all group ${
                      act.isNew ? "animate-pulse bg-primary-muted/30" : ""
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${act.bg} ${act.isNew ? "ring-2 ring-primary/30" : ""}`}>
                      <Icon className={`w-3.5 h-3.5 ${act.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground leading-snug">{act.text}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[10px] font-medium text-primary">{act.module}</span>
                        <span className="text-[10px] text-muted-foreground">· {act.time}</span>
                        {act.isNew && (
                          <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-primary text-primary-foreground uppercase tracking-wide">New</span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                  </div>
                );
              })}
            </div>
            {activityLimit < activityFeed.length && (
              <button
                onClick={() => setActivityLimit(prev => Math.min(prev + 5, activityFeed.length))}
                className="mt-3 w-full text-[11px] text-muted-foreground hover:text-foreground font-medium py-1.5 border border-dashed border-border rounded-lg transition-colors hover:border-primary hover:text-primary"
              >
                Show {Math.min(5, activityFeed.length - activityLimit)} more activities ({activityFeed.length - activityLimit} remaining)
              </button>
            )}
          </div>
        </div>

        {/* ── Quick stats strip ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickStats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-card rounded-xl border border-border p-3 sm:p-4 flex items-center gap-2 sm:gap-3 hover:shadow-md transition-shadow"
              >
                <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${item.color} flex-shrink-0`} />
                <div className="min-w-0">
                  <div className="text-lg sm:text-xl font-bold text-foreground">{item.value}</div>
                  <div className="text-[10px] sm:text-[11px] font-medium text-foreground/80 leading-tight">{item.label}</div>
                  <div className="text-[10px] text-muted-foreground hidden sm:block">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </AppLayout>
  );
}

