import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Users, ClipboardList, DollarSign, Search, Filter,
  Eye, Pencil, Trash2, Check, X, ChevronDown, TrendingUp, TrendingDown,
  Phone, Mail, Building2, Calendar, Download, Plus,
  UserCheck, UserX, Clock, AlertCircle, Briefcase,
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { db } from "@/lib/backendClient";

// ─── Types ─────────────────────────────────────────────────────────────────
export interface Employee {
  id: string;
  empId: string;
  name: string;
  designation: string;
  department: string;
  type: "permanent" | "contract" | "visiting" | "adjunct";
  status: "active" | "on_leave" | "terminated";
  email: string;
  phone: string;
  joinDate: string;
  salary: number;
  avatar: string;
  gender: "male" | "female";
}

export interface LeaveRequest {
  id: string;
  empId: string;
  empName: string;
  department: string;
  leaveType: "annual" | "sick" | "casual" | "maternity" | "paternity" | "unpaid";
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  appliedOn: string;
  avatar: string;
}

const PAYROLL_MONTHS = [
  { month: "Oct 2024", totalGross: 1850000, totalDeductions: 185000, totalNet: 1665000, employees: 12, status: "paid" },
  { month: "Nov 2024", totalGross: 1872000, totalDeductions: 188000, totalNet: 1684000, employees: 12, status: "paid" },
  { month: "Dec 2024", totalGross: 1895000, totalDeductions: 190000, totalNet: 1705000, employees: 12, status: "paid" },
  { month: "Jan 2025", totalGross: 1895000, totalDeductions: 192000, totalNet: 1703000, employees: 12, status: "paid" },
  { month: "Feb 2025", totalGross: 1920000, totalDeductions: 193000, totalNet: 1727000, employees: 12, status: "paid" },
  { month: "Mar 2025", totalGross: 1940000, totalDeductions: 195000, totalNet: 1745000, employees: 12, status: "processing" },
];

const DEPT_PAYROLL = [
  { dept: "CS", amount: 480000 },
  { dept: "Math", amount: 250000 },
  { dept: "Finance", amount: 190000 },
  { dept: "Admin", amount: 310000 },
  { dept: "IT", amount: 130000 },
  { dept: "Library", amount: 140000 },
];

const TYPE_COLORS: Record<Employee["type"], { bg: string; color: string; label: string }> = {
  permanent: { bg: "hsl(var(--success-muted))", color: "hsl(var(--success))", label: "Permanent" },
  contract: { bg: "hsl(var(--info-muted))", color: "hsl(var(--info))", label: "Contract" },
  visiting: { bg: "hsl(var(--warning-muted))", color: "hsl(var(--warning))", label: "Visiting" },
  adjunct: { bg: "hsl(var(--accent-muted))", color: "hsl(var(--accent-foreground))", label: "Adjunct" },
};

const STATUS_COLORS: Record<Employee["status"], { bg: string; color: string; label: string; icon: React.ReactNode }> = {
  active: { bg: "hsl(var(--success-muted))", color: "hsl(var(--success))", label: "Active", icon: <UserCheck className="w-3 h-3" /> },
  on_leave: { bg: "hsl(var(--warning-muted))", color: "hsl(var(--warning))", label: "On Leave", icon: <Clock className="w-3 h-3" /> },
  terminated: { bg: "hsl(var(--error-muted))", color: "hsl(var(--error))", label: "Terminated", icon: <UserX className="w-3 h-3" /> },
};

const LEAVE_TYPE_LABELS: Record<LeaveRequest["leaveType"], string> = {
  annual: "Annual", sick: "Sick", casual: "Casual",
  maternity: "Maternity", paternity: "Paternity", unpaid: "Unpaid",
};
const LEAVE_TYPE_COLORS: Record<LeaveRequest["leaveType"], { bg: string; color: string }> = {
  annual: { bg: "hsl(var(--primary-muted))", color: "hsl(var(--primary))" },
  sick: { bg: "hsl(var(--error-muted))", color: "hsl(var(--error))" },
  casual: { bg: "hsl(var(--info-muted))", color: "hsl(var(--info))" },
  maternity: { bg: "hsl(var(--accent-muted))", color: "hsl(var(--accent-foreground))" },
  paternity: { bg: "hsl(var(--success-muted))", color: "hsl(var(--success))" },
  unpaid: { bg: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))" },
};

// ─── KPI Card ──────────────────────────────────────────────────────────────
function KPICard({ label, value, sub, icon, bg, color }: {
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; bg: string; color: string;
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <div>
          <div className="text-xl font-bold leading-tight">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
          {sub && <div className="text-[11px] font-medium mt-0.5" style={{ color }}>{sub}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Employee Avatar ───────────────────────────────────────────────────────
function Avatar({ initials, size = "md" }: { initials: string; size?: "sm" | "md" | "lg" }) {
  const s = size === "sm" ? "w-7 h-7 text-[10px]" : size === "lg" ? "w-12 h-12 text-base" : "w-9 h-9 text-xs";
  return (
    <div className={`${s} rounded-full flex items-center justify-center font-bold flex-shrink-0`}
      style={{ background: "hsl(var(--primary-muted))", color: "hsl(var(--primary))" }}>
      {initials}
    </div>
  );
}

// ─── Employee Directory Tab ────────────────────────────────────────────────
function EmployeeDirectory({ onAddEmployee }: { onAddEmployee: () => void }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [viewEmp, setViewEmp] = useState<Employee | null>(null);
  const [editEmp, setEditEmp] = useState<Employee | null>(null);
  const [deleteEmp, setDeleteEmp] = useState<Employee | null>(null);

  useEffect(() => {
    db.from("employees").select("*").order("name").then(({ data }) => {
      setEmployees(
        (data ?? []).map((e) => ({
          id: e.id,
          empId: e.emp_id,
          name: e.name,
          designation: e.designation,
          department: e.department,
          type: (e.type as Employee["type"]) ?? "permanent",
          status: (e.status as Employee["status"]) ?? "active",
          email: e.email,
          phone: e.phone ?? "",
          joinDate: e.join_date,
          salary: e.salary ?? 0,
          avatar: e.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
          gender: (e.gender as Employee["gender"]) ?? "male",
        }))
      );
    });
  }, []);

  const departments = [...new Set(employees.map((e) => e.department))].sort();

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    return (
      (e.name.toLowerCase().includes(q) || e.empId.toLowerCase().includes(q) || e.designation.toLowerCase().includes(q)) &&
      (filterDept === "all" || e.department === filterDept) &&
      (filterType === "all" || e.type === filterType) &&
      (filterStatus === "all" || e.status === filterStatus)
    );
  });

  const counts = {
    total: employees.length,
    active: employees.filter((e) => e.status === "active").length,
    onLeave: employees.filter((e) => e.status === "on_leave").length,
    permanent: employees.filter((e) => e.type === "permanent").length,
  };

  const handleDeleteConfirm = async () => {
    if (!deleteEmp) return;
    const { error } = await db.from("employees").delete().eq("id", deleteEmp.id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    setEmployees(prev => prev.filter(e => e.id !== deleteEmp.id));
    toast({ title: "Employee removed", description: `${deleteEmp.name} has been removed.` });
    setDeleteEmp(null);
  };

  // View Dialog
  const ViewDialog = viewEmp ? (
    <Dialog open onOpenChange={() => setViewEmp(null)}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <Avatar initials={viewEmp.avatar} size="lg" />
            <div>
              <div className="text-sm font-semibold text-foreground">{viewEmp.name}</div>
              <div className="text-[11px] text-muted-foreground">{viewEmp.empId} · {viewEmp.designation}</div>
            </div>
          </div>
          <button onClick={() => setViewEmp(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 grid grid-cols-2 gap-3">
          {[["Department", viewEmp.department], ["Type", TYPE_COLORS[viewEmp.type].label], ["Status", STATUS_COLORS[viewEmp.status].label], ["Email", viewEmp.email], ["Phone", viewEmp.phone], ["Joined", viewEmp.joinDate], ["Gender", viewEmp.gender], ["Salary", `PKR ${viewEmp.salary.toLocaleString()}`]].map(([label, val]) => (
            <div key={label} className="bg-muted/40 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">{label}</div>
              <div className="text-sm font-semibold text-foreground capitalize">{val}</div>
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 px-5 pb-4">
          <button onClick={() => setViewEmp(null)} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Close</button>
          <button onClick={() => { navigate(`/app/hr/${viewEmp.id}`); setViewEmp(null); }} className="px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">Full Profile</button>
        </div>
      </DialogContent>
    </Dialog>
  ) : null;

  // Edit Dialog (uses local state via inner component to avoid stale closures)
  const EditDialog = editEmp ? (() => {
    const [form, setForm] = useState<Employee>({ ...editEmp! });
    const save = async () => {
      const { error } = await db.from("employees").update({
        name: form.name,
        email: form.email,
        phone: form.phone,
        department: form.department,
        designation: form.designation,
        status: form.status,
        type: form.type,
        salary: form.salary,
      }).eq("id", form.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      setEmployees(prev => prev.map(e => e.id === form.id ? form : e));
      toast({ title: "Employee updated", description: `${form.name}'s record saved.` });
      setEditEmp(null);
    };
    return (
      <Dialog open onOpenChange={() => setEditEmp(null)}>
        <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
            <div><div className="text-sm font-semibold text-foreground">Edit Employee</div><div className="text-[11px] text-muted-foreground">{editEmp.empId}</div></div>
            <button onClick={() => setEditEmp(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
          </div>
          <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
            {(["name","email","phone"] as const).map(k => (
              <div key={k}>
                <label className="block text-xs font-semibold text-foreground mb-1 capitalize">{k === "phone" ? "Phone" : k === "email" ? "Email" : "Full Name"}</label>
                <input value={form[k]} onChange={e => setForm({...form,[k]:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Department</label>
                <select value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  {DEPARTMENTS_HR.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Designation</label>
                <select value={form.designation} onChange={e => setForm({...form, designation: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  {DESIGNATIONS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value as Employee["status"]})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="active">Active</option><option value="on_leave">On Leave</option><option value="terminated">Terminated</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value as Employee["type"]})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  {EMP_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Salary (PKR)</label>
              <input type="number" value={form.salary} onChange={e => setForm({...form, salary: Number(e.target.value)})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
            <button onClick={() => setEditEmp(null)} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
            <button onClick={save} className="px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">Save Changes</button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }) : null;

  return (
    <div className="space-y-5">
      {ViewDialog}
      {EditDialog && <EditDialog />}
      {deleteEmp && (
        <Dialog open onOpenChange={() => setDeleteEmp(null)}>
          <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-error-muted flex items-center justify-center mx-auto">
                <Trash2 className="w-5 h-5 text-error" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Remove Employee?</div>
                <div className="text-xs text-muted-foreground mt-1">This will permanently remove <span className="font-semibold text-foreground">{deleteEmp.name}</span>. This cannot be undone.</div>
              </div>
            </div>
            <div className="flex gap-2 px-5 py-4 border-t border-border bg-muted/20">
              <button onClick={() => setDeleteEmp(null)} className="flex-1 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
              <button onClick={handleDeleteConfirm} className="flex-1 px-4 py-2 rounded-lg bg-error text-error-foreground text-sm font-medium hover:opacity-90 transition-all">Remove</button>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Total Employees" value={counts.total} icon={<Users className="w-5 h-5" />} bg="hsl(var(--primary-muted))" color="hsl(var(--primary))" />
        <KPICard label="Active" value={counts.active} sub="Currently working" icon={<UserCheck className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
        <KPICard label="On Leave" value={counts.onLeave} sub="This month" icon={<Clock className="w-5 h-5" />} bg="hsl(var(--warning-muted))" color="hsl(var(--warning))" />
        <KPICard label="Permanent Staff" value={counts.permanent} sub={`${Math.round(counts.permanent / counts.total * 100)}% of total`} icon={<Briefcase className="w-5 h-5" />} bg="hsl(var(--info-muted))" color="hsl(var(--info))" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employees…" className="pl-8 h-9 text-sm" />
        </div>
        <Select value={filterDept} onValueChange={setFilterDept}>
          <SelectTrigger className="h-9 text-sm w-44"><SelectValue placeholder="Department" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="h-9 text-sm w-36"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="permanent">Permanent</SelectItem>
            <SelectItem value="contract">Contract</SelectItem>
            <SelectItem value="visiting">Visiting</SelectItem>
            <SelectItem value="adjunct">Adjunct</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-9 text-sm w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="on_leave">On Leave</SelectItem>
            <SelectItem value="terminated">Terminated</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-9">
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
          <Button size="sm" className="gap-1.5 text-xs h-9" onClick={onAddEmployee}>
            <Plus className="w-3.5 h-3.5" /> Add Employee
          </Button>
        </div>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden space-y-2">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">No employees match your filters.</div>
        ) : filtered.map((emp) => (
          <Card key={emp.id} className="cursor-pointer hover:shadow-sm transition-all" onClick={() => navigate(`/app/hr/${emp.id}`)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <Avatar initials={emp.avatar} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-foreground truncate">{emp.name}</div>
                      <div className="text-[11px] text-muted-foreground">{emp.empId} · {emp.designation}</div>
                      <div className="text-[11px] text-muted-foreground">{emp.department}</div>
                    </div>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0"
                      style={{ background: STATUS_COLORS[emp.status].bg, color: STATUS_COLORS[emp.status].color }}>
                      {STATUS_COLORS[emp.status].label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium"
                      style={{ background: TYPE_COLORS[emp.type].bg, color: TYPE_COLORS[emp.type].color }}>
                      {TYPE_COLORS[emp.type].label}
                    </span>
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setViewEmp(emp)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setEditEmp(emp)} className="p-1.5 rounded hover:bg-warning-muted text-muted-foreground hover:text-warning transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteEmp(emp)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop table */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "hsl(var(--muted))" }}>
                  {["Employee", "Designation", "Department", "Type", "Contact", "Joined", "Status", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp) => (
                  <tr key={emp.id} className="border-t border-border hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => navigate(`/app/hr/${emp.id}`)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar initials={emp.avatar} />
                        <div>
                          <div className="font-medium text-sm leading-tight">{emp.name}</div>
                          <div className="text-[11px] text-muted-foreground">{emp.empId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{emp.designation}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{emp.department}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium"
                        style={{ background: TYPE_COLORS[emp.type].bg, color: TYPE_COLORS[emp.type].color }}>
                        {TYPE_COLORS[emp.type].label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <a href={`mailto:${emp.email}`} className="text-[11px] text-muted-foreground hover:text-primary flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Mail className="w-3 h-3" /> {emp.email}
                        </a>
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {emp.phone}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{emp.joinDate}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold w-fit"
                        style={{ background: STATUS_COLORS[emp.status].bg, color: STATUS_COLORS[emp.status].color }}>
                        {STATUS_COLORS[emp.status].icon} {STATUS_COLORS[emp.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-0.5">
                        <button title="View" onClick={() => setViewEmp(emp)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button title="Edit" onClick={() => setEditEmp(emp)} className="p-1.5 rounded hover:bg-warning-muted text-muted-foreground hover:text-warning transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button title="Delete" onClick={() => setDeleteEmp(emp)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-muted-foreground text-sm">No employees match your filters.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Leave Requests Tab ────────────────────────────────────────────────────
function LeaveRequests() {
  const { toast } = useToast();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState("pending");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    db.from("leave_requests").select("*").order("applied_on", { ascending: false }).then(({ data }) => {
      setLeaves(
        (data ?? []).map((l) => ({
          id: l.id,
          empId: l.emp_id,
          empName: l.emp_name,
          department: l.department,
          leaveType: (l.leave_type as LeaveRequest["leaveType"]) ?? "casual",
          fromDate: l.from_date,
          toDate: l.to_date,
          days: l.days,
          reason: l.reason ?? "",
          status: (l.status as LeaveRequest["status"]) ?? "pending",
          appliedOn: l.applied_on,
          avatar: l.emp_name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
        }))
      );
    });
  }, []);

  const filtered = leaves.filter((l) =>
    (filterStatus === "all" || l.status === filterStatus) &&
    (filterType === "all" || l.leaveType === filterType)
  );

  const handle = async (id: string, action: "approved" | "rejected") => {
    const { error } = await db.from("leave_requests").update({ status: action }).eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    const leave = leaves.find((l) => l.id === id);
    setLeaves(leaves.map((l) => l.id === id ? { ...l, status: action } : l));

    // Insert a DB notification so the employee can see it in Notifications page
    if (leave) {
      await db.from("db_notifications").insert({
        title: action === "approved" ? "Leave Request Approved" : "Leave Request Rejected",
        body: `${leave.empName}'s ${leave.leaveType} leave (${leave.days} days, ${leave.fromDate} – ${leave.toDate}) has been ${action}.`,
        module: "hr",
        type: "leave_request",
        link: "/app/hr",
        read: false,
      });
    }

    toast({
      title: action === "approved" ? "Leave approved" : "Leave rejected",
      description: action === "approved" ? "Employee will be notified." : "Employee will be informed.",
    });
  };

  const counts = {
    pending: leaves.filter((l) => l.status === "pending").length,
    approved: leaves.filter((l) => l.status === "approved").length,
    rejected: leaves.filter((l) => l.status === "rejected").length,
  };

  const leaveTypeData = Object.entries(LEAVE_TYPE_LABELS).map(([k, label]) => ({
    label,
    value: leaves.filter((l) => l.leaveType === k).length,
    color: LEAVE_TYPE_COLORS[k as LeaveRequest["leaveType"]].color,
  })).filter((d) => d.value > 0);

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <KPICard label="Pending Requests" value={counts.pending} sub="Awaiting approval" icon={<AlertCircle className="w-5 h-5" />} bg="hsl(var(--warning-muted))" color="hsl(var(--warning))" />
        <KPICard label="Approved" value={counts.approved} sub="This month" icon={<Check className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
        <KPICard label="Rejected" value={counts.rejected} sub="This month" icon={<X className="w-5 h-5" />} bg="hsl(var(--error-muted))" color="hsl(var(--error))" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Main Table */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex gap-1">
              {(["all", "pending", "approved", "rejected"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize"
                  style={{
                    background: filterStatus === s ? "hsl(var(--primary))" : "hsl(var(--muted))",
                    color: filterStatus === s ? "hsl(var(--primary-foreground))" : "hsl(var(--muted-foreground))",
                  }}
                >
                  {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
                  {s !== "all" && <span className="ml-1.5 opacity-70">({counts[s]})</span>}
                </button>
              ))}
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="h-8 text-xs w-32 ml-auto"><SelectValue placeholder="Leave type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(LEAVE_TYPE_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {filtered.map((leave) => (
                  <div key={leave.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start gap-3">
                      <Avatar initials={leave.avatar} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{leave.empName}</span>
                          <span className="text-xs text-muted-foreground">{leave.department}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                            style={{ background: LEAVE_TYPE_COLORS[leave.leaveType].bg, color: LEAVE_TYPE_COLORS[leave.leaveType].color }}>
                            {LEAVE_TYPE_LABELS[leave.leaveType]}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {leave.fromDate} → {leave.toDate}
                          <span className="ml-2 font-medium" style={{ color: "hsl(var(--primary))" }}>{leave.days} day{leave.days > 1 ? "s" : ""}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">"{leave.reason}"</p>
                      </div>
                      <div className="flex-shrink-0 flex flex-col items-end gap-2">
                        {leave.status === "pending" ? (
                          <div className="flex gap-1.5">
                            <Button size="sm" className="h-7 px-3 text-xs gap-1 bg-success hover:bg-success/90 text-white"
                              style={{ background: "hsl(var(--success))" }}
                              onClick={() => handle(leave.id, "approved")}>
                              <Check className="w-3 h-3" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 px-3 text-xs gap-1 text-destructive border-destructive hover:bg-destructive hover:text-white"
                              onClick={() => handle(leave.id, "rejected")}>
                              <X className="w-3 h-3" /> Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize"
                            style={{
                              background: leave.status === "approved" ? "hsl(var(--success-muted))" : "hsl(var(--error-muted))",
                              color: leave.status === "approved" ? "hsl(var(--success))" : "hsl(var(--error))",
                            }}>
                            {leave.status}
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground">Applied {leave.appliedOn}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="py-10 text-center text-sm text-muted-foreground">No leave requests for this filter.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Side: Leave Distribution */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm">Leave Type Distribution</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={leaveTypeData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                      {leaveTypeData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 mt-2">
                {leaveTypeData.map((d) => (
                  <div key={d.label} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-muted-foreground">{d.label}</span>
                    </div>
                    <span className="font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm">Leave Policy</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {[
                { type: "Annual", allotted: 18, color: "hsl(var(--primary))" },
                { type: "Sick", allotted: 10, color: "hsl(var(--error))" },
                { type: "Casual", allotted: 8, color: "hsl(var(--info))" },
                { type: "Maternity", allotted: 90, color: "hsl(var(--accent-foreground))" },
              ].map((l) => (
                <div key={l.type} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{l.type}</span>
                  <span className="font-semibold" style={{ color: l.color }}>{l.allotted} days/yr</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Payroll Tab ───────────────────────────────────────────────────────────
function PayrollSummary() {
  const { toast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState("Mar 2025");
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    db.from("employees").select("*").neq("status", "terminated").order("name").then(({ data }) => {
      setAllEmployees(
        (data ?? []).map((e) => ({
          id: e.id,
          empId: e.emp_id,
          name: e.name,
          designation: e.designation,
          department: e.department,
          type: (e.type as Employee["type"]) ?? "permanent",
          status: (e.status as Employee["status"]) ?? "active",
          email: e.email,
          phone: e.phone ?? "",
          joinDate: e.join_date,
          salary: e.salary ?? 0,
          avatar: e.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
          gender: (e.gender as Employee["gender"]) ?? "male",
        }))
      );
    });
  }, []);

  const current = PAYROLL_MONTHS.find((m) => m.month === selectedMonth) || PAYROLL_MONTHS[5];
  const prev = PAYROLL_MONTHS[PAYROLL_MONTHS.indexOf(current) - 1];
  const netChange = prev ? ((current.totalNet - prev.totalNet) / prev.totalNet) * 100 : 0;

  const payslipRows = allEmployees.map((emp) => ({
    ...emp,
    basic: Math.round(emp.salary * 0.7),
    allowances: Math.round(emp.salary * 0.2),
    deductions: Math.round(emp.salary * 0.1),
    net: Math.round(emp.salary * 0.9),
  }));

  return (
    <div className="space-y-5">
      {/* Month Selector + KPIs */}
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="h-9 text-sm w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            {PAYROLL_MONTHS.map((m) => <SelectItem key={m.month} value={m.month}>{m.month}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${current.status === "paid" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}
          style={{
            background: current.status === "paid" ? "hsl(var(--success-muted))" : "hsl(var(--warning-muted))",
            color: current.status === "paid" ? "hsl(var(--success))" : "hsl(var(--warning))",
          }}>
          {current.status === "paid" ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
          {current.status === "paid" ? "Disbursed" : "Processing"}
        </span>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-9"><Download className="w-3.5 h-3.5" /> Export Payroll</Button>
          <Button size="sm" className="gap-1.5 text-xs h-9">Run Payroll</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <KPICard label="Gross Payroll" value={`PKR ${(current.totalGross / 1000).toFixed(0)}K`} sub={`${current.employees} employees`} icon={<DollarSign className="w-5 h-5" />} bg="hsl(var(--primary-muted))" color="hsl(var(--primary))" />
        <KPICard label="Total Deductions" value={`PKR ${(current.totalDeductions / 1000).toFixed(0)}K`} sub="Tax + Provident" icon={<TrendingDown className="w-5 h-5" />} bg="hsl(var(--error-muted))" color="hsl(var(--error))" />
        <KPICard label="Net Disbursed" value={`PKR ${(current.totalNet / 1000).toFixed(0)}K`} sub={netChange ? `${netChange > 0 ? "▲" : "▼"} ${Math.abs(netChange).toFixed(1)}% vs last month` : ""} icon={<TrendingUp className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm">6-Month Payroll Trend</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PAYROLL_MONTHS} barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number) => [`PKR ${v.toLocaleString()}`, ""]} />
                  <Bar dataKey="totalGross" name="Gross" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} opacity={0.6} />
                  <Bar dataKey="totalNet" name="Net" fill="hsl(var(--success))" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm">By Department</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEPT_PAYROLL} layout="vertical" barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 9 }} />
                  <YAxis dataKey="dept" type="category" tick={{ fontSize: 10 }} width={32} />
                  <Tooltip formatter={(v: number) => [`PKR ${v.toLocaleString()}`, "Amount"]} />
                  <Bar dataKey="amount" fill="hsl(var(--accent))" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payslip Table */}
      <Card>
        <CardHeader className="px-4 pb-2">
          <CardTitle className="text-sm">Individual Payslips — {selectedMonth}</CardTitle>
          <CardDescription className="text-xs">Click Download to get individual payslip PDF</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "hsl(var(--muted))" }}>
                  {["Employee", "Designation", "Basic", "Allowances", "Deductions", "Net Pay", "Action"].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payslipRows.map((emp) => (
                  <tr key={emp.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Avatar initials={emp.avatar} size="sm" />
                        <div>
                          <div className="font-medium text-sm leading-tight">{emp.name}</div>
                          <div className="text-[10px] text-muted-foreground">{emp.empId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{emp.designation}</td>
                    <td className="px-4 py-2.5 text-sm font-medium">PKR {emp.basic.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "hsl(var(--success))" }}>+{emp.allowances.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "hsl(var(--error))" }}>−{emp.deductions.toLocaleString()}</td>
                    <td className="px-4 py-2.5">
                      <span className="font-bold text-sm" style={{ color: "hsl(var(--primary))" }}>PKR {emp.net.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => toast({ title: "Payslip downloaded", description: `${emp.name} — ${selectedMonth}` })}>
                        <Download className="w-3 h-3" /> Payslip
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Add Employee Dialog ────────────────────────────────────────────────────
const DEPARTMENTS_HR = ["Computer Science", "Mathematics", "Physics", "Business Admin", "Finance", "Admissions", "Examinations", "Library", "HR", "IT", "English"];
const DESIGNATIONS = ["Professor", "Associate Professor", "Assistant Professor", "Lecturer", "Officer", "Assistant", "IT Support", "Librarian", "Visiting Faculty"];
const EMP_TYPES = ["permanent", "contract", "visiting", "adjunct"] as const;

function AddEmployeeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const empty = { name: "", email: "", department: DEPARTMENTS_HR[0], designation: DESIGNATIONS[0], type: "permanent" as Employee["type"], salary: "" };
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

  const handleSubmit = async () => {
    if (!validate()) return;
    const empId = `EMP-${Date.now().toString().slice(-5)}`;
    const { data, error } = await db.from("employees").insert({
      name: form.name,
      email: form.email,
      department: form.department,
      designation: form.designation,
      type: form.type,
      salary: form.salary ? Number(form.salary) : 0,
      emp_id: empId,
      join_date: new Date().toISOString().split("T")[0],
      status: "active",
    }).select().single();
    if (error) { toast({ title: "Error saving employee", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Employee added", description: `${form.name} — ${form.designation}` });
    setForm(empty);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div>
            <div className="text-sm font-semibold text-foreground">Add New Employee</div>
            <div className="text-[11px] text-muted-foreground">Add a new staff member to the HR system</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dr. Amina Shah"
              className={`w-full px-3 py-2 rounded-lg border text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 ${errors.name ? "border-error" : "border-input"}`} />
            {errors.name && <p className="mt-1 text-[11px] text-error">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Email Address</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="e.g. amina@uoe.edu.pk"
              className={`w-full px-3 py-2 rounded-lg border text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 ${errors.email ? "border-error" : "border-input"}`} />
            {errors.email && <p className="mt-1 text-[11px] text-error">{errors.email}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Department</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {DEPARTMENTS_HR.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Designation</label>
              <select value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Employment Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Employee["type"] })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {EMP_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Salary (PKR)</label>
              <input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="e.g. 120000"
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSubmit} className="px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">
            Add Employee
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main HR Page ──────────────────────────────────────────────────────────
export default function HR() {
  const [addEmpOpen, setAddEmpOpen] = useState(false);

  return (
    <AppLayout>
      {/* Add Employee Dialog — lifted to page level */}
      <AddEmployeeDialog open={addEmpOpen} onClose={() => setAddEmpOpen(false)} />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "hsl(var(--foreground))" }}>Human Resources</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Manage employees, leave requests, and payroll</p>
          </div>
        </div>

        <Tabs defaultValue="directory">
          <TabsList className="grid grid-cols-3 w-full mb-5 h-11 max-w-lg">
            <TabsTrigger value="directory" className="gap-2 text-xs">
              <Users className="w-3.5 h-3.5" /> Directory
            </TabsTrigger>
            <TabsTrigger value="leave" className="gap-2 text-xs">
              <ClipboardList className="w-3.5 h-3.5" /> Leave Requests
            </TabsTrigger>
            <TabsTrigger value="payroll" className="gap-2 text-xs">
              <DollarSign className="w-3.5 h-3.5" /> Payroll
            </TabsTrigger>
          </TabsList>
          <TabsContent value="directory"><EmployeeDirectory onAddEmployee={() => setAddEmpOpen(true)} /></TabsContent>
          <TabsContent value="leave"><LeaveRequests /></TabsContent>
          <TabsContent value="payroll"><PayrollSummary /></TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

