import { useEffect, useRef, useState } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { Calendar, Clock, FileCheck, Users, Trophy, AlertCircle, Lock, Save } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/backendClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const GRADE_COLOR: Record<string, string> = {
  "A":  "text-success font-bold",
  "A-": "text-success font-bold",
  "B+": "text-info font-semibold",
  "B":  "text-info font-semibold",
  "B-": "text-primary font-semibold",
  "C+": "text-warning font-semibold",
  "C":  "text-warning",
  "F":  "text-destructive font-bold",
};

function calcGrade(total: number): string {
  if (total >= 90) return "A";
  if (total >= 85) return "A-";
  if (total >= 80) return "B+";
  if (total >= 75) return "B";
  if (total >= 70) return "B-";
  if (total >= 65) return "C+";
  if (total >= 60) return "C";
  return "F";
}

interface ExamEntry {
  id: string;
  course: string;
  title: string;
  date: string;
  time: string;
  room: string;
  type: string;
  status: string;
}

interface ResultEntry {
  id: string;
  course: string;
  student: string;
  studentId: string;
  internal: number | null;
  midterm: number | null;
  final: number | null;
  total: number | null;
  grade: string | null;
  status: string;
  ownerId: string | null;
  // local edit state
  _editInternal?: string;
  _editMidterm?: string;
  _editFinal?: string;
  _saving?: boolean;
}

// ─── Inline editable marks cell ──────────────────────────────────────────────
function MarksCell({
  value,
  max,
  editable,
  onSave,
}: {
  value: number | null;
  max: number;
  editable: boolean;
  onSave: (val: number | null) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value ?? ""));
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = async () => {
    const num = draft.trim() === "" ? null : Number(draft);
    if (num !== null && (isNaN(num) || num < 0 || num > max)) {
      setDraft(String(value ?? ""));
      setEditing(false);
      return;
    }
    setSaving(true);
    await onSave(num);
    setSaving(false);
    setEditing(false);
  };

  if (!editable) {
    return (
      <span className="text-sm text-foreground">
        {value ?? <span className="text-muted-foreground">—</span>}
      </span>
    );
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        min={0}
        max={max}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") { setDraft(String(value ?? "")); setEditing(false); }
        }}
        className="w-14 px-2 py-1 rounded border border-primary bg-primary/5 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary text-center"
        autoFocus
        disabled={saving}
      />
    );
  }

  return (
    <button
      onClick={() => { setDraft(String(value ?? "")); setEditing(true); }}
      title={`Click to edit (max ${max})`}
      className={cn(
        "min-w-[2.5rem] px-2 py-0.5 rounded text-sm text-foreground text-center border border-transparent",
        "hover:border-primary/40 hover:bg-primary/5 transition-colors cursor-pointer",
        value === null && "text-muted-foreground italic"
      )}
    >
      {saving ? "…" : (value ?? "—")}
    </button>
  );
}

export default function Exams() {
  const { role, user } = useAuth();
  const { toast } = useToast();
  const [schedule, setSchedule] = useState<ExamEntry[]>([]);
  const [results, setResults] = useState<ResultEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const isStudent   = role === "student";
  const isFaculty   = role === "faculty" || role === "hod";
  const isExamAdmin = role === "exam_officer" || role === "super_admin" || role === "registrar";
  const canEdit     = isExamAdmin || isFaculty;

  useEffect(() => {
    Promise.all([
      db.from("exam_schedule").select("*").order("exam_date"),
      db.from("exam_results").select("*").order("created_at"),
    ]).then(([schedRes, resRes]) => {
      setSchedule(
        (schedRes.data ?? []).map((e) => ({
          id: e.id,
          course: e.course,
          title: e.title,
          date: e.exam_date,
          time: e.time,
          room: e.room,
          type: e.type,
          status: e.status,
        }))
      );
      setResults(
        (resRes.data ?? []).map((r) => ({
          id: r.id,
          course: r.course,
          student: r.student,
          studentId: r.student_id,
          internal: r.internal,
          midterm: r.midterm,
          final: r.final,
          total: r.total,
          grade: r.grade,
          status: r.status,
          ownerId: r.owner_id,
        }))
      );
      setLoading(false);
    });
  }, []);

  // Save a single marks field for a result row
  const saveMarks = async (
    rowId: string,
    field: "internal" | "midterm" | "final",
    val: number | null
  ) => {
    // Compute new totals/grade
    const row = results.find((r) => r.id === rowId);
    if (!row) return;
    const updated = { ...row, [field]: val };
    const internal = updated.internal ?? 0;
    const midterm  = updated.midterm  ?? 0;
    const final    = updated.final;
    const total    = final !== null ? internal + midterm + final : null;
    const grade    = total !== null ? calcGrade(total) : null;
    const status   = total !== null ? "published" : "pending";

    const { error } = await db
      .from("exam_results")
      .update({ [field]: val, total, grade, status })
      .eq("id", rowId);

    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }

    setResults((prev) =>
      prev.map((r) => r.id === rowId ? { ...r, [field]: val, total, grade, status } : r)
    );

    toast({
      title: "Marks saved",
      description: `${field.charAt(0).toUpperCase() + field.slice(1)} marks updated${total !== null ? ` · Total: ${total} · Grade: ${grade}` : ""}.`,
    });
  };

  // Filter schedule & results for student view
  const visibleSchedule = isStudent && user
    ? schedule.filter((e) =>
        results.some((r) => r.course === e.course && r.ownerId === user.id)
      )
    : schedule;

  const visibleResults = isStudent && user
    ? results.filter((r) => r.ownerId === user.id)
    : results;

  if (loading) {
    return (
      <AppLayout title="Examinations">
        <div className="py-10 text-center text-sm text-muted-foreground">Loading exam data…</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Examinations">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {isStudent ? "My Examinations" : "Examinations & Results"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
              {isStudent && <Lock className="w-3 h-3" />}
              {isStudent
                ? "Your personal exam schedule & results — Spring 2025"
                : "Spring 2025 Final Exams"}
            </p>
          </div>
          {canEdit && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-primary/5 border border-primary/20 px-3 py-1.5 rounded-full">
              <Save className="w-3 h-3 text-primary" />
              Click any score cell to edit
            </div>
          )}
        </div>

        {/* Stats — hide for students */}
        {!isStudent && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Exams Scheduled",   value: String(schedule.length),                                      icon: Calendar,    color: "bg-primary/10 text-primary"   },
              { label: "Results Published",  value: String(results.filter(r => r.status === "published").length), icon: FileCheck,   color: "bg-success/10 text-success"   },
              { label: "Pending Results",    value: String(results.filter(r => r.status !== "published").length), icon: AlertCircle, color: "bg-warning/10 text-warning"   },
              { label: "Pass Rate",          value: results.filter(r => r.grade && r.grade !== "F").length > 0 ? `${Math.round(results.filter(r => r.grade && r.grade !== "F").length / results.filter(r => r.grade).length * 100)}%` : "—", icon: Trophy, color: "bg-accent/10 text-accent-foreground" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-foreground">{s.value}</div>
                    <div className="text-[11px] text-muted-foreground">{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Student summary KPIs */}
        {isStudent && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: "My Exams",       value: String(visibleSchedule.length),                                       icon: Calendar,    color: "bg-primary/10 text-primary"  },
              { label: "Results Ready",  value: String(visibleResults.filter(r => r.status === "published").length),  icon: FileCheck,   color: "bg-success/10 text-success"  },
              { label: "Pending",        value: String(visibleResults.filter(r => r.status !== "published").length),  icon: AlertCircle, color: "bg-warning/10 text-warning"  },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-foreground">{s.value}</div>
                    <div className="text-[11px] text-muted-foreground">{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Student scope banner */}
        {isStudent && (
          <div className="bg-info/5 border border-info/20 rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-info">
            <Lock className="w-3.5 h-3.5 flex-shrink-0" />
            Showing only your enrolled courses and personal results.
          </div>
        )}

        {/* Exam Schedule */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              {isStudent ? "My Upcoming Exams" : "Upcoming Exams"}
            </h3>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-border">
            {visibleSchedule.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">No upcoming exams scheduled.</div>
            ) : visibleSchedule.map((ex) => (
              <div key={ex.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-primary font-mono">{ex.course}</span>
                    <div className="text-sm font-semibold text-foreground mt-0.5">{ex.title}</div>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-success/10 text-success font-medium capitalize flex-shrink-0">{ex.status}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-muted/40 rounded-lg p-2">
                    <div className="text-[10px] text-muted-foreground uppercase">Date</div>
                    <div className="text-xs font-semibold text-foreground mt-0.5">{ex.date}</div>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-2">
                    <div className="text-[10px] text-muted-foreground uppercase">Time</div>
                    <div className="text-xs font-semibold text-foreground mt-0.5">{ex.time}</div>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-2">
                    <div className="text-[10px] text-muted-foreground uppercase">Type</div>
                    <div className="text-xs font-semibold text-info mt-0.5">{ex.type}</div>
                  </div>
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Users className="w-3 h-3" /> {ex.room}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  {["Course", "Title", "Date", "Time", "Hall / Seats", "Type", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleSchedule.map((ex) => (
                  <tr key={ex.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3"><span className="text-xs font-bold text-primary font-mono">{ex.course}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground">{ex.title}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{ex.date}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-3 h-3" /> {ex.time}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{ex.room}</td>
                    <td className="px-4 py-3"><span className="text-[11px] px-2 py-0.5 rounded-full bg-info/10 text-info font-medium">{ex.type}</span></td>
                    <td className="px-4 py-3"><span className="text-[11px] px-2 py-0.5 rounded-full bg-success/10 text-success font-medium capitalize">{ex.status}</span></td>
                  </tr>
                ))}
                {visibleSchedule.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No upcoming exams scheduled.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Results */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-4 h-4 text-accent-foreground" />
              {isStudent ? "My Grade Records" : "Grade Records"}
            </h3>
            {canEdit && (
              <span className="text-[11px] text-muted-foreground hidden md:block">
                Click score cells to edit · Auto-calculates total &amp; grade
              </span>
            )}
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-border">
            {visibleResults.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">No results available yet.</div>
            ) : visibleResults.map((r) => (
              <div key={r.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-primary font-mono">{r.course}</span>
                    {!isStudent && (
                      <div className="mt-0.5">
                        <div className="text-sm font-semibold text-foreground">{r.student}</div>
                        <div className="text-[11px] text-muted-foreground">{r.studentId}</div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {r.grade && (
                      <span className={`text-base font-black ${GRADE_COLOR[r.grade] || "text-foreground"}`}>{r.grade}</span>
                    )}
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${r.status === "published" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                      {r.status === "published" ? "Published" : "Pending"}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: "Internal", field: "internal" as const, value: r.internal, max: 30 },
                    { label: "Midterm",  field: "midterm"  as const, value: r.midterm,  max: 25 },
                    { label: "Final",    field: "final"    as const, value: r.final,    max: 45 },
                    { label: "Total",    field: null,                value: r.total,    max: 100 },
                  ].map((item) => (
                    <div key={item.label} className="bg-muted/40 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">{item.label}</div>
                      <div className="text-xs font-bold text-foreground mt-0.5">
                        {item.field && canEdit ? (
                          <MarksCell
                            value={item.value}
                            max={item.max}
                            editable={canEdit}
                            onSave={(v) => saveMarks(r.id, item.field!, v)}
                          />
                        ) : (
                          item.value ?? <span className="text-muted-foreground font-normal">—</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  {!isStudent && <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Student</th>}
                  {["Course", "Internal (30)", "Midterm (25)", "Final (45)", "Total", "Grade", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleResults.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors group">
                    {!isStudent && (
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-foreground">{r.student}</div>
                        <div className="text-[11px] text-muted-foreground">{r.studentId}</div>
                      </td>
                    )}
                    <td className="px-4 py-3"><span className="text-xs font-bold text-primary font-mono">{r.course}</span></td>
                    <td className="px-4 py-2">
                      <MarksCell value={r.internal} max={30} editable={canEdit} onSave={(v) => saveMarks(r.id, "internal", v)} />
                    </td>
                    <td className="px-4 py-2">
                      <MarksCell value={r.midterm} max={25} editable={canEdit} onSave={(v) => saveMarks(r.id, "midterm", v)} />
                    </td>
                    <td className="px-4 py-2">
                      <MarksCell value={r.final} max={45} editable={canEdit} onSave={(v) => saveMarks(r.id, "final", v)} />
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-foreground">
                      {r.total ?? <span className="text-muted-foreground font-normal">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      {r.grade ? (
                        <span className={`text-sm ${GRADE_COLOR[r.grade] || "text-foreground"}`}>{r.grade}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${r.status === "published" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                        {r.status === "published" ? "Published" : "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
                {visibleResults.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">No results available yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

