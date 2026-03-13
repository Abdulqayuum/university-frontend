import { useState, useEffect } from "react";
import {
  Search, Plus, Eye, Pencil, Trash2, CheckCircle, XCircle,
  Clock, FileCheck, TrendingUp, ChevronLeft, ChevronRight, X,
} from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/backendClient";
import type { Application } from "@/types";

const APP_STATUS: Record<string, { label: string; className: string; icon: React.ComponentType<{ className?: string }> }> = {
  applied: { label: "Applied", className: "bg-info-muted text-info", icon: Clock },
  under_review: { label: "Under Review", className: "bg-warning-muted text-warning", icon: Clock },
  shortlisted: { label: "Shortlisted", className: "bg-primary-muted text-primary", icon: TrendingUp },
  accepted: { label: "Accepted", className: "bg-success-muted text-success", icon: CheckCircle },
  rejected: { label: "Rejected", className: "bg-error-muted text-error", icon: XCircle },
  waitlisted: { label: "Waitlisted", className: "bg-accent-muted text-accent-foreground", icon: Clock },
};

const DOC_STATUS: Record<string, { label: string; className: string }> = {
  verified: { label: "Verified", className: "bg-success-muted text-success" },
  pending: { label: "Pending", className: "bg-warning-muted text-warning" },
  incomplete: { label: "Incomplete", className: "bg-error-muted text-error" },
};

const PROGRAMS = ["BSCS", "BSIT", "BBA", "MBA", "BE Civil", "BE Electrical", "MBBS", "Pharm-D", "LLB", "BA English"];

// ─── New Application Dialog ─────────────────────────────────────────────────
function NewApplicationDialog({ open, onClose, onAdd }: {
  open: boolean;
  onClose: () => void;
  onAdd: (a: Application) => void;
}) {
  const { toast } = useToast();
  const empty = { name: "", email: "", program: PROGRAMS[0], score: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim())  e.name  = "Applicant name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email";
    const scoreNum = Number(form.score);
    if (!form.score || isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) e.score = "Score must be 0–100";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const seq = String(Date.now()).slice(-4);
    const newApp: Application = {
      id: String(Date.now()),
      applicationNo: `APP-2025-${seq}`,
      applicantName: form.name,
      program: form.program,
      score: Number(form.score),
      docStatus: "pending",
      status: "applied",
      appliedDate: new Date().toISOString().split("T")[0],
      email: form.email,
    };
    onAdd(newApp);
    toast({ title: "Application submitted", description: `${form.name} — ${form.program}` });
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
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div>
            <div className="text-sm font-semibold text-foreground">New Application</div>
            <div className="text-[11px] text-muted-foreground">Submit a new admissions application</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          {field("Applicant Name", "name", "text", "e.g. Ahmed Khan")}
          {field("Email Address", "email", "email", "e.g. ahmed@gmail.com")}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Program</label>
              <select value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            {field("Entry Test Score (0–100)", "score", "number", "e.g. 85")}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSubmit} className="px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">
            Submit Application
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const PIPELINE_COLORS: Record<string, string> = {
  applied: "bg-info", under_review: "bg-warning", shortlisted: "bg-primary",
  accepted: "bg-success", rejected: "bg-error", waitlisted: "bg-accent",
};

export default function Admissions() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [viewApp, setViewApp] = useState<Application | null>(null);
  const [editApp, setEditApp] = useState<Application | null>(null);
  const [deleteApp, setDeleteApp] = useState<Application | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const perPage = 8;

  const loadApplications = async () => {
    try {
      const { data } = await db
        .from("applications").select("*").order("applied_date", { ascending: false });
      if (data) setApplications(data.map(a => ({
        id: a.id, applicationNo: a.application_no, applicantName: a.applicant_name,
        program: a.program, score: a.score, docStatus: a.doc_status as Application["docStatus"],
        status: a.status as Application["status"], appliedDate: a.applied_date, email: a.email,
      })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadApplications(); }, []);

  const pipeline = Object.entries(APP_STATUS).map(([key, meta]) => ({
    key, label: meta.label, count: applications.filter(a => a.status === key).length,
    color: PIPELINE_COLORS[key] ?? "bg-muted",
  }));

  const filtered = applications.filter((a) => {
    const matchSearch =
      a.applicantName.toLowerCase().includes(search.toLowerCase()) ||
      a.applicationNo.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  const handleAdd = async (a: Application) => {
    setSaving(true);
    const { error } = await db.from("applications").insert({
      application_no: a.applicationNo,
      applicant_name: a.applicantName,
      email: a.email,
      program: a.program,
      score: a.score,
      doc_status: a.docStatus,
      status: a.status,
      applied_date: a.appliedDate,
    });
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Application submitted", description: `${a.applicantName} — ${a.program}` });
    loadApplications();
  };

  const handleDelete = async () => {
    if (!deleteApp) return;
    setSaving(true);
    const { error } = await db.from("applications").delete().eq("id", deleteApp.id);
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Application removed", description: `${deleteApp.applicantName}'s application deleted.` });
    setDeleteApp(null);
    loadApplications();
  };

  // Inline Edit Form component — defined inside render to share parent state setters
  const EditAppDialog = editApp ? (() => {
    const [form, setForm] = useState<Application>({ ...editApp! });
    const save = async () => {
      setSaving(true);
      const { error } = await db.from("applications").update({
        applicant_name: form.applicantName,
        email:          form.email,
        program:        form.program,
        score:          form.score,
        status:         form.status,
        doc_status:     form.docStatus,
      }).eq("id", form.id);
      setSaving(false);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Application updated", description: `${form.applicantName}'s record saved.` });
      setEditApp(null);
      loadApplications();
    };
    return (
      <Dialog open onOpenChange={() => setEditApp(null)}>
        <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
            <div><div className="text-sm font-semibold text-foreground">Edit Application</div><div className="text-[11px] text-muted-foreground">{editApp.applicationNo}</div></div>
            <button onClick={() => setEditApp(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
          </div>
          <div className="p-5 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Applicant Name</label>
              <input value={form.applicantName} onChange={e => setForm({...form, applicantName: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Program</label>
                <select value={form.program} onChange={e => setForm({...form, program: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  {PROGRAMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value as Application["status"]})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  {Object.entries(APP_STATUS).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Entry Score</label>
                <input type="number" min={0} max={100} value={form.score} onChange={e => setForm({...form, score: Number(e.target.value)})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Documents</label>
                <select value={form.docStatus} onChange={e => setForm({...form, docStatus: e.target.value as Application["docStatus"]})} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="verified">Verified</option><option value="pending">Pending</option><option value="incomplete">Incomplete</option>
                </select>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
            <button onClick={() => setEditApp(null)} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
            <button onClick={save} className="px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">Save Changes</button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }) : null;

  return (
    <AppLayout title="Admissions">
      {/* All dialogs at page level */}
      <NewApplicationDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={handleAdd} />

      {/* View */}
      {viewApp && (
        <Dialog open onOpenChange={() => setViewApp(null)}>
          <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground text-sm font-bold flex-shrink-0">
                  {viewApp.applicantName.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{viewApp.applicantName}</div>
                  <div className="text-[11px] text-muted-foreground font-mono">{viewApp.applicationNo}</div>
                </div>
              </div>
              <button onClick={() => setViewApp(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              {([["Email", viewApp.email],["Program", viewApp.program],["Entry Score", viewApp.score],["Applied", viewApp.appliedDate],["Documents", DOC_STATUS[viewApp.docStatus]?.label],["Status", APP_STATUS[viewApp.status]?.label]] as [string,string|number][]).map(([label, val]) => (
                <div key={label} className="bg-muted/40 rounded-lg p-3">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">{label}</div>
                  <div className="text-sm font-semibold text-foreground">{val}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-end px-5 pb-4">
              <button onClick={() => setViewApp(null)} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Close</button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit */}
      {EditAppDialog && <EditAppDialog />}

      {/* Delete */}
      {deleteApp && (
        <Dialog open onOpenChange={() => setDeleteApp(null)}>
          <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-error-muted flex items-center justify-center mx-auto">
                <Trash2 className="w-5 h-5 text-error" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Delete Application?</div>
                <div className="text-xs text-muted-foreground mt-1">This will permanently remove <span className="font-semibold text-foreground">{deleteApp.applicantName}</span>'s application.</div>
              </div>
            </div>
            <div className="flex gap-2 px-5 py-4 border-t border-border bg-muted/20">
              <button onClick={() => setDeleteApp(null)} className="flex-1 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
              <button onClick={handleDelete} className="flex-1 px-4 py-2 rounded-lg bg-error text-error-foreground text-sm font-medium hover:opacity-90 transition-all">Delete</button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Admissions</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Spring 2025 Intake</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">
            <Plus className="w-4 h-4" /> New Application
          </button>
        </div>

        {/* Pipeline */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {pipeline.map((stage) => (
            <button key={stage.key} onClick={() => setStatusFilter(statusFilter === stage.key ? "all" : stage.key)}
              className={`bg-card rounded-xl border p-4 text-left hover:shadow-md transition-all ${statusFilter === stage.key ? "border-primary ring-2 ring-primary/20" : "border-border"}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                <span className="text-[11px] text-muted-foreground font-medium">{stage.label}</span>
              </div>
              <div className="text-2xl font-bold text-foreground">{stage.count}</div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl border border-border p-4 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search applicant or application no…"
              className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
            <option value="all">All Statuses</option>
            {Object.entries(APP_STATUS).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">

          {/* ── Mobile card list ── */}
          <div className="md:hidden divide-y divide-border">
            {paginated.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">No applications found.</div>
            ) : paginated.map((a) => {
              const StatusIcon = APP_STATUS[a.status].icon;
              return (
                <div key={a.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-secondary-foreground text-xs font-bold flex-shrink-0">
                        {a.applicantName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-foreground truncate">{a.applicantName}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{a.applicationNo}</div>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${APP_STATUS[a.status].className}`}>
                      <StatusIcon className="w-3 h-3" />{APP_STATUS[a.status].label}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-muted/40 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">Program</div>
                      <div className="text-xs font-semibold text-foreground mt-0.5">{a.program}</div>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">Score</div>
                      <div className={`text-xs font-bold mt-0.5 ${a.score >= 80 ? "text-success" : a.score >= 60 ? "text-warning" : "text-error"}`}>{a.score}</div>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">Docs</div>
                      <div className={`text-[11px] font-semibold mt-0.5 ${DOC_STATUS[a.docStatus].className.replace("bg-","").replace(/-muted/,"")}`}>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${DOC_STATUS[a.docStatus].className}`}>{DOC_STATUS[a.docStatus].label}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">Applied {a.appliedDate}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setViewApp(a)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setEditApp(a)} className="p-1.5 rounded hover:bg-warning-muted text-muted-foreground hover:text-warning transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteApp(a)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Desktop table ── */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Applicant</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">App No.</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Program</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Score</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Documents</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Applied</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((a) => {
                  const StatusIcon = APP_STATUS[a.status].icon;
                  return (
                    <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-secondary-foreground text-xs font-bold flex-shrink-0">
                            {a.applicantName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground">{a.applicantName}</div>
                            <div className="text-[11px] text-muted-foreground">{a.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs font-mono text-muted-foreground">{a.applicationNo}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-foreground">{a.program}</span></td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden w-14">
                            <div className={`h-full rounded-full ${a.score >= 80 ? "bg-success" : a.score >= 60 ? "bg-warning" : "bg-error"}`} style={{ width: `${a.score}%` }} />
                          </div>
                          <span className="text-xs font-medium text-foreground">{a.score}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${DOC_STATUS[a.docStatus].className}`}>{DOC_STATUS[a.docStatus].label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${APP_STATUS[a.status].className}`}>
                          <StatusIcon className="w-3 h-3" />{APP_STATUS[a.status].label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell"><span className="text-xs text-muted-foreground">{a.appliedDate}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-0.5">
                          <button title="View" onClick={() => setViewApp(a)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button title="Edit" onClick={() => setEditApp(a)} className="p-1.5 rounded hover:bg-warning-muted text-muted-foreground hover:text-warning transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button title="Delete" onClick={() => setDeleteApp(a)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Showing {(page-1)*perPage+1}–{Math.min(page*perPage, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-1.5 rounded border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronLeft className="w-3.5 h-3.5" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={`w-7 h-7 rounded text-xs font-medium transition-colors ${p === page ? "gradient-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}>{p}</button>
              ))}
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="p-1.5 rounded border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

