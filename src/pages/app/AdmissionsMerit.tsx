import { useState } from "react";
import { Search, Download, Trophy, TrendingUp, Users, CheckCircle } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";

interface MeritEntry {
  id: string;
  rank: number;
  name: string;
  program: string;
  department: string;
  entryTestScore: number;
  matricMarks: number;
  interMarks: number;
  meritScore: number;
  status: "selected" | "waitlisted" | "rejected";
}

const MERIT_LIST: MeritEntry[] = [
  { id: "1",  rank: 1,  name: "Nadia Hussain",   program: "MBBS",         department: "Medicine",        entryTestScore: 92, matricMarks: 95, interMarks: 93, meritScore: 93.2, status: "selected"   },
  { id: "2",  rank: 2,  name: "Farhan Malik",     program: "MBA",          department: "Business",        entryTestScore: 91, matricMarks: 90, interMarks: 88, meritScore: 90.1, status: "selected"   },
  { id: "3",  rank: 3,  name: "Sara Abdullah",    program: "BSCS",         department: "Computer Science",entryTestScore: 88, matricMarks: 91, interMarks: 90, meritScore: 89.4, status: "selected"   },
  { id: "4",  rank: 4,  name: "Mehwish Akhtar",   program: "MBA",          department: "Business",        entryTestScore: 83, matricMarks: 87, interMarks: 85, meritScore: 84.8, status: "selected"   },
  { id: "5",  rank: 5,  name: "Amna Riaz",        program: "LLB",          department: "Law",             entryTestScore: 79, matricMarks: 84, interMarks: 82, meritScore: 81.3, status: "selected"   },
  { id: "6",  rank: 6,  name: "Imran Baig",       program: "Pharm-D",      department: "Medicine",        entryTestScore: 70, matricMarks: 78, interMarks: 76, meritScore: 73.8, status: "selected"   },
  { id: "7",  rank: 7,  name: "Hamid Mirza",      program: "BE Electrical", department: "Engineering",    entryTestScore: 74, matricMarks: 72, interMarks: 70, meritScore: 72.4, status: "selected"   },
  { id: "8",  rank: 8,  name: "Hina Javed",       program: "BE Civil",     department: "Engineering",     entryTestScore: 67, matricMarks: 74, interMarks: 71, meritScore: 70.2, status: "waitlisted" },
  { id: "9",  rank: 9,  name: "Tariq Mehmood",    program: "BBA",          department: "Business",        entryTestScore: 61, matricMarks: 69, interMarks: 66, meritScore: 64.9, status: "waitlisted" },
  { id: "10", rank: 10, name: "Usman Iqbal",      program: "BSCS",         department: "Computer Science",entryTestScore: 55, matricMarks: 62, interMarks: 60, meritScore: 58.6, status: "rejected"   },
];

const STATUS_STYLE: Record<string, string> = {
  selected: "bg-success-muted text-success",
  waitlisted: "bg-warning-muted text-warning",
  rejected: "bg-error-muted text-error",
};

const PROGRAMS = [...new Set(MERIT_LIST.map(m => m.program))];

export default function AdmissionsMerit() {
  const [search, setSearch] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = MERIT_LIST.filter((m) => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchProgram = programFilter === "all" || m.program === programFilter;
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    return matchSearch && matchProgram && matchStatus;
  });

  const selected = MERIT_LIST.filter(m => m.status === "selected").length;
  const waitlisted = MERIT_LIST.filter(m => m.status === "waitlisted").length;
  const rejected = MERIT_LIST.filter(m => m.status === "rejected").length;
  const avgMerit = (MERIT_LIST.reduce((s, m) => s + m.meritScore, 0) / MERIT_LIST.length).toFixed(1);

  return (
    <AppLayout title="Merit Lists">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Merit Lists</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Admission merit ranking — Fall 2025</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Download className="w-4 h-4" /> Export Merit List
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Selected",   value: selected,   icon: CheckCircle,  color: "bg-success-muted text-success"   },
            { label: "Waitlisted", value: waitlisted,  icon: Users,        color: "bg-warning-muted text-warning"   },
            { label: "Rejected",   value: rejected,    icon: TrendingUp,   color: "bg-error-muted text-error"       },
            { label: "Avg. Merit", value: avgMerit,    icon: Trophy,       color: "bg-primary-muted text-primary"   },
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

        {/* Table */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {/* Filters */}
          <div className="px-4 py-3 border-b border-border flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search applicant name…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
            </div>
            <select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
              <option value="all">All Programs</option>
              {PROGRAMS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <div className="flex gap-1.5">
              {["all", "selected", "waitlisted", "rejected"].map((s) => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${statusFilter === s ? "gradient-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>
                  {s === "all" ? "All" : s}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  {["Rank", "Applicant", "Program", "Entry Test", "Matric %", "Inter %", "Merit Score", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${m.rank <= 3 ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                        {m.rank <= 3 ? ["🥇", "🥈", "🥉"][m.rank - 1] : m.rank}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold text-foreground">{m.name}</div>
                      <div className="text-[11px] text-muted-foreground">{m.department}</div>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs text-muted-foreground">{m.program}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-info rounded-full" style={{ width: `${m.entryTestScore}%` }} />
                        </div>
                        <span className="text-sm font-semibold text-foreground">{m.entryTestScore}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="text-sm text-foreground">{m.matricMarks}%</span></td>
                    <td className="px-4 py-3"><span className="text-sm text-foreground">{m.interMarks}%</span></td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${m.meritScore >= 85 ? "text-success" : m.meritScore >= 70 ? "text-primary" : m.meritScore >= 60 ? "text-warning" : "text-error"}`}>
                        {m.meritScore.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[m.status]}`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-border">
            <span className="text-xs text-muted-foreground">{filtered.length} of {MERIT_LIST.length} applicants</span>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
