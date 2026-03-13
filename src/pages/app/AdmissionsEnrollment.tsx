import { useState } from "react";
import { Search, Download, UserCheck, Clock, CheckCircle, XCircle, MoreHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";

interface EnrolledStudent {
  id: string;
  enrollmentNo: string;
  name: string;
  program: string;
  department: string;
  rollNo: string;
  enrollmentDate: string;
  feeStatus: "paid" | "pending" | "overdue";
  documentsStatus: "complete" | "incomplete" | "pending";
  status: "enrolled" | "deferred" | "cancelled";
}

const ENROLLED: EnrolledStudent[] = [
  { id: "1", enrollmentNo: "ENR-2025-001", name: "Sara Abdullah",  program: "BSCS",         department: "Computer Science", rollNo: "CS-2025-001", enrollmentDate: "2025-09-01", feeStatus: "paid",    documentsStatus: "complete",   status: "enrolled"  },
  { id: "2", enrollmentNo: "ENR-2025-002", name: "Hamid Mirza",    program: "BE Electrical", department: "Engineering",      rollNo: "EE-2025-001", enrollmentDate: "2025-09-01", feeStatus: "pending", documentsStatus: "pending",    status: "enrolled"  },
  { id: "3", enrollmentNo: "ENR-2025-003", name: "Nadia Hussain",  program: "MBBS",          department: "Medicine",         rollNo: "MB-2025-001", enrollmentDate: "2025-09-01", feeStatus: "paid",    documentsStatus: "complete",   status: "enrolled"  },
  { id: "4", enrollmentNo: "ENR-2025-004", name: "Amna Riaz",      program: "LLB",           department: "Law",              rollNo: "LW-2025-001", enrollmentDate: "2025-09-01", feeStatus: "paid",    documentsStatus: "complete",   status: "enrolled"  },
  { id: "5", enrollmentNo: "ENR-2025-005", name: "Mehwish Akhtar", program: "MBA",           department: "Business",         rollNo: "BU-2025-001", enrollmentDate: "2025-09-01", feeStatus: "paid",    documentsStatus: "complete",   status: "enrolled"  },
  { id: "6", enrollmentNo: "ENR-2025-006", name: "Farhan Malik",   program: "MBA",           department: "Business",         rollNo: "BU-2025-002", enrollmentDate: "2025-09-01", feeStatus: "overdue", documentsStatus: "incomplete", status: "enrolled"  },
  { id: "7", enrollmentNo: "ENR-2025-007", name: "Tariq Mehmood",  program: "BBA",           department: "Business",         rollNo: "",            enrollmentDate: "2025-09-01", feeStatus: "pending", documentsStatus: "incomplete", status: "deferred"  },
  { id: "8", enrollmentNo: "ENR-2025-008", name: "Usman Iqbal",    program: "BSCS",          department: "Computer Science", rollNo: "",            enrollmentDate: "2025-09-01", feeStatus: "pending", documentsStatus: "pending",    status: "cancelled" },
];

const FEE_STYLE: Record<string, string> = {
  paid: "bg-success-muted text-success",
  pending: "bg-warning-muted text-warning",
  overdue: "bg-error-muted text-error",
};

const DOC_STYLE: Record<string, string> = {
  complete: "bg-success-muted text-success",
  incomplete: "bg-error-muted text-error",
  pending: "bg-warning-muted text-warning",
};

const STATUS_STYLE: Record<string, string> = {
  enrolled: "bg-success-muted text-success",
  deferred: "bg-warning-muted text-warning",
  cancelled: "bg-error-muted text-error",
};

const PAGE_SIZE = 6;

export default function AdmissionsEnrollment() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = ENROLLED.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.enrollmentNo.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const enrolled = ENROLLED.filter(e => e.status === "enrolled").length;
  const deferred = ENROLLED.filter(e => e.status === "deferred").length;
  const cancelled = ENROLLED.filter(e => e.status === "cancelled").length;
  const pendingDocs = ENROLLED.filter(e => e.documentsStatus !== "complete").length;

  return (
    <AppLayout title="Enrollment">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Enrollment Management</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Fall 2025 — Admitted students enrollment status</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Download className="w-4 h-4" /> Export List
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Enrolled", value: enrolled, icon: CheckCircle, color: "bg-success-muted text-success" },
            { label: "Deferred", value: deferred, icon: Clock, color: "bg-warning-muted text-warning" },
            { label: "Cancelled", value: cancelled, icon: XCircle, color: "bg-error-muted text-error" },
            { label: "Docs Pending", value: pendingDocs, icon: UserCheck, color: "bg-info-muted text-info" },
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
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name or enrollment no…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
            </div>
            <div className="flex gap-1.5">
              {["all", "enrolled", "deferred", "cancelled"].map((s) => (
                <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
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
                  {["Enrollment No.", "Student", "Program", "Roll No.", "Fee Status", "Documents", "Status", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((e) => (
                  <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3"><span className="text-xs font-mono font-bold text-primary">{e.enrollmentNo}</span></td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold text-foreground">{e.name}</div>
                      <div className="text-[11px] text-muted-foreground">{e.department}</div>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs text-muted-foreground">{e.program}</span></td>
                    <td className="px-4 py-3">
                      {e.rollNo ? <span className="text-xs font-mono text-foreground">{e.rollNo}</span> : <span className="text-xs text-muted-foreground italic">Not assigned</span>}
                    </td>
                    <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${FEE_STYLE[e.feeStatus]}`}>{e.feeStatus}</span></td>
                    <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${DOC_STYLE[e.documentsStatus]}`}>{e.documentsStatus}</span></td>
                    <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[e.status]}`}>{e.status}</span></td>
                    <td className="px-4 py-3">
                      <button className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{filtered.length} records</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 transition-colors">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs text-foreground px-2">{page} / {totalPages || 1}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 transition-colors">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
