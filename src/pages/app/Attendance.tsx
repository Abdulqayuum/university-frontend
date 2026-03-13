import { useState, useEffect } from "react";
import { Search, Download, AlertTriangle, CheckCircle, TrendingDown, Lock, BookOpen } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/backendClient";

// ── Types ──────────────────────────────────────────────────────────────────
interface AttendanceRecord {
  id: string;
  course: string;
  title: string;
  faculty: string;
  total: number;
  attended: number;
  pct: number;
}

interface CourseRow {
  id: string;
  code: string;
  title: string;
  faculty: string;
  section: string;
  enrolled: number;
  avgAttend: number;
  belowThreshold: number;
}

interface StudentRow {
  id: string;
  id2: string;
  name: string;
  course: string;
  total: number;
  attended: number;
  pct: number;
}

function AttendanceBadge({ pct }: { pct: number }) {
  if (pct >= 75) return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-success-muted text-success flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" />{pct}%</span>;
  if (pct >= 60) return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-warning-muted text-warning flex items-center gap-1 w-fit"><AlertTriangle className="w-3 h-3" />{pct}%</span>;
  return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-error-muted text-error flex items-center gap-1 w-fit"><TrendingDown className="w-3 h-3" />{pct}%</span>;
}

/* ── Student view: personal subject-level attendance ── */
function StudentAttendanceView() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const sid = user.studentId ?? user.name;
    db
      .from("attendance_records")
      .select("*")
      .or(`student_id.eq.${sid},name.ilike.%${user.name}%`)
      .then(({ data }) => {
        const rows: AttendanceRecord[] = (data ?? []).map((r) => ({
          id: r.id,
          course: r.course,
          title: r.course,
          faculty: r.faculty,
          total: r.total,
          attended: r.attended,
          pct: r.pct ?? Math.round((r.attended / r.total) * 100),
        }));
        setRecords(rows);
        setLoading(false);
      });
  }, [user]);

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading attendance…</div>;

  const overall = records.length > 0 ? Math.round(records.reduce((s, r) => s + r.pct, 0) / records.length) : 0;
  const atRisk = records.filter((r) => r.pct < 75).length;

  return (
    <div className="space-y-5">
      {/* Scope banner */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-primary-muted border border-primary/20 rounded-lg text-sm text-primary w-fit">
        <BookOpen className="w-4 h-4 flex-shrink-0" />
        <span>Showing your personal attendance — Spring 2025 · Semester 5</span>
      </div>

      {/* Personal KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-primary">{overall}%</div>
          <div className="text-[11px] font-medium text-foreground">Overall Attendance</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Across all courses</div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-foreground">{records.length}</div>
          <div className="text-[11px] font-medium text-foreground">Enrolled Courses</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Spring 2025</div>
        </div>
        <div className={`bg-card rounded-xl border border-border p-4 ${atRisk > 0 ? "border-warning/40" : ""}`}>
          <div className={`text-2xl font-bold ${atRisk > 0 ? "text-warning" : "text-success"}`}>{atRisk}</div>
          <div className="text-[11px] font-medium text-foreground">Below 75%</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{atRisk > 0 ? "Needs attention" : "All good!"}</div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-success">{records.filter((r) => r.pct >= 75).length}</div>
          <div className="text-[11px] font-medium text-foreground">Safe Courses</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Above threshold</div>
        </div>
      </div>

      {/* Warning notice */}
      {atRisk > 0 && (
        <div className="flex items-start gap-3 p-4 bg-warning-muted border border-warning/30 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-warning">Attendance Warning</div>
            <div className="text-xs text-warning/80 mt-0.5">
              You have {atRisk} course{atRisk > 1 ? "s" : ""} below the 75% threshold. Attendance below 75% may result in de-registration from the course.
            </div>
          </div>
        </div>
      )}

      {/* Subject-by-subject breakdown */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Course-wise Attendance</h3>
        </div>
        {records.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">No attendance records found.</div>
        ) : (
          <div className="divide-y divide-border">
            {records.map((rec) => {
              const remaining = Math.max(0, Math.ceil((0.75 * rec.total - rec.attended) / (1 - 0.75)));
              return (
                <div key={rec.id} className="px-5 py-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-primary">{rec.course}</span>
                        <span className="text-xs text-muted-foreground">{rec.title}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{rec.faculty}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{rec.attended}/{rec.total} classes</span>
                      <AttendanceBadge pct={rec.pct} />
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${rec.pct >= 75 ? "bg-success" : rec.pct >= 60 ? "bg-warning" : "bg-error"}`}
                      style={{ width: `${rec.pct}%` }}
                    />
                  </div>
                  {rec.pct < 75 && (
                    <div className="text-[11px] text-warning">
                      ⚠ You need to attend the next <strong>{remaining}</strong> consecutive class{remaining !== 1 ? "es" : ""} to reach 75%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Faculty view: only their courses + enrolled students ── */
function FacultyAttendanceView({ facultyName }: { facultyName: string }) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"courses" | "students">("courses");
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      db.from("attendance_courses").select("*").ilike("faculty", `%${facultyName}%`),
      db.from("attendance_records").select("*").ilike("faculty", `%${facultyName}%`),
    ]).then(([coursesRes, studentsRes]) => {
      setCourses(
        (coursesRes.data ?? []).map((c) => ({
          id: c.id,
          code: c.code,
          title: c.title,
          faculty: c.faculty,
          section: c.section,
          enrolled: c.enrolled,
          avgAttend: c.avg_attend ?? 0,
          belowThreshold: c.below_threshold ?? 0,
        }))
      );
      setStudents(
        (studentsRes.data ?? []).map((s) => ({
          id: s.id,
          id2: s.student_id,
          name: s.name,
          course: s.course,
          total: s.total,
          attended: s.attended,
          pct: s.pct ?? Math.round((s.attended / s.total) * 100),
        }))
      );
      setLoading(false);
    });
  }, [facultyName]);

  const filteredStudents = students.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.course.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading attendance…</div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-info-muted border border-info/20 rounded-lg text-sm text-info w-fit">
        <Lock className="w-4 h-4 flex-shrink-0" />
        <span>Showing attendance for your {courses.length} course{courses.length !== 1 ? "s" : ""} — Computer Science Dept.</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-foreground">{courses.length}</div>
          <div className="text-[11px] font-medium text-foreground">My Courses</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Spring 2025</div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-foreground">{students.length}</div>
          <div className="text-[11px] font-medium text-foreground">Total Students</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Across all sections</div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-warning">{students.filter((s) => s.pct < 75).length}</div>
          <div className="text-[11px] font-medium text-foreground">Below 75%</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Needs attention</div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-success">{courses.length > 0 ? Math.round(courses.reduce((s, c) => s + c.avgAttend, 0) / courses.length) : 0}%</div>
          <div className="text-[11px] font-medium text-foreground">Avg. Attendance</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Across your courses</div>
        </div>
      </div>

      <div className="flex gap-1 bg-muted p-1 rounded-lg w-fit">
        {(["courses", "students"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeTab === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            {tab === "courses" ? "My Courses" : "My Students"}
          </button>
        ))}
      </div>

      {activeTab === "courses" ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {courses.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm">No courses assigned for this semester.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  {["Course", "Section", "Enrolled", "Avg. Attendance", "Below 75%", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold text-primary">{c.code}</div>
                      <div className="text-xs text-muted-foreground">{c.title}</div>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{c.section}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground">{c.enrolled}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${c.avgAttend >= 75 ? "bg-success" : c.avgAttend >= 60 ? "bg-warning" : "bg-error"}`} style={{ width: `${c.avgAttend}%` }} />
                        </div>
                        <span className="text-sm font-medium text-foreground">{c.avgAttend}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${c.belowThreshold > 5 ? "text-error" : c.belowThreshold > 0 ? "text-warning" : "text-success"}`}>{c.belowThreshold}</span>
                    </td>
                    <td className="px-4 py-3">
                      {c.avgAttend >= 75 ? (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-success-muted text-success">Good</span>
                      ) : c.avgAttend >= 60 ? (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-warning-muted text-warning">Warning</span>
                      ) : (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-error-muted text-error">Critical</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 max-w-sm">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
          </div>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  {["Student", "ID", "Course", "Total Classes", "Attended", "Attendance"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredStudents.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">No students found.</td></tr>
                ) : filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold flex-shrink-0">
                          {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </div>
                        <span className="text-sm font-medium text-foreground">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs font-mono text-muted-foreground">{s.id2}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-semibold text-primary">{s.course}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground">{s.total}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{s.attended}</td>
                    <td className="px-4 py-3"><AttendanceBadge pct={s.pct} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Admin / global view ── */
function AdminAttendanceView() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"courses" | "students">("courses");
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      db.from("attendance_courses").select("*"),
      db.from("attendance_records").select("*"),
    ]).then(([coursesRes, studentsRes]) => {
      setCourses(
        (coursesRes.data ?? []).map((c) => ({
          id: c.id,
          code: c.code,
          title: c.title,
          faculty: c.faculty,
          section: c.section,
          enrolled: c.enrolled,
          avgAttend: c.avg_attend ?? 0,
          belowThreshold: c.below_threshold ?? 0,
        }))
      );
      setStudents(
        (studentsRes.data ?? []).map((s) => ({
          id: s.id,
          id2: s.student_id,
          name: s.name,
          course: s.course,
          total: s.total,
          attended: s.attended,
          pct: s.pct ?? Math.round((s.attended / s.total) * 100),
        }))
      );
      setLoading(false);
    });
  }, []);

  const filteredStudents = students.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.course.toLowerCase().includes(search.toLowerCase())
  );

  const avgAttendance = students.length > 0 ? (students.reduce((s, r) => s + r.pct, 0) / students.length).toFixed(1) : "0.0";
  const below75 = students.filter((s) => s.pct < 75).length;
  const below60 = students.filter((s) => s.pct < 60).length;
  const perfect = students.filter((s) => s.pct === 100).length;

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading attendance…</div>;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Avg. Attendance", value: `${avgAttendance}%`, colorClass: "text-success", sub: "All students" },
          { label: "Below 75%", value: String(below75), colorClass: "text-warning", sub: "Needs attention" },
          { label: "Below 60%", value: String(below60), colorClass: "text-error", sub: "Critical alert" },
          { label: "Perfect Attendance", value: String(perfect), colorClass: "text-primary", sub: "This semester" },
        ].map((c) => (
          <div key={c.label} className="bg-card rounded-xl border border-border p-4">
            <div className={`text-2xl font-bold mb-1 ${c.colorClass}`}>{c.value}</div>
            <div className="text-[11px] font-medium text-foreground">{c.label}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-muted p-1 rounded-lg w-fit">
        {(["courses", "students"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeTab === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            {tab === "courses" ? "By Course" : "By Student"}
          </button>
        ))}
      </div>

      {activeTab === "courses" ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-border">
            {courses.map((c) => (
              <div key={c.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-primary">{c.code} <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-xs ml-1">{c.section}</span></div>
                    <div className="text-xs text-muted-foreground">{c.title}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{c.faculty}</div>
                  </div>
                  {c.avgAttend >= 75 ? (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-success-muted text-success flex-shrink-0">Good</span>
                  ) : c.avgAttend >= 60 ? (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-warning-muted text-warning flex-shrink-0">Warning</span>
                  ) : (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-error-muted text-error flex-shrink-0">Critical</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${c.avgAttend >= 75 ? "bg-success" : c.avgAttend >= 60 ? "bg-warning" : "bg-error"}`} style={{ width: `${c.avgAttend}%` }} />
                  </div>
                  <span className="text-sm font-medium text-foreground">{c.avgAttend}%</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{c.enrolled} enrolled</span>
                  <span className={`font-semibold ${c.belowThreshold > 5 ? "text-error" : c.belowThreshold > 0 ? "text-warning" : "text-success"}`}>{c.belowThreshold} below 75%</span>
                </div>
              </div>
            ))}
          </div>
          {/* Desktop table */}
          <table className="hidden md:table w-full">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["Course", "Faculty", "Section", "Enrolled", "Avg. Attendance", "Below 75%", "Status"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-sm font-semibold text-primary">{c.code}</div>
                    <div className="text-xs text-muted-foreground">{c.title}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{c.faculty}</td>
                  <td className="px-4 py-3"><span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{c.section}</span></td>
                  <td className="px-4 py-3 text-sm text-foreground">{c.enrolled}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${c.avgAttend >= 75 ? "bg-success" : c.avgAttend >= 60 ? "bg-warning" : "bg-error"}`} style={{ width: `${c.avgAttend}%` }} />
                      </div>
                      <span className="text-sm font-medium text-foreground">{c.avgAttend}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${c.belowThreshold > 5 ? "text-error" : c.belowThreshold > 0 ? "text-warning" : "text-success"}`}>{c.belowThreshold}</span>
                  </td>
                  <td className="px-4 py-3">
                    {c.avgAttend >= 75 ? (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-success-muted text-success">Good</span>
                    ) : c.avgAttend >= 60 ? (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-warning-muted text-warning">Warning</span>
                    ) : (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-error-muted text-error">Critical</span>
                    )}
                  </td>
                </tr>
              ))}
              {courses.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No course data available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 max-w-sm">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
          </div>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-border">
              {filteredStudents.map((s) => (
                <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold flex-shrink-0">
                      {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{s.name}</div>
                      <div className="text-[11px] text-muted-foreground">{s.id2} · <span className="font-semibold text-primary">{s.course}</span></div>
                      <div className="text-[11px] text-muted-foreground">{s.attended}/{s.total} classes</div>
                    </div>
                  </div>
                  <AttendanceBadge pct={s.pct} />
                </div>
              ))}
            </div>
            {/* Desktop table */}
            <table className="hidden md:table w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  {["Student", "ID", "Course", "Total Classes", "Attended", "Attendance"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold flex-shrink-0">
                          {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </div>
                        <span className="text-sm font-medium text-foreground">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs font-mono text-muted-foreground">{s.id2}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-semibold text-primary">{s.course}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground">{s.total}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{s.attended}</td>
                    <td className="px-4 py-3"><AttendanceBadge pct={s.pct} /></td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">No students found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main page ── */
export default function Attendance() {
  const { user, role } = useAuth();

  const isStudent = role === "student";
  const isFaculty = role === "faculty" || role === "hod";
  const facultyName = user?.name ?? "";

  return (
    <AppLayout title="Attendance">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {isStudent ? "My Attendance" : "Attendance Overview"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">Spring 2025 · Week 8 of 18</p>
          </div>
          {!isStudent && (
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:bg-muted transition-colors">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          )}
        </div>

        {isStudent && <StudentAttendanceView />}
        {isFaculty && <FacultyAttendanceView facultyName={facultyName} />}
        {!isStudent && !isFaculty && <AdminAttendanceView />}
      </div>
    </AppLayout>
  );
}

