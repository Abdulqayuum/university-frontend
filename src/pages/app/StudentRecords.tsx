import { useState } from "react";
import { Search, Download, GraduationCap, BookOpen, TrendingUp, Award, ChevronRight, FileText } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";

interface AcademicRecord {
  id: string;
  studentId: string;
  name: string;
  program: string;
  department: string;
  semester: number;
  cgpa: number;
  creditHours: number;
  completedCredits: number;
  status: "active" | "graduated" | "on_leave" | "suspended";
  lastSemesterGPA: number;
  courses: { code: string; title: string; credits: number; grade: string; gradePoints: number }[];
}

const RECORDS: AcademicRecord[] = [
  {
    id: "1", studentId: "STU-2021-0001", name: "Ahmed Hassan", program: "BSCS", department: "Computer Science",
    semester: 6, cgpa: 3.72, creditHours: 136, completedCredits: 82, status: "active", lastSemesterGPA: 3.85,
    courses: [
      { code: "CS-401", title: "Operating Systems", credits: 3, grade: "A", gradePoints: 4.0 },
      { code: "CS-403", title: "Database Systems", credits: 3, grade: "A-", gradePoints: 3.7 },
      { code: "CS-405", title: "Software Engineering", credits: 3, grade: "B+", gradePoints: 3.3 },
      { code: "CS-407", title: "Computer Networks", credits: 3, grade: "A", gradePoints: 4.0 },
      { code: "MATH-301", title: "Numerical Analysis", credits: 3, grade: "B+", gradePoints: 3.3 },
    ],
  },
  {
    id: "2", studentId: "STU-2021-0002", name: "Fatima Khan", program: "BBA", department: "Business",
    semester: 6, cgpa: 3.45, creditHours: 128, completedCredits: 76, status: "active", lastSemesterGPA: 3.30,
    courses: [
      { code: "BBA-401", title: "Strategic Management", credits: 3, grade: "B+", gradePoints: 3.3 },
      { code: "BBA-403", title: "Business Ethics", credits: 3, grade: "A-", gradePoints: 3.7 },
      { code: "FIN-301", title: "Financial Management", credits: 3, grade: "B", gradePoints: 3.0 },
      { code: "MKT-301", title: "Marketing Management", credits: 3, grade: "B+", gradePoints: 3.3 },
    ],
  },
  {
    id: "3", studentId: "STU-2022-0045", name: "Omar Farooq", program: "BE Civil", department: "Engineering",
    semester: 4, cgpa: 3.88, creditHours: 140, completedCredits: 56, status: "active", lastSemesterGPA: 3.92,
    courses: [
      { code: "CE-301", title: "Structural Analysis", credits: 4, grade: "A", gradePoints: 4.0 },
      { code: "CE-303", title: "Fluid Mechanics", credits: 3, grade: "A", gradePoints: 4.0 },
      { code: "CE-305", title: "Surveying", credits: 3, grade: "A-", gradePoints: 3.7 },
    ],
  },
  {
    id: "4", studentId: "STU-2020-0112", name: "Zara Ahmed", program: "MBBS", department: "Medicine",
    semester: 8, cgpa: 3.21, creditHours: 240, completedCredits: 192, status: "active", lastSemesterGPA: 3.10,
    courses: [
      { code: "MED-501", title: "Clinical Medicine", credits: 6, grade: "B+", gradePoints: 3.3 },
      { code: "MED-503", title: "Surgery", credits: 6, grade: "B", gradePoints: 3.0 },
    ],
  },
  {
    id: "5", studentId: "STU-2023-0201", name: "Ali Raza", program: "LLB", department: "Law",
    semester: 2, cgpa: 3.55, creditHours: 150, completedCredits: 30, status: "active", lastSemesterGPA: 3.55,
    courses: [
      { code: "LAW-201", title: "Constitutional Law", credits: 3, grade: "A-", gradePoints: 3.7 },
      { code: "LAW-203", title: "Criminal Law", credits: 3, grade: "B+", gradePoints: 3.3 },
      { code: "LAW-205", title: "Contract Law", credits: 3, grade: "A", gradePoints: 4.0 },
    ],
  },
  {
    id: "6", studentId: "STU-2022-0087", name: "Sarah Malik", program: "BSIT", department: "Computer Science",
    semester: 4, cgpa: 2.10, creditHours: 130, completedCredits: 52, status: "suspended", lastSemesterGPA: 1.95,
    courses: [
      { code: "IT-301", title: "Web Development", credits: 3, grade: "C", gradePoints: 2.0 },
      { code: "IT-303", title: "Mobile Computing", credits: 3, grade: "D", gradePoints: 1.0 },
    ],
  },
  {
    id: "7", studentId: "STU-2019-0030", name: "Ayesha Siddiqui", program: "BA English", department: "Arts",
    semester: 10, cgpa: 3.90, creditHours: 120, completedCredits: 120, status: "graduated", lastSemesterGPA: 3.95,
    courses: [],
  },
];

const STATUS_STYLE: Record<string, string> = {
  active: "bg-success-muted text-success",
  graduated: "bg-primary-muted text-primary",
  on_leave: "bg-warning-muted text-warning",
  suspended: "bg-error-muted text-error",
};

const GRADE_COLOR: Record<string, string> = {
  A: "text-success font-bold", "A-": "text-success", "B+": "text-primary", B: "text-primary",
  "B-": "text-warning", C: "text-warning", D: "text-error", F: "text-error font-bold",
};

export default function StudentRecords() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [selected, setSelected] = useState<AcademicRecord | null>(null);

  const departments = [...new Set(RECORDS.map((r) => r.department))];
  const filtered = RECORDS.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.studentId.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === "all" || r.department === deptFilter;
    return matchSearch && matchDept;
  });

  const progressPercent = (r: AcademicRecord) => Math.round((r.completedCredits / r.creditHours) * 100);

  return (
    <AppLayout title="Academic Records">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Academic Records</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Detailed transcripts and academic performance</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Download className="w-4 h-4" />
            Export Transcripts
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Students", value: RECORDS.length, icon: GraduationCap, color: "bg-primary-muted text-primary" },
            { label: "Active", value: RECORDS.filter(r => r.status === "active").length, icon: BookOpen, color: "bg-success-muted text-success" },
            { label: "Avg. CGPA", value: (RECORDS.reduce((s, r) => s + r.cgpa, 0) / RECORDS.length).toFixed(2), icon: TrendingUp, color: "bg-info-muted text-info" },
            { label: "Graduated", value: RECORDS.filter(r => r.status === "graduated").length, icon: Award, color: "bg-accent-muted text-accent-foreground" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-lg font-bold text-foreground">{s.value}</div>
                  <div className="text-[11px] text-muted-foreground">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className={`grid gap-4 ${selected ? "grid-cols-1 lg:grid-cols-5" : "grid-cols-1"}`}>
          {/* Table */}
          <div className={selected ? "lg:col-span-3" : ""}>
            {/* Filters */}
            <div className="bg-card rounded-xl border border-border p-3 flex flex-wrap gap-3 items-center mb-4">
              <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 min-w-[180px]">
                <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or ID…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
              </div>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                <option value="all">All Departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      {["Student", "Program", "Sem.", "CGPA", "Progress", "Status", ""].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map((r) => (
                      <tr key={r.id} onClick={() => setSelected(selected?.id === r.id ? null : r)} className={`hover:bg-muted/30 transition-colors cursor-pointer ${selected?.id === r.id ? "bg-primary-muted/30" : ""}`}>
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-foreground">{r.name}</div>
                          <div className="text-[11px] text-muted-foreground font-mono">{r.studentId}</div>
                        </td>
                        <td className="px-4 py-3"><span className="text-xs text-muted-foreground">{r.program}</span></td>
                        <td className="px-4 py-3"><span className="text-sm text-foreground">{r.semester}</span></td>
                        <td className="px-4 py-3">
                          <span className={`text-sm font-bold ${r.cgpa >= 3.5 ? "text-success" : r.cgpa >= 3.0 ? "text-primary" : r.cgpa >= 2.5 ? "text-warning" : "text-error"}`}>
                            {r.cgpa.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden min-w-[60px]">
                              <div className="h-full bg-primary rounded-full" style={{ width: `${progressPercent(r)}%` }} />
                            </div>
                            <span className="text-[11px] text-muted-foreground">{progressPercent(r)}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[r.status]}`}>
                            {r.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button className="p-1 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Detail Panel */}
          {selected && (
            <div className="lg:col-span-2 bg-card rounded-xl border border-border overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-foreground">{selected.name}</div>
                  <div className="text-[11px] text-muted-foreground font-mono">{selected.studentId}</div>
                </div>
                <button onClick={() => setSelected(null)} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded hover:bg-muted">✕</button>
              </div>

              {/* GPA Summary */}
              <div className="p-4 grid grid-cols-2 gap-3 border-b border-border">
                {[
                  { label: "CGPA", value: selected.cgpa.toFixed(2), color: selected.cgpa >= 3.5 ? "text-success" : selected.cgpa >= 3.0 ? "text-primary" : "text-warning" },
                  { label: "Last Sem GPA", value: selected.lastSemesterGPA.toFixed(2), color: "text-info" },
                  { label: "Credits Done", value: `${selected.completedCredits}/${selected.creditHours}`, color: "text-foreground" },
                  { label: "Semester", value: selected.semester, color: "text-foreground" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-muted/40 rounded-lg p-3 text-center">
                    <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Courses */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Current Semester Courses</div>
                {selected.courses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No active courses
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selected.courses.map((c) => (
                      <div key={c.code} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div>
                          <div className="text-xs font-mono font-bold text-primary">{c.code}</div>
                          <div className="text-xs text-foreground mt-0.5">{c.title}</div>
                          <div className="text-[10px] text-muted-foreground">{c.credits} Credit Hours</div>
                        </div>
                        <div className="text-right">
                          <span className={`text-sm font-bold ${GRADE_COLOR[c.grade] || "text-foreground"}`}>{c.grade}</span>
                          <div className="text-[10px] text-muted-foreground">{c.gradePoints.toFixed(1)} pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-4 py-3 border-t border-border">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
                  <Download className="w-4 h-4" /> Download Transcript
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
