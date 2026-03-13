import { useState } from "react";
import { Search, Plus, BookOpen, Users, Clock, Award, ChevronRight, Grid, List } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";

interface Program {
  id: string;
  code: string;
  title: string;
  degree: string;
  department: string;
  duration: string;
  creditHours: number;
  students: number;
  faculty: number;
  status: "active" | "inactive";
  courses: number;
}

const PROGRAMS: Program[] = [
  { id: "1", code: "BSCS", title: "Bachelor of Science in Computer Science", degree: "BS", department: "Computer Science", duration: "4 Years", creditHours: 136, students: 842, faculty: 24, status: "active", courses: 48 },
  { id: "2", code: "BSIT", title: "Bachelor of Science in Information Technology", degree: "BS", department: "Computer Science", duration: "4 Years", creditHours: 130, students: 620, faculty: 18, status: "active", courses: 44 },
  { id: "3", code: "BBA", title: "Bachelor of Business Administration", degree: "BBA", department: "Business", duration: "4 Years", creditHours: 128, students: 1240, faculty: 32, status: "active", courses: 42 },
  { id: "4", code: "MBA", title: "Master of Business Administration", degree: "MBA", department: "Business", duration: "2 Years", creditHours: 66, students: 380, faculty: 20, status: "active", courses: 24 },
  { id: "5", code: "MBBS", title: "Bachelor of Medicine, Bachelor of Surgery", degree: "MBBS", department: "Medicine", duration: "5 Years", creditHours: 240, students: 960, faculty: 86, status: "active", courses: 82 },
  { id: "6", code: "BE-CE", title: "Bachelor of Engineering in Civil Engineering", degree: "BE", department: "Engineering", duration: "4 Years", creditHours: 140, students: 540, faculty: 28, status: "active", courses: 52 },
  { id: "7", code: "BE-EE", title: "Bachelor of Engineering in Electrical Engineering", degree: "BE", department: "Engineering", duration: "4 Years", creditHours: 142, students: 480, faculty: 26, status: "active", courses: 50 },
  { id: "8", code: "LLB", title: "Bachelor of Laws", degree: "LLB", department: "Law", duration: "5 Years", creditHours: 150, students: 360, faculty: 22, status: "active", courses: 56 },
  { id: "9", code: "BA-ENG", title: "Bachelor of Arts in English Literature", degree: "BA", department: "Arts", duration: "4 Years", creditHours: 120, students: 290, faculty: 14, status: "active", courses: 38 },
  { id: "10", code: "PHARMD", title: "Doctor of Pharmacy", degree: "Pharm-D", department: "Medicine", duration: "5 Years", creditHours: 200, students: 460, faculty: 30, status: "active", courses: 68 },
  { id: "11", code: "MSCS", title: "Master of Science in Computer Science", degree: "MS", department: "Computer Science", duration: "2 Years", creditHours: 30, students: 180, faculty: 16, status: "active", courses: 16 },
  { id: "12", code: "BSPHY", title: "Bachelor of Science in Physics", degree: "BS", department: "Sciences", duration: "4 Years", creditHours: 132, students: 140, faculty: 12, status: "inactive", courses: 40 },
];

const DEPT_COLORS: Record<string, string> = {
  "Computer Science": "bg-info-muted text-info",
  "Business": "bg-accent-muted text-accent-foreground",
  "Medicine": "bg-success-muted text-success",
  "Engineering": "bg-warning-muted text-warning",
  "Law": "bg-primary-muted text-primary",
  "Arts": "bg-error-muted text-error",
  "Sciences": "bg-muted text-muted-foreground",
};

export default function Academics() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  const departments = [...new Set(PROGRAMS.map((p) => p.department))];
  const filtered = PROGRAMS.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === "all" || p.department === deptFilter;
    return matchSearch && matchDept;
  });

  return (
    <AppLayout title="Academics">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Academic Programs</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} programs across {departments.length} departments</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">
            <Plus className="w-4 h-4" />
            Add Program
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Programs", value: "94", sub: "All degree levels", icon: Award, color: "bg-primary-muted text-primary" },
            { label: "Active Courses", value: "1,284", sub: "This semester", icon: BookOpen, color: "bg-info-muted text-info" },
            { label: "Total Enrolled", value: "12,400", sub: "Across programs", icon: Users, color: "bg-success-muted text-success" },
            { label: "Departments", value: "8", sub: "Faculties", icon: Grid, color: "bg-accent-muted text-accent-foreground" },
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

        {/* Filters */}
        <div className="bg-card rounded-xl border border-border p-4 flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search programs…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
            <option value="all">All Departments</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="flex items-center rounded-lg border border-border overflow-hidden">
            <button onClick={() => setView("grid")} className={`p-2 transition-colors ${view === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}>
              <Grid className="w-4 h-4" />
            </button>
            <button onClick={() => setView("list")} className={`p-2 transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Program cards */}
        {view === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((p) => (
              <div key={p.id} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-all cursor-pointer group animate-fade-in">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{p.code}</span>
                    <h3 className="text-sm font-semibold text-foreground mt-0.5 leading-snug group-hover:text-primary transition-colors">{p.title}</h3>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ml-2 ${p.status === "active" ? "bg-success-muted text-success" : "bg-muted text-muted-foreground"}`}>
                    {p.status === "active" ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${DEPT_COLORS[p.department] || "bg-muted text-muted-foreground"}`}>
                    {p.department}
                  </span>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {p.duration}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
                  {[
                    { label: "Students", value: p.students.toLocaleString(), icon: Users },
                    { label: "Courses", value: p.courses, icon: BookOpen },
                    { label: "Credits", value: p.creditHours, icon: Award },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.label} className="text-center">
                        <div className="text-base font-bold text-foreground">{stat.value}</div>
                        <div className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                          <Icon className="w-3 h-3" /> {stat.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button className="w-full mt-4 flex items-center justify-center gap-1 text-xs text-primary font-medium hover:underline">
                  View Details <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    {["Code", "Program Title", "Dept.", "Duration", "Credits", "Students", "Courses", "Status", ""].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-muted/30 transition-colors cursor-pointer">
                      <td className="px-4 py-3"><span className="text-xs font-mono font-bold text-primary">{p.code}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-foreground font-medium">{p.title}</span></td>
                      <td className="px-4 py-3"><span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${DEPT_COLORS[p.department] || "bg-muted text-muted-foreground"}`}>{p.department}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-muted-foreground">{p.duration}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-foreground">{p.creditHours}</span></td>
                      <td className="px-4 py-3"><span className="text-sm font-semibold text-foreground">{p.students.toLocaleString()}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-foreground">{p.courses}</span></td>
                      <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${p.status === "active" ? "bg-success-muted text-success" : "bg-muted text-muted-foreground"}`}>{p.status}</span></td>
                      <td className="px-4 py-3"><button className="p-1 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors"><ChevronRight className="w-4 h-4" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
