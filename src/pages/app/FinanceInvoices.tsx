import { useState, useEffect } from "react";
import { Search, Download, Eye, DollarSign, AlertCircle, CheckCircle, Clock, ChevronLeft, ChevronRight, X, Printer, Pencil, Trash2 } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/backendClient";

interface Invoice {
  id: string;
  invoiceNo: string;
  student: string;
  studentId: string;
  program: string;
  semester: string;
  amount: number;
  paid: number;
  due: number;
  dueDate: string;
  status: "paid" | "partial" | "pending" | "overdue";
}

const STATUS_STYLE: Record<string, string> = {
  paid:    "bg-success-muted text-success",
  partial: "bg-warning-muted text-warning",
  pending: "bg-info-muted text-info",
  overdue: "bg-error-muted text-error",
};

const PAGE_SIZE = 7;
const formatPKR = (n: number) => `PKR ${n.toLocaleString()}`;

// ─── Edit Dialog ───────────────────────────────────────────────────────────
function EditInvoiceDialog({ invoice, open, onClose, onSave }: {
  invoice: Invoice | null;
  open: boolean;
  onClose: () => void;
  onSave: (updated: Invoice) => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<Invoice | null>(invoice);

  if (invoice && form?.id !== invoice.id) setForm(invoice);
  if (!form) return null;

  const handleSave = async () => {
    const { error } = await db.from("invoices").update({
      student: form.student,
      program: form.program,
      due_date: form.dueDate,
      status: form.status,
      paid: form.paid,
      due: Math.max(0, form.amount - form.paid),
    }).eq("id", form.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    onSave({ ...form, due: Math.max(0, form.amount - form.paid) });
    toast({ title: "Invoice updated", description: `${form.invoiceNo} has been updated.` });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div>
            <div className="text-sm font-semibold text-foreground">Edit Invoice</div>
            <div className="text-[11px] text-muted-foreground">{form.invoiceNo}</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3">
          {[
            { label: "Student Name", key: "student" as const, type: "text" },
            { label: "Program",      key: "program" as const,  type: "text" },
            { label: "Due Date",     key: "dueDate" as const,  type: "date" },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="text-xs text-muted-foreground block mb-1">{label}</label>
              <input
                type={type}
                value={form[key] as string}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          ))}
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Invoice["status"] })}
              className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
            >
              {["paid", "partial", "pending", "overdue"].map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Amount Paid (PKR)</label>
            <input
              type="number"
              value={form.paid}
              onChange={(e) => {
                const paid = Number(e.target.value);
                setForm({ ...form, paid, due: Math.max(0, form.amount - paid) });
              }}
              className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all">Save Changes</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Delete Dialog ─────────────────────────────────────────────────────────
function DeleteInvoiceDialog({ invoice, open, onClose, onDelete }: {
  invoice: Invoice | null;
  open: boolean;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const { toast } = useToast();
  if (!invoice) return null;

  const handleDelete = async () => {
    const { error } = await db.from("invoices").delete().eq("id", invoice.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    onDelete(invoice.id);
    toast({ title: "Invoice deleted", description: `${invoice.invoiceNo} has been removed.`, variant: "destructive" });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <div className="text-sm font-semibold text-foreground">Delete Invoice</div>
        </div>
        <div className="p-5 space-y-3">
          <div className="flex items-center gap-3 p-3 bg-error-muted rounded-lg">
            <Trash2 className="w-5 h-5 text-error flex-shrink-0" />
            <p className="text-sm text-foreground">
              Are you sure you want to delete <strong>{invoice.invoiceNo}</strong> for <strong>{invoice.student}</strong>? This action cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-muted/20">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-all">Delete</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function FinanceInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [viewInvoice, setViewInvoice]   = useState<Invoice | null>(null);
  const [editInvoice, setEditInvoice]   = useState<Invoice | null>(null);
  const [deleteInvoice, setDeleteInvoice] = useState<Invoice | null>(null);

  const loadInvoices = async () => {
    setLoading(true);
    const { data } = await db.from("invoices").select("*").order("created_at", { ascending: false });
    if (data) {
      setInvoices(data.map((i) => ({
        id: i.id,
        invoiceNo: i.invoice_no,
        student: i.student,
        studentId: i.student_id,
        program: i.program,
        semester: i.semester,
        amount: Number(i.amount),
        paid: Number(i.paid),
        due: Number(i.due),
        dueDate: i.due_date,
        status: i.status as Invoice["status"],
      })));
    }
    setLoading(false);
  };

  useEffect(() => { loadInvoices(); }, []);

  const filtered = invoices.filter((inv) => {
    const matchSearch = inv.student.toLowerCase().includes(search.toLowerCase()) || inv.invoiceNo.toLowerCase().includes(search.toLowerCase()) || inv.studentId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalAmount    = invoices.reduce((s, i) => s + i.amount, 0);
  const totalCollected = invoices.reduce((s, i) => s + i.paid, 0);
  const totalDue       = invoices.reduce((s, i) => s + i.due, 0);
  const overdueCount   = invoices.filter(i => i.status === "overdue").length;

  const handleSave   = (updated: Invoice) => setInvoices(prev => prev.map(i => i.id === updated.id ? updated : i));
  const handleDelete = (id: string)       => { setInvoices(prev => prev.filter(i => i.id !== id)); setPage(1); };

  return (
    <AppLayout title="Invoices">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Fee Invoices</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Spring 2025 — All student fee invoices</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Invoiced",  value: loading ? "…" : `PKR ${(totalAmount/1000000).toFixed(1)}M`,     icon: DollarSign,   color: "bg-primary-muted text-primary" },
            { label: "Collected",       value: loading ? "…" : `PKR ${(totalCollected/1000000).toFixed(1)}M`,  icon: CheckCircle,  color: "bg-success-muted text-success" },
            { label: "Outstanding",     value: loading ? "…" : `PKR ${(totalDue/1000000).toFixed(1)}M`,        icon: Clock,        color: "bg-warning-muted text-warning" },
            { label: "Overdue",         value: loading ? "…" : overdueCount,                                   icon: AlertCircle,  color: "bg-error-muted text-error"     },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-base font-bold text-foreground">{s.value}</div>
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
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search student or invoice no…" className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1" />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {["all", "paid", "partial", "pending", "overdue"].map((s) => (
                <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${statusFilter === s ? "gradient-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>
                  {s === "all" ? "All" : s}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-muted-foreground">Loading invoices…</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    {["Invoice No.", "Student", "Program", "Amount", "Paid", "Due", "Due Date", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-8 text-center text-sm text-muted-foreground">No invoices found.</td></tr>
                  ) : paginated.map((inv) => (
                    <tr key={inv.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3"><span className="text-xs font-mono font-bold text-primary">{inv.invoiceNo}</span></td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-semibold text-foreground">{inv.student}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{inv.studentId}</div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs text-muted-foreground">{inv.program}</span></td>
                      <td className="px-4 py-3"><span className="text-sm font-semibold text-foreground">{formatPKR(inv.amount)}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-success font-medium">{inv.paid > 0 ? formatPKR(inv.paid) : "—"}</span></td>
                      <td className="px-4 py-3"><span className={`text-sm font-medium ${inv.due > 0 ? "text-error" : "text-muted-foreground"}`}>{inv.due > 0 ? formatPKR(inv.due) : "—"}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-muted-foreground">{inv.dueDate}</span></td>
                      <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[inv.status]}`}>{inv.status}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setViewInvoice(inv)} className="p-1.5 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors" title="View">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setEditInvoice(inv)} className="p-1.5 rounded hover:bg-info-muted text-muted-foreground hover:text-info transition-colors" title="Edit">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setDeleteInvoice(inv)} className="p-1.5 rounded hover:bg-error-muted text-muted-foreground hover:text-error transition-colors" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{filtered.length} invoices</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-40 text-muted-foreground transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-muted-foreground px-2">
                Page {page} of {Math.max(1, totalPages)}
              </span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-40 text-muted-foreground transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* View Dialog */}
        {viewInvoice && (
          <Dialog open onOpenChange={() => setViewInvoice(null)}>
            <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
                <div className="text-sm font-semibold text-foreground">Invoice Details</div>
                <button onClick={() => setViewInvoice(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-3">
                {[
                  ["Invoice No.", viewInvoice.invoiceNo],
                  ["Student", viewInvoice.student],
                  ["Student ID", viewInvoice.studentId],
                  ["Program", viewInvoice.program],
                  ["Semester", viewInvoice.semester],
                  ["Total Amount", formatPKR(viewInvoice.amount)],
                  ["Amount Paid", formatPKR(viewInvoice.paid)],
                  ["Amount Due", formatPKR(viewInvoice.due)],
                  ["Due Date", viewInvoice.dueDate],
                  ["Status", viewInvoice.status],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <span className={`text-sm font-medium ${label === "Status" ? STATUS_STYLE[value] + " px-2 py-0.5 rounded-full" : "text-foreground"}`}>{value}</span>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        )}

        <EditInvoiceDialog invoice={editInvoice} open={!!editInvoice} onClose={() => setEditInvoice(null)} onSave={handleSave} />
        <DeleteInvoiceDialog invoice={deleteInvoice} open={!!deleteInvoice} onClose={() => setDeleteInvoice(null)} onDelete={handleDelete} />
      </div>
    </AppLayout>
  );
}

