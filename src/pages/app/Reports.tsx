import { useState, useEffect } from "react";
import {
  BarChart, Bar, AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  GraduationCap, DollarSign, Users, UserCheck, Bus,
  Download, FileText, Calendar,
  ArrowUp, ArrowDown, CheckCircle,
  AlertTriangle, Clock,
} from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { db } from "@/lib/backendClient";

/* ─── shared chart style helpers ─────────────────────────────────────── */
const AXIS_TICK = { fontSize: 10, fill: "hsl(215,15%,50%)" };
const GRID      = { strokeDasharray: "3 3", stroke: "hsl(215,20%,92%)" };
const TT_STYLE  = { borderRadius: 8, border: "1px solid hsl(215,20%,88%)", fontSize: 11 };

const RANGES = [
  { label: "Last 30 days",  value: "30d" },
  { label: "Last 3 months", value: "3m"  },
  { label: "Last 6 months", value: "6m"  },
  { label: "This semester", value: "sem" },
  { label: "Academic year", value: "year"},
];

/* ─── date-range filter ─────────────────────────────────────────────── */
function getRangeFilter(range: string): { from: string; to: string } {
  const now   = new Date();
  const to    = now.toISOString();
  const from  = (() => {
    const d = new Date(now);
    switch (range) {
      case "30d":  d.setDate(d.getDate() - 30);   break;
      case "3m":   d.setMonth(d.getMonth() - 3);  break;
      case "6m":   d.setMonth(d.getMonth() - 6);  break;
      case "sem":  d.setMonth(d.getMonth() - 6);  break; // ~6-month semester
      case "year": d.setFullYear(d.getFullYear() - 1); break;
      default:     d.setMonth(d.getMonth() - 3);
    }
    return d.toISOString();
  })();
  return { from, to };
}

/* ─── grade calculation helper ─────────────────────────────────────── */
function gradeColor(g: string) {
  if (g === "A" || g === "A+") return "hsl(142,76%,36%)";
  if (g === "A-")              return "hsl(145,65%,42%)";
  if (g === "B+" || g === "B") return "hsl(200,80%,45%)";
  if (g === "B-")              return "hsl(215,55%,50%)";
  if (g === "C" || g === "C+") return "hsl(38,92%,50%)";
  return "hsl(0,72%,51%)";
}

/* ─── sub-components ─────────────────────────────────────────────────── */
function KpiBar({ kpis }: { kpis: { label: string; value: string; sub: string; up: boolean | null }[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
      {kpis.map((k) => (
        <div key={k.label} className="bg-muted/40 rounded-xl border border-border p-3.5">
          <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">{k.label}</p>
          <p className="text-xl font-bold text-foreground mt-1">{k.value}</p>
          <div className="flex items-center gap-1 mt-1">
            {k.up === true  && <ArrowUp   className="w-3 h-3 text-success flex-shrink-0" />}
            {k.up === false && <ArrowDown className="w-3 h-3 text-error flex-shrink-0" />}
            <span className={`text-[11px] ${k.up === true ? "text-success" : k.up === false ? "text-error" : "text-muted-foreground"}`}>{k.sub}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ChartCard({ title, subtitle, children, className }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-card rounded-xl border border-border p-5", className)}>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5 mb-4">{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      {children}
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-muted", className)} />;
}

/* ─── CSV serializer ─────────────────────────────────────────────────── */
function toCSV(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headers = Object.keys(rows[0]);
  const lines   = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))];
  return lines.join("\n");
}

function downloadBlob(content: string, filename: string, mime = "text/csv;charset=utf-8;") {
  const blob = new Blob(["\uFEFF" + content], { type: mime }); // BOM for Excel UTF-8
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/* ─── ExportBar with loading state ───────────────────────────────────── */
function ExportBar({ onExport }: { onExport: (fmt: "csv" | "pdf") => Promise<void> | void }) {
  const [exporting, setExporting] = useState<"csv" | "pdf" | null>(null);

  const handle = async (fmt: "csv" | "pdf") => {
    setExporting(fmt);
    try { await onExport(fmt); } finally { setExporting(null); }
  };

  return (
    <div className="flex items-center gap-2 ml-auto">
      <button
        onClick={() => handle("csv")}
        disabled={exporting === "csv"}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-wait"
      >
        <Download className="w-3.5 h-3.5" />
        {exporting === "csv" ? "Exporting…" : "Export CSV"}
      </button>
      <button
        onClick={() => handle("pdf")}
        disabled={exporting === "pdf"}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-wait"
      >
        <FileText className="w-3.5 h-3.5" />
        {exporting === "pdf" ? "Exporting…" : "Export PDF"}
      </button>
    </div>
  );
}

/* PDF = pretty-printed CSV in a new window for now (no server needed) */
function printAsPDF(module: string, csv: string) {
  const win = window.open("", "_blank");
  if (!win) return;
  const rows = csv.split("\n").map((r) => r.split(","));
  const thead = `<tr>${rows[0].map((h) => `<th>${h}</th>`).join("")}</tr>`;
  const tbody = rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
  win.document.write(`<!DOCTYPE html><html><head><title>${module} Report</title>
    <style>body{font:12px Arial,sans-serif;padding:24px}h2{margin-bottom:16px}
    table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:6px 10px;text-align:left}
    th{background:#f0f4ff;font-weight:600}tr:nth-child(even){background:#fafafa}
    @media print{body{padding:0}}</style></head>
    <body><h2>${module} Report — ${new Date().toLocaleDateString()}</h2>
    <table><thead>${thead}</thead><tbody>${tbody}</tbody></table>
    <script>window.onload=()=>window.print()</script></body></html>`);
  win.document.close();
}

/* ════════════════════════════════════════════════════════════════════════
   ACADEMICS TAB — live from exam_results + students
════════════════════════════════════════════════════════════════════════ */
function AcademicsReport({ range }: { range: string }) {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ avgGpa: "—", passRate: "—", total: "—", failing: "—" });
  const [gradeDist, setGradeDist] = useState<{ grade: string; count: number; color: string }[]>([]);
  const [deptPass, setDeptPass] = useState<{ dept: string; pass: number; fail: number }[]>([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      db.from("exam_results").select("grade, status, student_id, course"),
      db.from("students").select("gpa, department, status"),
    ]).then(([rRes, sRes]) => {
      const results = rRes.data ?? [];
      const students = sRes.data ?? [];

      // GPA
      const gpas = students.filter((s) => s.gpa && s.gpa > 0).map((s) => Number(s.gpa));
      const avgGpa = gpas.length ? (gpas.reduce((a, b) => a + b, 0) / gpas.length).toFixed(2) : "—";

      // Pass/Fail
      const graded = results.filter((r) => r.grade && r.grade !== "");
      const passed = graded.filter((r) => r.grade !== "F");
      const passRate = graded.length ? ((passed.length / graded.length) * 100).toFixed(1) + "%" : "—";
      const failing  = graded.filter((r) => r.grade === "F").length;

      // Grade distribution
      const gradeCounts: Record<string, number> = {};
      graded.forEach((r) => { gradeCounts[r.grade!] = (gradeCounts[r.grade!] ?? 0) + 1; });
      const gradeOrder = ["A+","A","A-","B+","B","B-","C+","C","D","F"];
      const dist = gradeOrder
        .filter((g) => gradeCounts[g])
        .map((g) => ({ grade: g, count: gradeCounts[g], color: gradeColor(g) }));

      // Pass rate by department
      const deptMap: Record<string, { pass: number; total: number }> = {};
      students.forEach((s) => {
        if (!s.department) return;
        if (!deptMap[s.department]) deptMap[s.department] = { pass: 0, total: 0 };
        deptMap[s.department].total++;
        if (s.status === "active" || s.status === "graduated") deptMap[s.department].pass++;
      });
      const deptRows = Object.entries(deptMap)
        .map(([dept, v]) => ({
          dept: dept.length > 10 ? dept.slice(0, 8) + ".." : dept,
          pass: Math.round((v.pass / v.total) * 100),
          fail: Math.round(((v.total - v.pass) / v.total) * 100),
        }))
        .slice(0, 6);

      setKpis({ avgGpa, passRate, total: students.length.toLocaleString(), failing: String(failing) });
      setGradeDist(dist);
      setDeptPass(deptRows);
      setLoading(false);
    });
  }, [range]);

  const academicKpis = [
    { label: "Avg. GPA",        value: kpis.avgGpa,   sub: "all active students",     up: null },
    { label: "Pass Rate",        value: kpis.passRate, sub: "across all courses",       up: true  },
    { label: "Total Students",   value: kpis.total,    sub: "enrolled this semester",   up: null  },
    { label: "Failing Students", value: kpis.failing,  sub: "grade F in any course",    up: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Showing data for: <span className="font-medium text-foreground">{RANGES.find(r => r.value === range)?.label}</span></p>
        <ExportBar onExport={async (fmt) => {
          const { from, to } = getRangeFilter(range);
          const [{ data: students }, { data: results }] = await Promise.all([
            db.from("students").select("student_id,name,email,department,program,semester,status,fee_status,gpa,attendance,enrolled_date")
              .gte("enrolled_date", from.slice(0, 10)).lte("enrolled_date", to.slice(0, 10)),
            db.from("exam_results").select("student_id,student,course,internal,midterm,final,total,grade,status")
              .gte("created_at", from).lte("created_at", to),
          ]);
          if (fmt === "csv") downloadBlob(toCSV((students ?? []).map((s) => ({ ...s }))), `academics-students-${range}-${Date.now()}.csv`);
          else printAsPDF("Academics — Exam Results", toCSV((results ?? []).map((r) => ({ ...r }))));
        }} />
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : <KpiBar kpis={academicKpis} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Grade Distribution" subtitle="All exam results in database">
          {loading ? <Skeleton className="h-40" /> : (
            <div className="flex items-center gap-6">
              <PieChart width={140} height={140}>
                <Pie data={gradeDist} cx={65} cy={65} innerRadius={38} outerRadius={62} paddingAngle={2} dataKey="count">
                  {gradeDist.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-1.5">
                {gradeDist.map((d) => (
                  <div key={d.grade} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-muted-foreground font-medium">{d.grade}</span>
                    </div>
                    <span className="font-semibold text-foreground">{d.count.toLocaleString()}</span>
                  </div>
                ))}
                {gradeDist.length === 0 && <p className="text-xs text-muted-foreground">No graded results yet.</p>}
              </div>
            </div>
          )}
        </ChartCard>
        <ChartCard title="Student Status by Department" subtitle="Active vs other statuses">
          {loading ? <Skeleton className="h-40" /> : deptPass.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptPass} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="dept" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT_STYLE} />
                <Bar dataKey="pass" stackId="a" fill="hsl(142,76%,36%)" radius={[0,0,0,0]} name="Active %" />
                <Bar dataKey="fail" stackId="a" fill="hsl(0,72%,51%)"   radius={[4,4,0,0]} name="Other %" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No department data yet.</p>}
        </ChartCard>
        <ChartCard title="Key Metrics Summary" subtitle="Live from database" className="lg:col-span-2">
          <div className="space-y-3 mt-2">
            {[
              { label: "Total students enrolled", value: kpis.total,    icon: CheckCircle, color: "text-success" },
              { label: "Exam results recorded",    value: String(gradeDist.reduce((a, b) => a + b.count, 0)), icon: FileText, color: "text-primary" },
              { label: "Unique grades on record",  value: String(gradeDist.length), icon: GraduationCap, color: "text-info" },
              { label: "Students with grade F",    value: kpis.failing, icon: AlertTriangle, color: "text-warning" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                  </div>
                  <span className="text-xs font-semibold text-foreground">{loading ? "…" : item.value}</span>
                </div>
              );
            })}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   FINANCE TAB — live from invoices
════════════════════════════════════════════════════════════════════════ */
function FinanceReport({ range }: { range: string }) {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ collected: "—", dues: "—", overdue: "—", paid: "—" });
  const [statusDist, setStatusDist] = useState<{ name: string; value: number; color: string }[]>([]);
  const [progData, setProgData] = useState<{ prog: string; collected: number; target: number }[]>([]);
  const [monthData, setMonthData] = useState<{ month: string; collected: number; dues: number }[]>([]);

  useEffect(() => {
    setLoading(true);
    db.from("invoices").select("*").then(({ data }) => {
      const inv = data ?? [];
      const totalCollected = inv.reduce((a, i) => a + Number(i.paid), 0);
      const totalDues      = inv.reduce((a, i) => a + Number(i.due), 0);
      const overdue        = inv.filter((i) => i.status === "overdue").length;
      const paid           = inv.filter((i) => i.status === "paid").length;

      // Fee status distribution
      const statusMap: Record<string, number> = {};
      inv.forEach((i) => { statusMap[i.status] = (statusMap[i.status] ?? 0) + 1; });
      const colorMap: Record<string, string> = { paid: "hsl(142,76%,36%)", pending: "hsl(38,92%,50%)", overdue: "hsl(0,72%,51%)", partial: "hsl(200,80%,45%)" };
      const dist = Object.entries(statusMap).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: colorMap[name] ?? "hsl(215,55%,50%)",
      }));

      // By program
      const progMap: Record<string, { collected: number; target: number }> = {};
      inv.forEach((i) => {
        const p = i.program ?? "Other";
        if (!progMap[p]) progMap[p] = { collected: 0, target: 0 };
        progMap[p].collected += Number(i.paid);
        progMap[p].target    += Number(i.amount);
      });
      const progRows = Object.entries(progMap)
        .map(([prog, v]) => ({
          prog: prog.length > 6 ? prog.slice(0, 6) : prog,
          collected: Math.round(v.collected / 1000),
          target:    Math.round(v.target / 1000),
        }))
        .sort((a, b) => b.collected - a.collected)
        .slice(0, 6);

      // Monthly trend (by created_at month)
      const monthMap: Record<string, { collected: number; dues: number }> = {};
      inv.forEach((i) => {
        const m = new Date(i.created_at).toLocaleString("en", { month: "short" });
        if (!monthMap[m]) monthMap[m] = { collected: 0, dues: 0 };
        monthMap[m].collected += Number(i.paid);
        monthMap[m].dues      += Number(i.due);
      });
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const mRows = months
        .filter((m) => monthMap[m])
        .map((m) => ({
          month: m,
          collected: Math.round(monthMap[m].collected / 1000000 * 100) / 100,
          dues:      Math.round(monthMap[m].dues / 1000000 * 100) / 100,
        }));

      const fmt = (n: number) => n >= 1_000_000
        ? `PKR ${(n / 1_000_000).toFixed(1)}M`
        : n >= 1000 ? `PKR ${(n / 1000).toFixed(0)}K` : `PKR ${n}`;

      setKpis({
        collected: fmt(totalCollected),
        dues:      fmt(totalDues),
        overdue:   String(overdue),
        paid:      String(paid),
      });
      setStatusDist(dist);
      setProgData(progRows);
      setMonthData(mRows);
      setLoading(false);
    });
  }, [range]);

  const financeKpis = [
    { label: "Total Collected", value: kpis.collected, sub: "all time",         up: true  },
    { label: "Outstanding Dues", value: kpis.dues,     sub: "across all invoices", up: false },
    { label: "Overdue Invoices", value: kpis.overdue,  sub: "need follow-up",    up: false },
    { label: "Paid Invoices",    value: kpis.paid,     sub: "fully settled",     up: true  },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Showing data for: <span className="font-medium text-foreground">{RANGES.find(r => r.value === range)?.label}</span></p>
        <ExportBar onExport={async (fmt) => {
          const { from, to } = getRangeFilter(range);
          const { data } = await db.from("invoices")
            .select("invoice_no,student,student_id,program,semester,amount,paid,due,status,due_date,created_at")
            .gte("created_at", from).lte("created_at", to);
          const csv = toCSV((data ?? []).map((r) => ({ ...r })));
          if (fmt === "csv") downloadBlob(csv, `finance-invoices-${range}-${Date.now()}.csv`);
          else printAsPDF("Finance — Invoices", csv);
        }} />
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : <KpiBar kpis={financeKpis} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {monthData.length > 0 && (
          <ChartCard title="Monthly Fee Collection" subtitle="Collected vs Outstanding (M PKR)" className="lg:col-span-2">
            {loading ? <Skeleton className="h-52" /> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TT_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="collected" fill="hsl(215,65%,28%)" radius={[4,4,0,0]} name="Collected (M PKR)" />
                  <Bar dataKey="dues"      fill="hsl(0,72%,60%)"   radius={[4,4,0,0]} name="Dues (M PKR)" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        )}
        <ChartCard title="Collection by Program" subtitle="Collected vs Total (PKR 000s)">
          {loading ? <Skeleton className="h-52" /> : progData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={progData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="prog" tick={AXIS_TICK} axisLine={false} tickLine={false} width={45} />
                <Tooltip contentStyle={TT_STYLE} />
                <Bar dataKey="target"    fill="hsl(215,20%,88%)" radius={[0,4,4,0]} name="Total (K)" />
                <Bar dataKey="collected" fill="hsl(142,76%,36%)" radius={[0,4,4,0]} name="Collected (K)" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No data yet.</p>}
        </ChartCard>
        <ChartCard title="Invoice Status Distribution" subtitle="All invoices — current">
          {loading ? <Skeleton className="h-52" /> : (
            <div className="flex items-center gap-6">
              <PieChart width={140} height={140}>
                <Pie data={statusDist} cx={65} cy={65} innerRadius={38} outerRadius={62} paddingAngle={2} dataKey="value">
                  {statusDist.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-3">
                {statusDist.map((d) => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-xs text-muted-foreground">{d.name}</span>
                    </div>
                    <div className="text-sm font-bold text-foreground">{d.value}</div>
                  </div>
                ))}
                {statusDist.length === 0 && <p className="text-xs text-muted-foreground">No invoices yet.</p>}
              </div>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   ATTENDANCE TAB — live from attendance_records + attendance_courses
════════════════════════════════════════════════════════════════════════ */
function AttendanceReport({ range }: { range: string }) {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ avg: "—", below: "—", best: "—", perfect: "—" });
  const [deptData, setDeptData] = useState<{ dept: string; avg: number; below: number }[]>([]);

  useEffect(() => {
    setLoading(true);
    db.from("attendance_records").select("pct, faculty").then(({ data }) => {
      const records = data ?? [];
      if (!records.length) { setLoading(false); return; }

      const pcts = records.map((r) => Number(r.pct ?? 0));
      const avg  = pcts.length ? (pcts.reduce((a, b) => a + b, 0) / pcts.length).toFixed(1) + "%" : "—";
      const below = pcts.filter((p) => p < 75).length;
      const perfect = pcts.filter((p) => p >= 100).length;

      // Group by faculty as dept proxy
      const deptMap: Record<string, number[]> = {};
      records.forEach((r) => {
        const d = r.faculty ?? "Unknown";
        if (!deptMap[d]) deptMap[d] = [];
        deptMap[d].push(Number(r.pct ?? 0));
      });
      const deptRows = Object.entries(deptMap)
        .map(([dept, vals]) => {
          const a = vals.reduce((x, y) => x + y, 0) / vals.length;
          return {
            dept: dept.length > 12 ? dept.slice(0, 10) + ".." : dept,
            avg: Math.round(a * 10) / 10,
            below: vals.filter((v) => v < 75).length,
          };
        })
        .sort((a, b) => b.avg - a.avg)
        .slice(0, 6);

      const bestDept = deptRows[0]?.dept ?? "—";

      setKpis({ avg, below: String(below), best: bestDept, perfect: String(perfect) });
      setDeptData(deptRows);
      setLoading(false);
    });
  }, [range]);

  const attKpis = [
    { label: "University Avg.", value: kpis.avg,    sub: "all attendance records", up: null  },
    { label: "Below Threshold", value: kpis.below,  sub: "students below 75%",     up: false },
    { label: "Best Faculty",    value: kpis.best,   sub: "highest avg attendance", up: null  },
    { label: "100% Attendance", value: kpis.perfect,sub: "perfect attendance",     up: true  },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Showing data for: <span className="font-medium text-foreground">{RANGES.find(r => r.value === range)?.label}</span></p>
        <ExportBar onExport={async (fmt) => {
          const { from, to } = getRangeFilter(range);
          const { data } = await db.from("attendance_records")
            .select("student_id,name,course,faculty,attended,total,pct")
            .gte("created_at", from).lte("created_at", to);
          const csv = toCSV((data ?? []).map((r) => ({ ...r })));
          if (fmt === "csv") downloadBlob(csv, `attendance-records-${range}-${Date.now()}.csv`);
          else printAsPDF("Attendance Records", csv);
        }} />
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : <KpiBar kpis={attKpis} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Attendance by Faculty" subtitle="Average % per faculty">
          {loading ? <Skeleton className="h-52" /> : deptData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="dept" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v}%`, "Avg Attendance"]} />
                <Bar dataKey="avg" fill="hsl(215,65%,28%)" radius={[4,4,0,0]} name="Avg %" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No attendance data yet.</p>}
        </ChartCard>
        <ChartCard title="Students Below Threshold" subtitle="Count below 75% per faculty">
          {loading ? <Skeleton className="h-52" /> : (
            <div className="space-y-2.5 mt-2">
              {deptData.map((d) => (
                <div key={d.dept} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">{d.dept}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-foreground font-semibold">{d.avg}%</span>
                      {d.below > 0 && (
                        <span className="text-[10px] font-medium text-error bg-error-muted px-1.5 py-0.5 rounded-full">{d.below} below</span>
                      )}
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(d.avg, 100)}%`,
                        background: d.avg >= 85 ? "hsl(142,76%,36%)" : d.avg >= 75 ? "hsl(38,92%,50%)" : "hsl(0,72%,51%)",
                      }}
                    />
                  </div>
                </div>
              ))}
              {deptData.length === 0 && <p className="text-xs text-muted-foreground py-8 text-center">No data yet.</p>}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

/* ── Leave Requests export button ───────────────────────────────────── */
function LeaveExportButton({ range }: { range: string }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { from, to } = getRangeFilter(range);
      const { data } = await db
        .from("leave_requests")
        .select("emp_name,department,leave_type,from_date,to_date,days,status,applied_on,reason")
        .gte("applied_on", from.slice(0, 10))
        .lte("applied_on", to.slice(0, 10))
        .order("applied_on", { ascending: false });

      const rows = (data ?? []).map((r) => ({
        "Employee Name": r.emp_name,
        "Department":    r.department,
        "Leave Type":    r.leave_type,
        "From Date":     r.from_date,
        "To Date":       r.to_date,
        "Days":          r.days,
        "Status":        r.status,
        "Applied On":    r.applied_on,
        "Reason":        r.reason ?? "",
      }));

      const rangeLabel = RANGES.find((x) => x.value === range)?.label ?? range;
      downloadBlob(toCSV(rows), `leave-requests-${range}-${Date.now()}.csv`);
      // notify count in filename context
      void rangeLabel;
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-wait"
    >
      <Download className="w-3.5 h-3.5" />
      {exporting ? "Exporting…" : "Leave Requests CSV"}
    </button>
  );
}

/* ─── Pending Leave Summary Table ───────────────────────────────────── */
type LeaveRow = {
  id: string;
  emp_name: string;
  emp_id: string;
  department: string;
  leave_type: string;
  from_date: string;
  to_date: string;
  days: number;
  reason: string | null;
  status: string;
  applied_on: string;
};

const LEAVE_STATUS_STYLE: Record<string, string> = {
  pending:  "bg-warning/10 text-warning border-warning/20",
  approved: "bg-success/10 text-success border-success/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
};

function PendingLeaveTable() {
  const [rows, setRows]           = useState<LeaveRow[]>([]);
  const [loading, setLoading]     = useState(true);
  const [acting, setActing]       = useState<string | null>(null); // id being processed

  useEffect(() => {
    setLoading(true);
    db
      .from("leave_requests")
      .select("id,emp_name,emp_id,department,leave_type,from_date,to_date,days,reason,status,applied_on")
      .eq("status", "pending")
      .order("applied_on", { ascending: false })
      .then(({ data }) => {
        setRows((data as LeaveRow[]) ?? []);
        setLoading(false);
      });
  }, []);

  const updateStatus = async (id: string, newStatus: "approved" | "rejected") => {
    setActing(id);
    // Optimistic update
    setRows((prev) => prev.map((r) => r.id === id ? { ...r, status: newStatus } : r));
    const { error } = await db
      .from("leave_requests")
      .update({ status: newStatus })
      .eq("id", id);
    if (error) {
      // Revert on failure
      setRows((prev) => prev.map((r) => r.id === id ? { ...r, status: "pending" } : r));
    }
    setActing(null);
  };

  const pending = rows.filter((r) => r.status === "pending");

  return (
    <ChartCard
      title="Pending Leave Requests"
      subtitle={loading ? "Loading…" : `${pending.length} awaiting approval`}
      className="lg:col-span-2"
    >
      {loading ? (
        <div className="space-y-2">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : rows.length === 0 ? (
        <p className="text-xs text-muted-foreground py-6 text-center">No pending leave requests.</p>
      ) : (
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Employee", "Dept", "Type", "From", "To", "Days", "Applied", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-2 py-2 text-left font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isActing = acting === r.id;
                const isPending = r.status === "pending";
                return (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-2 py-2.5 font-medium text-foreground whitespace-nowrap">{r.emp_name}</td>
                    <td className="px-2 py-2.5 text-muted-foreground whitespace-nowrap">{r.department}</td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <span className="capitalize">{r.leave_type}</span>
                    </td>
                    <td className="px-2 py-2.5 text-muted-foreground whitespace-nowrap">{r.from_date}</td>
                    <td className="px-2 py-2.5 text-muted-foreground whitespace-nowrap">{r.to_date}</td>
                    <td className="px-2 py-2.5 text-center font-semibold text-foreground">{r.days}</td>
                    <td className="px-2 py-2.5 text-muted-foreground whitespace-nowrap">{r.applied_on}</td>
                    <td className="px-2 py-2.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${LEAVE_STATUS_STYLE[r.status] ?? "bg-muted text-muted-foreground border-border"}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      {isPending ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateStatus(r.id, "approved")}
                            disabled={isActing}
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-success/10 text-success hover:bg-success/20 border border-success/20 transition-colors disabled:opacity-40 disabled:cursor-wait text-[10px] font-semibold"
                          >
                            <CheckCircle className="w-3 h-3" />
                            {isActing ? "…" : "Approve"}
                          </button>
                          <button
                            onClick={() => updateStatus(r.id, "rejected")}
                            disabled={isActing}
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20 transition-colors disabled:opacity-40 disabled:cursor-wait text-[10px] font-semibold"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            {isActing ? "…" : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic text-[10px]">Actioned</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </ChartCard>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   HR TAB — live from employees + leave_requests
════════════════════════════════════════════════════════════════════════ */
function HRReport({ range }: { range: string }) {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ faculty: "—", staff: "—", onLeave: "—", pending: "—" });
  const [leaveByType, setLeaveByType] = useState<{ type: string; count: number; color: string }[]>([]);
  const [deptLeave, setDeptLeave]     = useState<{ dept: string; approved: number; pending: number }[]>([]);
  const [deptHeadcount, setDeptHeadcount] = useState<{ dept: string; count: number }[]>([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      db.from("employees").select("type, department, status"),
      db.from("leave_requests").select("leave_type, department, status"),
    ]).then(([empRes, leaveRes]) => {
      const employees = empRes.data   ?? [];
      const leaves    = leaveRes.data ?? [];

      const faculty  = employees.filter((e) => e.type === "faculty"  || e.type === "permanent").length;
      const staff    = employees.filter((e) => e.type === "contract" || e.type === "part-time" || e.type === "visiting").length;
      const onLeave  = leaves.filter((l) => l.status === "approved").length;
      const pending  = leaves.filter((l) => l.status === "pending").length;

      // Leave by type
      const typeMap: Record<string, number> = {};
      leaves.forEach((l) => { typeMap[l.leave_type] = (typeMap[l.leave_type] ?? 0) + 1; });
      const typeColors = ["hsl(0,72%,51%)","hsl(215,65%,28%)","hsl(38,92%,50%)","hsl(280,60%,50%)","hsl(215,15%,55%)"];
      const leaveTypes = Object.entries(typeMap).map(([type, count], i) => ({
        type: type.charAt(0).toUpperCase() + type.slice(1),
        count,
        color: typeColors[i % typeColors.length],
      }));

      // Dept leave
      const deptMap: Record<string, { approved: number; pending: number }> = {};
      leaves.forEach((l) => {
        const d = l.department ?? "Other";
        if (!deptMap[d]) deptMap[d] = { approved: 0, pending: 0 };
        if (l.status === "approved") deptMap[d].approved++;
        if (l.status === "pending")  deptMap[d].pending++;
      });
      const deptRows = Object.entries(deptMap)
        .map(([dept, v]) => ({ dept: dept.length > 10 ? dept.slice(0, 8) + ".." : dept, ...v }))
        .sort((a, b) => b.approved - a.approved)
        .slice(0, 5);

      // Dept headcount
      const hdMap: Record<string, number> = {};
      employees.forEach((e) => { const d = e.department ?? "Other"; hdMap[d] = (hdMap[d] ?? 0) + 1; });
      const hdRows = Object.entries(hdMap)
        .map(([dept, count]) => ({ dept: dept.length > 12 ? dept.slice(0, 10) + ".." : dept, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      setKpis({ faculty: String(faculty), staff: String(staff), onLeave: String(onLeave), pending: String(pending) });
      setLeaveByType(leaveTypes);
      setDeptLeave(deptRows);
      setDeptHeadcount(hdRows);
      setLoading(false);
    });
  }, [range]);

  const hrKpis = [
    { label: "Faculty/Permanent", value: kpis.faculty, sub: "active employees",       up: null  },
    { label: "Contract/Visiting", value: kpis.staff,   sub: "contract/part-time",     up: null  },
    { label: "Approved Leaves",   value: kpis.onLeave, sub: "approved leave requests", up: null  },
    { label: "Pending Approvals", value: kpis.pending, sub: "awaiting review",         up: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Showing data for: <span className="font-medium text-foreground">{RANGES.find(r => r.value === range)?.label}</span></p>
        <div className="flex flex-wrap items-center gap-2">
          {/* ── Leave Requests CSV ── */}
          <LeaveExportButton range={range} />
          {/* ── Employees CSV / PDF ── */}
          <ExportBar onExport={async (fmt) => {
            const { from, to } = getRangeFilter(range);
            const { data: emps } = await db
              .from("employees")
              .select("emp_id,name,email,department,designation,type,status,join_date,gender,salary")
              .gte("join_date", from.slice(0, 10)).lte("join_date", to.slice(0, 10));
            const csv = toCSV((emps ?? []).map((r) => ({ ...r })));
            if (fmt === "csv") downloadBlob(csv, `hr-employees-${range}-${Date.now()}.csv`);
            else printAsPDF("HR — Employees", csv);
          }} />
        </div>
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : <KpiBar kpis={hrKpis} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Headcount by Department" subtitle="All active employees">
          {loading ? <Skeleton className="h-52" /> : deptHeadcount.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptHeadcount} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="dept" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT_STYLE} />
                <Bar dataKey="count" fill="hsl(215,65%,28%)" radius={[4,4,0,0]} name="Employees" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No employee data yet.</p>}
        </ChartCard>
        <ChartCard title="Leave by Type" subtitle="All leave requests">
          {loading ? <Skeleton className="h-52" /> : (
            <div className="flex items-center gap-6">
              <PieChart width={140} height={140}>
                <Pie data={leaveByType} cx={65} cy={65} innerRadius={38} outerRadius={62} paddingAngle={2} dataKey="count">
                  {leaveByType.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-2">
                {leaveByType.map((d) => (
                  <div key={d.type} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-muted-foreground">{d.type}</span>
                    </div>
                    <span className="font-semibold text-foreground">{d.count}</span>
                  </div>
                ))}
                {leaveByType.length === 0 && <p className="text-xs text-muted-foreground">No leave data yet.</p>}
              </div>
            </div>
          )}
        </ChartCard>
        <ChartCard title="Leave by Department" subtitle="Approved vs Pending" className="lg:col-span-2">
          {loading ? <Skeleton className="h-52" /> : deptLeave.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptLeave} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="dept" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT_STYLE} />
                <Bar dataKey="approved" fill="hsl(142,76%,36%)" radius={[4,4,0,0]} name="Approved" />
                <Bar dataKey="pending"  fill="hsl(38,92%,50%)"  radius={[4,4,0,0]} name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No leave data yet.</p>}
        </ChartCard>
        <PendingLeaveTable />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   TRANSPORT TAB — live from transport_routes
════════════════════════════════════════════════════════════════════════ */
function TransportReport({ range }: { range: string }) {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ active: "—", avgUtil: "—", overdue: "—", totalRoutes: "—" });
  const [routeData, setRouteData] = useState<{ route: string; capacity: number; used: number; util: number }[]>([]);

  useEffect(() => {
    setLoading(true);
    db.from("transport_routes").select("*").then(({ data }) => {
      const routes = data ?? [];
      const active = routes.filter((r) => r.status === "active").length;
      const totalRoutes = routes.length;

      const utils = routes.map((r) => r.capacity > 0 ? Math.round((r.enrolled / r.capacity) * 100) : 0);
      const avgUtil = utils.length ? (utils.reduce((a, b) => a + b, 0) / utils.length).toFixed(1) + "%" : "—";

      const routeRows = routes
        .map((r) => ({
          route: r.route_no,
          capacity: r.capacity,
          used: r.enrolled,
          util: r.capacity > 0 ? Math.round((r.enrolled / r.capacity) * 100) : 0,
        }))
        .sort((a, b) => b.util - a.util);

      setKpis({ active: String(active), avgUtil, overdue: "—", totalRoutes: String(totalRoutes) });
      setRouteData(routeRows);
      setLoading(false);
    });
  }, [range]);

  const transportKpis = [
    { label: "Total Routes",     value: kpis.totalRoutes, sub: "in the system",         up: null },
    { label: "Active Routes",    value: kpis.active,      sub: "currently operating",    up: null },
    { label: "Avg Utilization",  value: kpis.avgUtil,     sub: "seats filled",           up: true },
    { label: "Maintenance",      value: String(Number(kpis.totalRoutes) - Number(kpis.active)), sub: "routes unavailable", up: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Showing data for: <span className="font-medium text-foreground">{RANGES.find(r => r.value === range)?.label}</span></p>
        <ExportBar onExport={async (fmt) => {
          // Transport routes are not time-series; export all with created_at filter
          const { from, to } = getRangeFilter(range);
          const { data } = await db.from("transport_routes")
            .select("route_no,name,vehicle,driver,driver_phone,plate_no,capacity,enrolled,departure_time,return_time,distance,fee_per_month,status")
            .gte("created_at", from).lte("created_at", to);
          // Fall back to all routes if none match the window (routes rarely change)
          const fallback = data?.length ? data : (await db.from("transport_routes").select("route_no,name,vehicle,driver,driver_phone,plate_no,capacity,enrolled,departure_time,return_time,distance,fee_per_month,status")).data ?? [];
          const csv = toCSV(fallback.map((r) => ({ ...r })));
          if (fmt === "csv") downloadBlob(csv, `transport-routes-${range}-${Date.now()}.csv`);
          else printAsPDF("Transport Routes", csv);
        }} />
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : <KpiBar kpis={transportKpis} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Route Utilization" subtitle="Enrolled vs capacity per route">
          {loading ? <Skeleton className="h-52" /> : routeData.length > 0 ? (
            <div className="space-y-3 mt-1">
              {routeData.map((r) => (
                <div key={r.route} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">{r.route}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-foreground">{r.used}/{r.capacity} seats</span>
                      <span className={`font-bold ${r.util >= 90 ? "text-success" : r.util >= 70 ? "text-warning" : "text-error"}`}>{r.util}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(r.util, 100)}%`,
                        background: r.util >= 90 ? "hsl(142,76%,36%)" : r.util >= 70 ? "hsl(38,92%,50%)" : "hsl(0,72%,51%)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No route data yet.</p>}
        </ChartCard>
        <ChartCard title="Capacity vs Enrolled" subtitle="All routes">
          {loading ? <Skeleton className="h-52" /> : routeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={routeData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="route" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="capacity" fill="hsl(215,20%,88%)" radius={[4,4,0,0]} name="Capacity" />
                <Bar dataKey="used"     fill="hsl(215,65%,28%)" radius={[4,4,0,0]} name="Enrolled" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No route data yet.</p>}
        </ChartCard>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   EXAMS TAB — live from exam_results + exam_schedule
════════════════════════════════════════════════════════════════════════ */
function ExamsReport({ range }: { range: string }) {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ total: "—", published: "—", avgScore: "—", scheduled: "—" });
  const [courseData, setCourseData] = useState<{ course: string; avg: number; pass: number }[]>([]);
  const [gradeDist, setGradeDist]   = useState<{ grade: string; count: number; color: string }[]>([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      db.from("exam_results").select("*"),
      db.from("exam_schedule").select("status"),
    ]).then(([rRes, sRes]) => {
      const results  = rRes.data ?? [];
      const schedule = sRes.data ?? [];

      const total      = results.length;
      const published  = results.filter((r) => r.status === "published").length;
      const scheduled  = schedule.filter((s) => s.status === "scheduled").length;
      const totals     = results.filter((r) => r.total != null).map((r) => Number(r.total));
      const avgScore   = totals.length ? (totals.reduce((a, b) => a + b, 0) / totals.length).toFixed(1) : "—";

      // Grade distribution
      const gradeCounts: Record<string, number> = {};
      results.forEach((r) => { if (r.grade) gradeCounts[r.grade] = (gradeCounts[r.grade] ?? 0) + 1; });
      const gradeOrder = ["A+","A","A-","B+","B","B-","C+","C","D","F"];
      const dist = gradeOrder.filter((g) => gradeCounts[g]).map((g) => ({
        grade: g, count: gradeCounts[g], color: gradeColor(g),
      }));

      // Course averages
      const courseMap: Record<string, number[]> = {};
      results.forEach((r) => {
        if (!r.course) return;
        if (!courseMap[r.course]) courseMap[r.course] = [];
        if (r.total != null) courseMap[r.course].push(Number(r.total));
      });
      const courseRows = Object.entries(courseMap)
        .map(([course, vals]) => {
          const avg  = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
          const pass = results.filter((r) => r.course === course && r.grade && r.grade !== "F").length;
          return { course: course.length > 10 ? course.slice(0, 8) + ".." : course, avg: Math.round(avg), pass };
        })
        .sort((a, b) => b.avg - a.avg)
        .slice(0, 6);

      setKpis({ total: String(total), published: String(published), avgScore: avgScore + (avgScore !== "—" ? "/100" : ""), scheduled: String(scheduled) });
      setGradeDist(dist);
      setCourseData(courseRows);
      setLoading(false);
    });
  }, [range]);

  const examKpis = [
    { label: "Total Results",   value: kpis.total,     sub: "in database",           up: null },
    { label: "Published",       value: kpis.published, sub: "visible to students",   up: true },
    { label: "Avg Total Score", value: kpis.avgScore,  sub: "internal+midterm+final", up: null },
    { label: "Scheduled Exams", value: kpis.scheduled, sub: "upcoming exams",         up: null },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Showing data for: <span className="font-medium text-foreground">{RANGES.find(r => r.value === range)?.label}</span></p>
        <ExportBar onExport={async (fmt) => {
          const { from, to } = getRangeFilter(range);
          const [{ data: results }, { data: schedule }] = await Promise.all([
            db.from("exam_results").select("student_id,student,course,internal,midterm,final,total,grade,status")
              .gte("created_at", from).lte("created_at", to),
            db.from("exam_schedule").select("title,course,type,exam_date,time,room,status")
              .gte("exam_date", from.slice(0, 10)).lte("exam_date", to.slice(0, 10)),
          ]);
          if (fmt === "csv") {
            downloadBlob(toCSV((results ?? []).map((r) => ({ ...r }))), `exam-results-${range}-${Date.now()}.csv`);
          } else {
            printAsPDF("Exams — Results", toCSV((results ?? []).map((r) => ({ ...r }))));
          }
        }} />
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : <KpiBar kpis={examKpis} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Average Score by Course" subtitle="Total marks per course">
          {loading ? <Skeleton className="h-52" /> : courseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={courseData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="course" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT_STYLE} />
                <Bar dataKey="avg"  fill="hsl(215,65%,28%)" radius={[4,4,0,0]} name="Avg Score" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground py-10 text-center">No results data yet.</p>}
        </ChartCard>
        <ChartCard title="Grade Distribution" subtitle="All exam results">
          {loading ? <Skeleton className="h-52" /> : (
            <div className="flex items-center gap-6">
              <PieChart width={140} height={140}>
                <Pie data={gradeDist} cx={65} cy={65} innerRadius={38} outerRadius={62} paddingAngle={2} dataKey="count">
                  {gradeDist.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-1.5">
                {gradeDist.map((d) => (
                  <div key={d.grade} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-muted-foreground font-medium">{d.grade}</span>
                    </div>
                    <span className="font-semibold text-foreground">{d.count}</span>
                  </div>
                ))}
                {gradeDist.length === 0 && <p className="text-xs text-muted-foreground">No graded results yet.</p>}
              </div>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

/* ─── saved reports list ─────────────────────────────────────────────── */
const SAVED_REPORTS = [
  { title: "Academics Summary — Spring 2025",       cat: "Academics", date: "Mar 7, 2025",  size: "2.4 MB" },
  { title: "Fee Collection Report — February 2025", cat: "Finance",   date: "Mar 5, 2025",  size: "3.1 MB" },
  { title: "Department-wise Attendance Analysis",   cat: "Attendance",date: "Mar 3, 2025",  size: "1.8 MB" },
  { title: "HR Headcount & Leave Statistics Q2",    cat: "HR",        date: "Feb 28, 2025", size: "1.5 MB" },
  { title: "Transport Route Utilization — Feb",     cat: "Transport", date: "Feb 25, 2025", size: "1.2 MB" },
  { title: "GPA Trend & Pass Rate Report",          cat: "Academics", date: "Feb 20, 2025", size: "2.1 MB" },
];

const CAT_COLORS: Record<string, string> = {
  Academics:  "bg-info-muted text-info",
  Finance:    "bg-success-muted text-success",
  Attendance: "bg-warning-muted text-warning",
  HR:         "bg-primary-muted text-primary",
  Transport:  "bg-accent-muted text-accent-foreground",
  Exams:      "bg-secondary/10 text-secondary-foreground",
};

/* ─── main page ──────────────────────────────────────────────────────── */
export default function Reports() {
  const [range, setRange]   = useState("3m");
  const [search, setSearch] = useState("");

  const filtered = SAVED_REPORTS.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.cat.toLowerCase().includes(search.toLowerCase()),
  );

  const TAB_META = [
    { value: "academics",  label: "Academics",  icon: GraduationCap },
    { value: "finance",    label: "Finance",    icon: DollarSign },
    { value: "attendance", label: "Attendance", icon: Users },
    { value: "hr",         label: "HR",         icon: UserCheck },
    { value: "transport",  label: "Transport",  icon: Bus },
    { value: "exams",      label: "Exams",      icon: FileText },
  ];

  return (
    <AppLayout title="Reports">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Reports & Analytics</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Live data from database</p>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Select value={range} onValueChange={setRange}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RANGES.map((r) => (
                  <SelectItem key={r.value} value={r.value} className="text-xs">{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="academics" className="space-y-4">
          <TabsList className="grid grid-cols-3 sm:grid-cols-6 w-full h-10">
            {TAB_META.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="text-xs gap-1.5">
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="academics">  <AcademicsReport  range={range} /></TabsContent>
          <TabsContent value="finance">    <FinanceReport    range={range} /></TabsContent>
          <TabsContent value="attendance"> <AttendanceReport range={range} /></TabsContent>
          <TabsContent value="hr">         <HRReport         range={range} /></TabsContent>
          <TabsContent value="transport">  <TransportReport  range={range} /></TabsContent>
          <TabsContent value="exams">      <ExamsReport      range={range} /></TabsContent>
        </Tabs>

        {/* Saved Reports Library */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Saved Reports
            </h3>
            <input
              placeholder="Search reports…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-xs border border-border rounded-lg px-3 py-1.5 bg-muted/40 outline-none focus:ring-1 ring-primary w-48 text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="divide-y divide-border">
            {filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No reports match your search.</p>
            ) : (
              filtered.map((r) => (
                <div key={r.title} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/40 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{r.title}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                        <Clock className="w-3 h-3" /> {r.date} · {r.size}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", CAT_COLORS[r.cat] ?? "bg-muted text-muted-foreground")}>
                      {r.cat}
                    </span>
                    <button
                      onClick={() => printAsPDF(r.title, `Title,Category,Date,Size\n"${r.title}","${r.cat}","${r.date}","${r.size}"`)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      <Download className="w-3 h-3" /> Download
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

