import { useState, useEffect } from "react";
import {
  Search, Filter, Download, Plus, Eye, Pencil, Trash2,
  ChevronLeft, ChevronRight, UserCheck, AlertCircle, Clock, Lock, X,
} from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/backendClient";
import type { Student } from "@/types";

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  active:    { label: "Active",     className: "bg-success-muted text-success" },
  suspended: { label: "Suspended",  className: "bg-error-muted text-error"     },
  graduated: { label: "Graduated",  className: "bg-primary-muted text-primary" },
  on_leave:  { label: "On Leave",   className: "bg-warning-muted text-warning" },
};

const FEE_BADGE: Record<string, { label: string; className: string }> = {
  paid:    { label: "Paid",    className: "bg-success-muted text-success" },
  pending: { label: "Pending", className: "bg-warning-muted text-warning" },
  overdue: { label: "Overdue", className: "bg-error-muted text-error"    },
};

const DEPARTMENTS = ["Computer Science", "Business", "Engineering", "Medicine", "Law", "Arts"];
const PROGRAMS    = ["BSCS", "BSIT", "BBA", "MBA", "BE Civil", "BE Electrical", "MBBS", "Pharm-D", "LLB", "BA English"];

// ─── Add Student Dialog ─────────────────────────────────────────────────────
function AddStudentDialog({ open, onClose, onAdd }: {
  open: boolean;
  onClose: () => void;
  onAdd: (s: Student) => void;
}) {
  const { toast } = useToast();
  const empty = { name: "", email: "", department: DEPARTMENTS[0], program: PROGRAMS[0], semester: "1" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim())  e.name  = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const newStudent: Student = {
      id: "",
      studentId: `STU-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      name: form.name,
      email: form.email,
      department: form.department,
      program: form.program,
      semester: Number(form.semester),
      status: "active",
      feeStatus: "pending",
      attendance: 0,
      gpa: 0,
      enrolledDate: new Date().toISOString().split("T")[0],
    };
    onAdd(newStudent);
    setForm(empty);
    setErrors({});
    onClose();
  };

  const field = (label: string, key: keyof typeof form, type = "text", placeholder = "") => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        placeholder={placeholder}
        className={`w-full px-3 py-2 rounded-lg border text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all ${errors[key] ? "border-error" : "border-input"}`}
      />
      {errors[key] && <p className="mt-1 text-[11px] text-error">{errors[key]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div>
            <div className="text-sm font-semibold text-foreground">Add New Student</div>
            <div className="text-[11px] text-muted-foreground">Enroll a new student into the system</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* Body */}
        <div className="p-5 space-y-4">
          {field("Full Name", "name", "text", "e.g. Muhammad Ali")}
          {field("Email Address", "email", "email", "e.g. ali@student.edu")}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Department</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Program</label>
              <select value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="w-1/2">
            <label className="block text-xs font-semibold text-foreground mb-1">Starting Semester</label>
            <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
              {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
        </div>
        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSubmit} className="px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">
            Enroll Student
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── View Student Dialog ─────────────────────────────────────────────────────
function ViewStudentDialog({ student, onClose }: { student: Student | null; onClose: () => void }) {
  if (!student) return null;
  return (
    <Dialog open={!!student} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold flex-shrink-0">
              {student.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">{student.name}</div>
              <div className="text-[11px] text-muted-foreground font-mono">{student.studentId}</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 grid grid-cols-2 gap-3">
          {[
            ["Email", student.email], ["Department", student.department],
            ["Program", student.program], ["Semester", `Semester ${student.semester}`],
            ["GPA", student.gpa.toFixed(2)], ["Attendance", `${student.attendance}%`],
            ["Enrolled", student.enrolledDate], ["Fee Status", student.feeStatus],
          ].map(([label, val]) => (
            <div key={label} className="bg-muted/40 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">{label}</div>
              <div className="text-sm font-semibold text-foreground capitalize">{val}</div>
            </div>
          ))}
        </div>
        <div className="px-5 pb-4 flex items-center gap-2">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_BADGE[student.status]?.className}`}>{STATUS_BADGE[student.status]?.label}</span>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${FEE_BADGE[student.feeStatus]?.className}`}>Fee: {FEE_BADGE[student.feeStatus]?.label}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Student Dialog ──────────────────────────────────────────────────────
function EditStudentDialog({ student, onClose, onSave }: { student: Student | null; onClose: () => void; onSave: (s: Student) => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState<Student | null>(null);

  // Sync form with incoming student (when dialog opens)
  if (student && (!form || form.id !== student.id)) setForm({ ...student });

  if (!student || !form) return null;

  const handleSave = () => {
    onSave(form);
    toast({ title: "Student updated", description: `${form.name}'s record has been saved.` });
    onClose();
  };

  const inp = (label: string, key: keyof Student, type = "text") => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1">{label}</label>
      <input type={type} value={String(form[key])} onChange={e => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value })}
        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
    </div>
  );

  return (
    <Dialog open={!!student} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div>
            <div className="text-sm font-semibold text-foreground">Edit Student</div>
            <div className="text-[11px] text-muted-foreground">{student.studentId}</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
          {inp("Full Name", "name")}
          {inp("Email", "email", "email")}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Department</label>
              <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Program</label>
              <select value={form.program} onChange={e => setForm({ ...form, program: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {PROGRAMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Student["status"] })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {["active","suspended","graduated","on_leave"].map(s => <option key={s} value={s}>{s.replace("_"," ")}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Fee Status</label>
              <select value={form.feeStatus} onChange={e => setForm({ ...form, feeStatus: e.target.value as Student["feeStatus"] })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {["paid","pending","overdue"].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {inp("GPA", "gpa", "number")}
            {inp("Attendance (%)", "attendance", "number")}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">Save Changes</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Delete Confirm Dialog ────────────────────────────────────────────────────
function DeleteConfirmDialog({ name, onClose, onConfirm }: { name: string; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <div className="p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-error-muted flex items-center justify-center mx-auto">
            <Trash2 className="w-5 h-5 text-error" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">Remove Student?</div>
            <div className="text-xs text-muted-foreground mt-1">This will permanently remove <span className="font-semibold text-foreground">{name}</span> from the system. This action cannot be undone.</div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2 rounded-lg bg-error text-error-foreground text-sm font-medium hover:opacity-90 transition-all">Delete</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Students() {
  const { role, user } = useAuth();
  const [search, setSearch]             = useState("");
  const [deptFilter, setDeptFilter]     = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage]                 = useState(1);
  const [students, setStudents]         = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [saving, setSaving]             = useState(false);
  const [addOpen, setAddOpen]           = useState(false);
  const [viewStudent, setViewStudent]   = useState<Student | null>(null);
  const [editStudent, setEditStudent]   = useState<Student | null>(null);
  const [deleteStudent, setDeleteStudent] = useState<Student | null>(null);
  const { toast } = useToast();
  const perPage = 8;

  const mapRow = (s: Record<string, unknown>): Student => ({
    id: s.id as string,
    studentId: s.student_id as string,
    name: s.name as string,
    email: s.email as string,
    department: s.department as string,
    program: s.program as string,
    semester: s.semester as number,
    status: s.status as Student["status"],
    feeStatus: s.fee_status as Student["feeStatus"],
    attendance: Number(s.attendance ?? 0),
    gpa: Number(s.gpa ?? 0),
    enrolledDate: s.enrolled_date as string,
  });

  const loadStudents = async () => {
    try {
      const { data } = await db.from("students").select("*").order("name");
      if (data) setStudents(data.map(mapRow));
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => { loadStudents(); }, []);

  // Live summary counts derived from loaded data
  const liveStats = {
    total:   students.length,
    active:  students.filter(s => s.status === "active").length,
    overdue: students.filter(s => s.feeStatus === "overdue").length,
    onLeave: students.filter(s => s.status === "on_leave").length,
  };

  const handleAdd = async (s: Student) => {
    setSaving(true);
    const { error } = await db.from("students").insert({
      student_id:    s.studentId,
      name:          s.name,
      email:         s.email,
      department:    s.department,
      program:       s.program,
      semester:      s.semester,
      status:        s.status,
      fee_status:    s.feeStatus,
      gpa:           s.gpa,
      attendance:    s.attendance,
      enrolled_date: s.enrolledDate,
    });
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Student added", description: `${s.name} has been enrolled.` });
    loadStudents();
  };

  const handleSave = async (updated: Student) => {
    setSaving(true);
    const { error } = await db.from("students").update({
      name:       updated.name,
      email:      updated.email,
      department: updated.department,
      program:    updated.program,
      semester:   updated.semester,
      status:     updated.status,
      fee_status: updated.feeStatus,
      gpa:        updated.gpa,
      attendance: updated.attendance,
    }).eq("id", updated.id);
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Student updated", description: `${updated.name}'s record has been saved.` });
    setEditStudent(null);
    loadStudents();
  };

  const handleDelete = async () => {
    if (!deleteStudent) return;
    setSaving(true);
    const { error } = await db.from("students").delete().eq("id", deleteStudent.id);
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Student removed", description: `${deleteStudent.name} has been removed.` });
    setDeleteStudent(null);
    loadStudents();
  };

  const isStudent = role === "student";
  const isFaculty = role === "faculty" || role === "hod";
  const isAdmin   = role === "super_admin" || role === "registrar";

  const scopedStudents: Student[] = isStudent
    ? students.filter((s) => s.name === user?.name || s.email === user?.email)
    : isFaculty
    ? students.filter((s) => s.department === (user?.department ?? "Computer Science"))
    : students;

  const filtered = scopedStudents.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchDept   = deptFilter === "all"   || s.department === deptFilter;
    const matchStatus = statusFilter === "all" || s.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  const total      = filtered.length;
  const paginated  = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(total / perPage);
  const departments = [...new Set(scopedStudents.map((s) => s.department))];

  // ── Student self-view (profile card) ───────────────────────────────
  if (isStudent) {
    const me = scopedStudents[0];
    if (!me) return (
      <AppLayout title="Students">
        <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">No record found.</div>
      </AppLayout>
    );
    return (
      <AppLayout title="My Profile">
        <div className="space-y-5 max-w-2xl">
          <div>
            <h2 className="text-xl font-semibold text-foreground">My Student Profile</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Your personal academic record</p>
          </div>

          {/* Profile card */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="h-24 gradient-primary" />
            <div className="px-6 pb-6">
              <div className="flex items-end gap-4 -mt-10 mb-4">
                <div className="w-20 h-20 rounded-2xl gradient-primary border-4 border-card flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-lg">
                  {me.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="pb-1">
                  <h3 className="text-lg font-bold text-foreground">{me.name}</h3>
                  <p className="text-sm text-muted-foreground">{me.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Student ID",  value: me.studentId },
                  { label: "Program",     value: me.program   },
                  { label: "Department",  value: me.department },
                  { label: "Semester",    value: `Semester ${me.semester}` },
                  { label: "GPA",         value: me.gpa.toFixed(2) },
                  { label: "Attendance",  value: `${me.attendance}%` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-muted/40 rounded-lg p-3">
                    <div className="text-[11px] text-muted-foreground uppercase tracking-wide mb-0.5">{label}</div>
                    <div className="text-sm font-semibold text-foreground">{value}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mt-4">
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${STATUS_BADGE[me.status].className}`}>
                  {STATUS_BADGE[me.status].label}
                </span>
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${FEE_BADGE[me.feeStatus].className}`}>
                  Fee: {FEE_BADGE[me.feeStatus].label}
                </span>
              </div>
            </div>
          </div>

          {/* Attendance bar */}
          <div className="bg-card rounded-xl border border-border p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Attendance</span>
              <span className={`text-sm font-bold ${me.attendance >= 75 ? "text-success" : "text-error"}`}>{me.attendance}%</span>
            </div>
            <div className="h-2.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${me.attendance >= 75 ? "bg-success" : me.attendance >= 60 ? "bg-warning" : "bg-error"}`}
                style={{ width: `${me.attendance}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {me.attendance >= 75 ? "Attendance requirement met (≥75%)" : "⚠ Below 75% minimum requirement"}
            </p>
          </div>
        </div>
      </AppLayout>
    );
  }

  // ── Faculty / Admin / Staff table view ─────────────────────────────
  const scopeLabel = isFaculty
    ? `Computer Science Department (${total} students)`
    : `${total} students found`;

  const showAdminStats = isAdmin || (!isStudent && !isFaculty);

  return (
    <AppLayout title="Students">
      {/* All dialogs lifted to page level — no ref forwarding issues */}
      <AddStudentDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={(s) => setStudents((prev) => [s, ...prev])} />
      <ViewStudentDialog student={viewStudent} onClose={() => setViewStudent(null)} />
      <EditStudentDialog student={editStudent} onClose={() => setEditStudent(null)} onSave={handleSave} />
      {deleteStudent && <DeleteConfirmDialog name={deleteStudent.name} onClose={() => setDeleteStudent(null)} onConfirm={handleDelete} />}

      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-foreground">Student Directory</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
              {isFaculty && <Lock className="w-3 h-3" />}
              {scopeLabel}
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-xs sm:text-sm font-medium hover:opacity-90 transition-all flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Student</span>
              <span className="sm:hidden">Add</span>
            </button>
          )}
        </div>

        {/* Summary cards — admin/staff only */}
        {showAdminStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Total Enrolled", value: liveStats.total,   icon: UserCheck,   color: "bg-primary-muted text-primary"   },
              { label: "Active",         value: liveStats.active,  icon: UserCheck,   color: "bg-success-muted text-success"   },
              { label: "Fee Overdue",    value: liveStats.overdue, icon: AlertCircle, color: "bg-error-muted text-error"       },
              { label: "On Leave",       value: liveStats.onLeave, icon: Clock,       color: "bg-warning-muted text-warning"   },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="bg-card rounded-xl border border-border p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${card.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-bold text-foreground">
                      {loadingStudents ? "—" : card.value.toLocaleString()}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-muted-foreground">{card.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Faculty scope banner */}
        {isFaculty && (
          <div className="bg-info-muted border border-info/20 rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-info">
            <Lock className="w-3.5 h-3.5 flex-shrink-0" />
            Showing only students enrolled in your department (Computer Science).
          </div>
        )}

        {/* Filters */}
        <div className="bg-card rounded-xl border border-border p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by name, ID, email…"
                className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1 min-w-0"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={deptFilter}
                onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
                className="flex-1 sm:flex-none px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 min-w-0"
              >
                <option value="all">All Depts</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="flex-1 sm:flex-none px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 min-w-0"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="on_leave">On Leave</option>
                <option value="graduated">Graduated</option>
              </select>
              <button className="flex items-center gap-1 px-3 py-2 rounded-lg border border-input bg-card text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0">
                <Filter className="w-4 h-4" />
                <span className="hidden sm:inline">More Filters</span>
              </button>
              <button className="flex items-center gap-1 px-3 py-2 rounded-lg border border-input bg-card text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0 sm:ml-auto">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile card list (< sm) ── */}
        <div className="sm:hidden space-y-2">
          {paginated.map((s) => (
            <div key={s.id} className="bg-card rounded-xl border border-border p-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold flex-shrink-0">
                  {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium text-foreground truncate">{s.name}</div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_BADGE[s.status].className}`}>
                      {STATUS_BADGE[s.status].label}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">{s.studentId} · {s.program}</div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${FEE_BADGE[s.feeStatus].className}`}>
                      {FEE_BADGE[s.feeStatus].label}
                    </span>
                    <span className="text-[11px] text-muted-foreground">GPA {s.gpa.toFixed(2)}</span>
                    <span className="text-[11px] text-muted-foreground">{s.attendance}% att.</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border justify-end">
                <button title="View" onClick={() => setViewStudent(s)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                {isAdmin && (
                  <>
                    <button title="Edit" onClick={() => setEditStudent(s)} className="p-1.5 rounded hover:bg-warning-muted text-muted-foreground hover:text-warning transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button title="Delete" onClick={() => setDeleteStudent(s)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ── Desktop/tablet table (≥ sm) ── */}
        <div className="hidden sm:block bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Student</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">ID</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Department</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Program / Sem</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden xl:table-cell">GPA</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Attend.</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Fee</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold flex-shrink-0">
                          {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-foreground">{s.name}</div>
                          <div className="text-[11px] text-muted-foreground">{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-muted-foreground">{s.studentId}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-foreground">{s.department}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="text-sm text-foreground">{s.program}</div>
                      <div className="text-[11px] text-muted-foreground">Semester {s.semester}</div>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <span className={`text-sm font-semibold ${s.gpa >= 3.5 ? "text-success" : s.gpa >= 2.5 ? "text-foreground" : "text-error"}`}>
                        {s.gpa.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden w-12">
                          <div
                            className={`h-full rounded-full ${s.attendance >= 75 ? "bg-success" : s.attendance >= 60 ? "bg-warning" : "bg-error"}`}
                            style={{ width: `${s.attendance}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{s.attendance}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_BADGE[s.status].className}`}>
                        {STATUS_BADGE[s.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${FEE_BADGE[s.feeStatus].className}`}>
                        {FEE_BADGE[s.feeStatus].label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5">
                        <button title="View" onClick={() => setViewStudent(s)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <>
                            <button title="Edit" onClick={() => setEditStudent(s)} className="p-1.5 rounded hover:bg-warning-muted text-muted-foreground hover:text-warning transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button title="Delete" onClick={() => setDeleteStudent(s)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Showing {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-1.5 rounded border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                    p === page ? "gradient-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile pagination */}
        <div className="sm:hidden flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">
            {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}
              className="p-2 rounded border border-border hover:bg-muted disabled:opacity-40 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-foreground">{page} / {totalPages}</span>
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}
              className="p-2 rounded border border-border hover:bg-muted disabled:opacity-40 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

