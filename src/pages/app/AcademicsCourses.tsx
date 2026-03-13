import { useState } from "react";
import { Search, Plus, BookOpen, Users, Clock, Grid, List, ChevronRight } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";

interface Course {
  id: string;
  code: string;
  title: string;
  program: string;
  department: string;
  creditHours: number;
  semester: number;
  instructor: string;
  enrolled: number;
  maxCapacity: number;
  schedule: string;
  type: "theory" | "lab" | "project";
  status: "active" | "inactive";
}

const COURSES: Course[] = [
  { id: "1",  code: "CS-401",  title: "Operating Systems",            program: "BSCS",   department: "Computer Science", creditHours: 3, semester: 7, instructor: "Dr. Imran Sheikh",  enrolled: 65, maxCapacity: 70, schedule: "Mon/Wed 09:00-10:30", type: "theory",  status: "active"   },
  { id: "2",  code: "CS-403",  title: "Database Systems",             program: "BSCS",   department: "Computer Science", creditHours: 3, semester: 5, instructor: "Ms. Zara Malik",    enrolled: 72, maxCapacity: 75, schedule: "Tue/Thu 11:00-12:30", type: "theory",  status: "active"   },
  { id: "3",  code: "CS-403L", title: "Database Systems Lab",         program: "BSCS",   department: "Computer Science", creditHours: 1, semester: 5, instructor: "Ms. Zara Malik",    enrolled: 36, maxCapacity: 40, schedule: "Wed 14:00-17:00",     type: "lab",     status: "active"   },
  { id: "4",  code: "CS-405",  title: "Software Engineering",         program: "BSCS",   department: "Computer Science", creditHours: 3, semester: 6, instructor: "Dr. Ahmed Siddiqui",enrolled: 58, maxCapacity: 65, schedule: "Mon/Wed 14:00-15:30", type: "theory",  status: "active"   },
  { id: "5",  code: "CS-407",  title: "Computer Networks",            program: "BSCS",   department: "Computer Science", creditHours: 3, semester: 6, instructor: "Prof. Hassan Ali",  enrolled: 61, maxCapacity: 65, schedule: "Tue/Thu 09:00-10:30", type: "theory",  status: "active"   },
  { id: "6",  code: "BBA-401", title: "Strategic Management",         program: "BBA",    department: "Business",         creditHours: 3, semester: 7, instructor: "Dr. Sara Qureshi",  enrolled: 88, maxCapacity: 90, schedule: "Mon/Wed 11:00-12:30", type: "theory",  status: "active"   },
  { id: "7",  code: "FIN-301", title: "Financial Management",         program: "BBA",    department: "Business",         creditHours: 3, semester: 5, instructor: "Mr. Bilal Chaudhry",enrolled: 92, maxCapacity: 95, schedule: "Tue/Thu 14:00-15:30", type: "theory",  status: "active"   },
  { id: "8",  code: "CE-301",  title: "Structural Analysis",          program: "BE Civil",department: "Engineering",     creditHours: 4, semester: 5, instructor: "Dr. Omar Farooq",   enrolled: 45, maxCapacity: 50, schedule: "Mon/Wed/Fri 08:00-09:00",type: "theory", status: "active"   },
  { id: "9",  code: "MED-501", title: "Clinical Medicine",            program: "MBBS",   department: "Medicine",         creditHours: 6, semester: 9, instructor: "Prof. Nadia Khan",  enrolled: 120,maxCapacity: 120, schedule: "Daily 08:00-13:00",   type: "theory",  status: "active"   },
  { id: "10", code: "LAW-201", title: "Constitutional Law",           program: "LLB",    department: "Law",              creditHours: 3, semester: 1, instructor: "Dr. Ali Hassan",    enrolled: 60, maxCapacity: 65, schedule: "Tue/Thu 10:00-11:30", type: "theory",  status: "active"   },
  { id: "11", code: "IT-301",  title: "Web Development",              program: "BSIT",   department: "Computer Science", creditHours: 3, semester: 5, instructor: "Ms. Amina Baig",    enrolled: 55, maxCapacity: 60, schedule: "Mon/Wed 16:00-17:30", type: "lab",     status: "active"   },
  { id: "12", code: "CS-499",  title: "Final Year Project",           program: "BSCS",   department: "Computer Science", creditHours: 6, semester: 8, instructor: "Dr. Imran Sheikh",  enrolled: 30, maxCapacity: 40, schedule: "Fri 14:00-17:00",     type: "project", status: "active"   },
  { id: "13", code: "MATH-101","title": "Calculus I",                  program: "BSCS",   department: "Computer Science", creditHours: 3, semester: 1, instructor: "Mr. Tariq Hussain", enrolled: 80, maxCapacity: 90, schedule: "Mon/Wed/Fri 09:00-10:00",type: "theory", status: "inactive" },
];

const DEPT_COLORS: Record<string, string> = {
  "Computer Science": "bg-info-muted text-info",
  "Business":         "bg-accent-muted text-accent-foreground",
  "Medicine":         "bg-success-muted text-success",
  "Engineering":      "bg-warning-muted text-warning",
  "Law":              "bg-primary-muted text-primary",
};

const TYPE_STYLE: Record<string, string> = {
  theory:  "bg-info-muted text-info",
  lab:     "bg-warning-muted text-warning",
  project: "bg-accent-muted text-accent-foreground",
};

export default function AcademicsCourses() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [view, setView] = useState<"grid" | "list">("list");

  const departments = [...new Set(COURSES.map(c => c.department))];
  const filtered = COURSES.filter((c) => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === "all" || c.department === deptFilter;
    return matchSearch && matchDept;
  });

  const totalEnrolled = COURSES.reduce((s, c) => s + c.enrolled, 0);
  const activeCourses = COURSES.filter(c => c.status === "active").length;

  return (
    <AppLayout title="Courses">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Course Catalog</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{activeCourses} active courses this semester</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">
            <Plus className="w-4 h-4" /> Add Course
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Courses",    value: COURSES.length,   icon: BookOpen, color: "bg-primary-muted text-primary" },
            { label: "Active",           value: activeCourses,    icon: Clock,    color: "bg-success-muted text-success" },
            { label: "Total Enrolled",   value: totalEnrolled.toLocaleString(), icon: Users, color: "bg-info-muted text-info" },
            { label: "Departments",      value: departments.length, icon: Grid,   color: "bg-accent-muted text-accent-foreground" },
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
        <div className="bg-card rounded-xl border border-border p-3 flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
            <option value="all">All Departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="flex items-center rounded-lg border border-border overflow-hidden">
            <button onClick={() => setView("list")} className={`p-2 transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}><List className="w-4 h-4" /></button>
            <button onClick={() => setView("grid")} className={`p-2 transition-colors ${view === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}><Grid className="w-4 h-4" /></button>
          </div>
        </div>

        {view === "list" ? (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    {["Code", "Course Title", "Department", "Credits", "Sem.", "Instructor", "Enrollment", "Type", "Status", ""].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((c) => {
                    const fillPct = Math.round((c.enrolled / c.maxCapacity) * 100);
                    return (
                      <tr key={c.id} className="hover:bg-muted/30 transition-colors cursor-pointer">
                        <td className="px-4 py-3"><span className="text-xs font-mono font-bold text-primary">{c.code}</span></td>
                        <td className="px-4 py-3"><span className="text-sm font-medium text-foreground">{c.title}</span></td>
                        <td className="px-4 py-3"><span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${DEPT_COLORS[c.department] || "bg-muted text-muted-foreground"}`}>{c.department}</span></td>
                        <td className="px-4 py-3 text-center"><span className="text-sm text-foreground">{c.creditHours}</span></td>
                        <td className="px-4 py-3 text-center"><span className="text-sm text-muted-foreground">{c.semester}</span></td>
                        <td className="px-4 py-3"><span className="text-xs text-muted-foreground">{c.instructor}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${fillPct >= 95 ? "bg-error" : fillPct >= 80 ? "bg-warning" : "bg-success"}`} style={{ width: `${fillPct}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground">{c.enrolled}/{c.maxCapacity}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3"><span className={`text-[11px] px-2 py-0.5 rounded-full font-medium capitalize ${TYPE_STYLE[c.type]}`}>{c.type}</span></td>
                        <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${c.status === "active" ? "bg-success-muted text-success" : "bg-muted text-muted-foreground"}`}>{c.status}</span></td>
                        <td className="px-4 py-3"><button className="p-1 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors"><ChevronRight className="w-4 h-4" /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((c) => {
              const fillPct = Math.round((c.enrolled / c.maxCapacity) * 100);
              return (
                <div key={c.id} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-all cursor-pointer group">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-primary">{c.code}</span>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${TYPE_STYLE[c.type]}`}>{c.type}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{c.title}</h3>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${DEPT_COLORS[c.department] || "bg-muted text-muted-foreground"}`}>{c.department}</span>
                  <div className="mt-3 text-[11px] text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{c.schedule}</div>
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] text-muted-foreground">Enrollment</span>
                      <span className="text-[11px] font-semibold text-foreground">{c.enrolled}/{c.maxCapacity}</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${fillPct >= 95 ? "bg-error" : fillPct >= 80 ? "bg-warning" : "bg-success"}`} style={{ width: `${fillPct}%` }} />
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] text-muted-foreground">{c.instructor}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
